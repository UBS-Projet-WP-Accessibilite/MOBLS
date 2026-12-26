import assert from 'node:assert/strict';
import test from 'node:test';
import {
  ACTIVE_HISTORY_KEY,
  FAVORITES_KEY,
  PROFILE_PRESET_KEY,
  createUserState,
} from '../src/js/runtime/user-state.mjs';

class FakeClassList {
  values = new Set();
  toggle(value, force) { force === false ? this.values.delete(value) : force === true ? this.values.add(value) : this.values.has(value) ? this.values.delete(value) : this.values.add(value); }
  contains(value) { return this.values.has(value); }
}

class FakeElement {
  constructor(tagName = 'div') {
    this.tagName = tagName.toUpperCase();
    this.attributes = new Map();
    this.listeners = new Map();
    this.children = [];
    this.parentNode = null;
    this.dataset = {};
    this.id = '';
    this.classList = new FakeClassList();
    this.textContent = '';
    this.hidden = false;
    this.disabled = false;
  }
  setAttribute(name, value) { this.attributes.set(name, String(value)); }
  getAttribute(name) { return this.attributes.get(name) ?? null; }
  addEventListener(type, handler) { if (!this.listeners.has(type)) this.listeners.set(type, new Set()); this.listeners.get(type).add(handler); }
  removeEventListener(type, handler) { this.listeners.get(type)?.delete(handler); }
  click() { this.listeners.get('click')?.forEach((handler) => handler({ preventDefault() {}, stopPropagation() {} })); }
  appendChild(child) { child.parentNode = this; this.children.push(child); return child; }
  insertBefore(child, before) { child.parentNode = this; const index = before ? this.children.indexOf(before) : -1; index < 0 ? this.children.push(child) : this.children.splice(index, 0, child); return child; }
  replaceChildren(...children) { this.children.forEach((child) => { child.parentNode = null; }); this.children = []; children.forEach((child) => this.appendChild(child)); }
  remove() { if (!this.parentNode) return; this.parentNode.children = this.parentNode.children.filter((child) => child !== this); this.parentNode = null; }
  querySelector(selector) {
    if (selector === '[data-role="favorite-toggle"]') return this.find((node) => node.getAttribute('data-role') === 'favorite-toggle');
    if (selector === '[data-role="profile-list-toggle"]') return this.find((node) => node.getAttribute('data-role') === 'profile-list-toggle');
    if (selector === '[data-role="feature-meta"]') return this.find((node) => node.getAttribute('data-role') === 'feature-meta');
    if (selector === '.a11y-profile-list') return this.find((node) => node.classList.contains('a11y-profile-list'));
    return null;
  }
  querySelectorAll(selector) {
    const matches = [];
    if (selector !== '.a11y-profile-option') return matches;
    const collect = (node) => node.children.forEach((child) => { if (child.classList.contains('a11y-profile-option')) matches.push(child); collect(child); });
    collect(this);
    return matches;
  }
  find(predicate) { for (const child of this.children) { if (predicate(child)) return child; const nested = child.find(predicate); if (nested) return nested; } return null; }
  get firstChild() { return this.children[0] ?? null; }
  get nextSibling() { const index = this.parentNode?.children.indexOf(this) ?? -1; return index >= 0 ? this.parentNode.children[index + 1] ?? null : null; }
}

function harness({ blocked = false } = {}) {
  const bySelector = new Map();
  const byId = new Map();
  const document = {
    activeElement: null,
    defaultView: {},
    createElement: (tag) => new FakeElement(tag),
    querySelector: (selector) => bySelector.get(selector) ?? null,
    getElementById: (id) => byId.get(id) ?? null,
  };
  const add = (selector, id = '') => {
    const node = new FakeElement();
    bySelector.set(selector, node);
    if (id) byId.set(id, node);
    return node;
  };
  const root = add('#a11y-widget-root');
  const summary = add('[data-role="active-summary"]');
  const summaryCount = add('[data-role="active-summary-count"]');
  const summaryLabel = add('[data-role="active-summary-label"]');
  const history = add('[data-role="active-history"]');
  const historyList = add('[data-role="active-history-list"]');
  const historyEmpty = add('[data-role="active-history-empty"]');
  const favorites = add('[data-role="favorites-panel"]');
  const favoritesList = add('[data-role="favorites-list"]');
  const favoritesEmpty = add('[data-role="favorites-empty"]');
  const favoritesCount = add('[data-role="favorites-count"]');
  const undoButton = add('#a11y-active-undo', 'a11y-active-undo');
  const resetButton = add('#a11y-active-reset', 'a11y-active-reset');
  const values = new Map();
  const storage = {
    getItem(key) { if (blocked) throw new Error('blocked'); return values.get(key) ?? null; },
    setItem(key, value) { if (blocked) throw new Error('blocked'); values.set(key, String(value)); },
    removeItem(key) { if (blocked) throw new Error('blocked'); values.delete(key); },
  };
  const features = Array.from({ length: 8 }, (_, index) => ({ slug: `feature-${index + 1}`, label: `Feature ${index + 1}` }));
  const state = {};
  const context = {
    refs: { root },
    state,
    get: (key) => Boolean(state[key]),
    set(key, value) { value ? state[key] = true : delete state[key]; },
    searchModel: {
      getRawFeature: (key) => features.find((feature) => feature.slug === key) ?? null,
      all: () => features.map((feature) => ({ key: feature.slug })),
    },
    i18n: { t: (key) => key },
  };
  return { document, context, storage, values, features, state, nodes: { summary, summaryCount, summaryLabel, history, historyList, historyEmpty, favorites, favoritesList, favoritesEmpty, favoritesCount, undoButton, resetButton } };
}

test('favorites are capped at five and can be removed and reordered', () => {
  const scope = harness();
  const userState = createUserState(scope);
  scope.features.slice(0, 6).forEach((feature) => userState.toggleFavorite(feature.slug));
  assert.deepEqual(userState.getFavorites(), scope.features.slice(0, 5).map((feature) => feature.slug));
  assert.equal(userState.moveFavorite('feature-5', -1), true);
  assert.deepEqual(userState.getFavorites().slice(-2), ['feature-5', 'feature-4']);
  assert.equal(userState.toggleFavorite('feature-2'), true);
  assert.equal(userState.getFavorites().includes('feature-2'), false);
  assert.deepEqual(JSON.parse(scope.values.get(FAVORITES_KEY)), userState.getFavorites());
});

test('recordChange bounds history, updates summary and undo restores state', () => {
  const scope = harness();
  const userState = createUserState(scope);
  scope.context.set('feature-1', true);
  userState.recordChange('feature-1', false, true);
  userState.sync();
  assert.equal(scope.nodes.summaryCount.textContent, '1');
  assert.equal(scope.nodes.summary.classList.contains('has-active'), true);
  assert.equal(scope.nodes.undoButton.disabled, false);
  for (let index = 0; index < 8; index += 1) userState.recordChange(`feature-${(index % 8) + 1}`, false, true);
  assert.equal(userState.getHistory().length, 6);
  assert.equal(userState.undo(), true);
  assert.equal(scope.context.get('feature-8'), false);
  assert.equal(scope.nodes.undoButton.disabled, true);
  assert.equal(JSON.parse(scope.values.get(ACTIVE_HISTORY_KEY)).length, 6);
});

test('active summary stays absent at zero and appears for an active setting or available undo', () => {
  const scope = harness();
  const userState = createUserState(scope);
  assert.equal(scope.nodes.summary.hidden, true);
  assert.equal(scope.nodes.summary.getAttribute('aria-hidden'), 'true');
  scope.context.set('feature-1', true);
  userState.recordChange('feature-1', false, true);
  assert.equal(scope.nodes.summary.hidden, false);
  assert.equal(scope.nodes.summary.getAttribute('aria-hidden'), 'false');
  userState.undo();
  assert.equal(scope.context.get('feature-1'), false);
  assert.equal(scope.nodes.summary.hidden, true);
  userState.recordChange('feature-1', true, false);
  assert.equal(scope.nodes.summary.hidden, false);
  assert.equal(scope.nodes.summaryCount.textContent, '0');
});

test('profile disclosure keeps the first three plus active or partial profiles visible', () => {
  const scope = harness();
  const userState = createUserState(scope);
  const card = new FakeElement('article');
  const list = new FakeElement(); list.classList.toggle('a11y-profile-list', true); card.appendChild(list);
  const profiles = Array.from({ length: 5 }, (_, index) => {
    const button = new FakeElement('button'); button.classList.toggle('a11y-profile-option', true); button.dataset.profileKey = `profile-${index + 1}`; list.appendChild(button); return button;
  });
  userState.decorateCard(card, {
    slug: 'feature-1', template: 'profile-presets',
    settings: { show_all_label: 'View all profiles', show_less_label: 'Show fewer profiles' },
  });
  const toggle = card.querySelector('[data-role="profile-list-toggle"]');
  assert(toggle); assert.equal(toggle.type, 'button'); assert.equal(toggle.getAttribute('aria-controls'), list.id);
  assert.deepEqual(profiles.map(profile => profile.hidden), [false, false, false, true, true]);
  toggle.click();
  assert.equal(toggle.getAttribute('aria-expanded'), 'true'); assert.equal(toggle.textContent, 'Show fewer profiles');
  assert.equal(profiles.every(profile => !profile.hidden), true);
  profiles[4].classList.toggle('is-partial', true); toggle.click(); userState.sync();
  assert.equal(toggle.getAttribute('aria-expanded'), 'false');
  assert.deepEqual(profiles.map(profile => profile.hidden), [false, false, false, true, false]);
});

test('decorateCard adds a working favorite control and syncs active state', () => {
  const scope = harness();
  const userState = createUserState(scope);
  const card = new FakeElement('article');
  const meta = new FakeElement();
  meta.setAttribute('data-role', 'feature-meta');
  const label = new FakeElement('span');
  label.classList.toggle('label', true);
  meta.appendChild(label);
  card.appendChild(meta);
  userState.decorateCard(card, scope.features[0]);
  const toggle = card.querySelector('[data-role="favorite-toggle"]');
  assert(toggle);
  assert.equal(toggle.classList.contains('a11y-favorite-toggle'), true);
  assert.equal(meta.classList.contains('a11y-feature-meta--favorite'), true);
  assert.equal(meta.children[0], label);
  assert.equal(meta.children.at(-1), toggle);
  assert.equal(toggle.getAttribute('aria-label'), 'favorite_add');
  toggle.click();
  assert.deepEqual(userState.getFavorites(), ['feature-1']);
  assert.equal(toggle.classList.contains('is-active'), true);
  assert.equal(toggle.getAttribute('aria-pressed'), 'true');
  scope.context.set('feature-1', true);
  userState.sync();
  assert.equal(card.classList.contains('is-active'), true);
});

test('favorite controls expose the limit state without changing the five-item cap', () => {
  const scope = harness();
  const userState = createUserState(scope);
  scope.features.slice(0, 5).forEach((feature) => userState.toggleFavorite(feature.slug));
  const card = new FakeElement('article');
  const meta = new FakeElement();
  meta.setAttribute('data-role', 'feature-meta');
  card.appendChild(meta);
  userState.decorateCard(card, scope.features[5]);
  const toggle = card.querySelector('[data-role="favorite-toggle"]');
  assert.equal(toggle.disabled, true);
  assert.equal(toggle.getAttribute('aria-disabled'), 'true');
  assert.equal(toggle.getAttribute('aria-label'), 'favorite_limit');
  assert.equal(userState.getFavorites().length, 5);
});

test('reset clears user-state storage and cleanup is idempotent', () => {
  const scope = harness();
  const userState = createUserState(scope);
  userState.toggleFavorite('feature-1');
  userState.recordChange('feature-1', false, true);
  userState.reset();
  assert.deepEqual(userState.getFavorites(), []);
  assert.deepEqual(userState.getHistory(), []);
  assert.equal(scope.values.has(FAVORITES_KEY), false);
  assert.equal(scope.values.has(ACTIVE_HISTORY_KEY), false);
  userState.cleanup();
  userState.cleanup();
  scope.nodes.undoButton.click();
});

test('blocked storage never prevents in-memory operation', () => {
  const scope = harness({ blocked: true });
  const userState = createUserState(scope);
  assert.equal(userState.toggleFavorite('feature-1'), true);
  userState.recordChange('feature-1', false, true);
  userState.reset();
  assert.deepEqual(userState.getFavorites(), []);
});

test('favorite rows expose synchronized toggle, remove and reorder controls', () => {
  const scope = harness();
  const userState = createUserState(scope);
  userState.toggleFavorite('feature-1');
  userState.toggleFavorite('feature-2');
  let row = scope.nodes.favoritesList.children[0];
  const byRole = role => row.find(node => node.getAttribute('data-role') === role);
  assert.equal(byRole('favorite-activate').getAttribute('aria-pressed'), 'false');
  byRole('favorite-activate').click();
  row = scope.nodes.favoritesList.children[0];
  assert.equal(scope.context.get('feature-1'), true);
  assert.equal(row.find(node => node.getAttribute('data-role') === 'favorite-activate').getAttribute('aria-pressed'), 'true');
  row.find(node => node.getAttribute('data-role') === 'favorite-move-down').click();
  assert.deepEqual(userState.getFavorites(), ['feature-2', 'feature-1']);
  row = scope.nodes.favoritesList.children[1];
  row.find(node => node.getAttribute('data-role') === 'favorite-remove').click();
  assert.deepEqual(userState.getFavorites(), ['feature-2']);
});

test('transaction undo restores profile, favorites, history and feature state exactly', async () => {
  const scope = harness();
  const userState = createUserState(scope);
  scope.context.set('feature-1', true);
  userState.toggleFavorite('feature-2');
  userState.recordChange('feature-1', false, true);
  userState.setProfilePreset('reader');
  const snapshot = userState.captureSnapshot();
  scope.context.set('feature-1', false);
  scope.context.set('feature-3', true);
  userState.reset({ preserveUndo: true });
  userState.setTransactionUndo(snapshot, async value => {
    Object.entries(value.features).forEach(([key, on]) => scope.context.set(key, on));
    userState.restoreSnapshotData(value);
  });
  assert.equal(scope.nodes.undoButton.disabled, false);
  assert.equal(await userState.undo(), true);
  assert.equal(scope.context.get('feature-1'), true);
  assert.equal(scope.context.get('feature-3'), false);
  assert.deepEqual(userState.getFavorites(), ['feature-2']);
  assert.equal(userState.getHistory().length, 1);
  assert.equal(scope.values.get(PROFILE_PRESET_KEY), 'reader');
  assert.equal(scope.nodes.undoButton.disabled, false, 'the pre-transaction unit undo is restored');
});

test('blocked storage still keeps the calculated profile preset transaction usable in memory', () => {
  const scope = harness({ blocked: true });
  const userState = createUserState(scope);
  assert.equal(userState.setProfilePreset('reader'), false);
  assert.equal(userState.getProfilePreset(), '');
  const snapshot = userState.captureSnapshot();
  assert.equal(userState.setTransactionUndo(snapshot, async () => {}), true);
  assert.equal(scope.nodes.undoButton.disabled, false);
});

test('scoped reset can preserve favorites and history while clearing the profile preset', () => {
  const scope = harness();
  const userState = createUserState(scope);
  userState.toggleFavorite('feature-1');
  userState.recordChange('feature-1', false, true);
  userState.setProfilePreset('reader');
  userState.reset({
    preserveFavorites: true,
    preserveHistory: true,
    preserveProfilePreset: false,
    preserveUndo: true,
  });
  assert.deepEqual(userState.getFavorites(), ['feature-1']);
  assert.equal(userState.getHistory().length, 1);
  assert.equal(userState.getProfilePreset(), '');
  assert.equal(scope.values.has(FAVORITES_KEY), true);
  assert.equal(scope.values.has(ACTIVE_HISTORY_KEY), true);
  assert.equal(scope.values.has(PROFILE_PRESET_KEY), false);
});

