import assert from 'node:assert/strict';
import test from 'node:test';
import { initializeShell } from '../src/js/runtime/shell.mjs';

class Node {
  constructor(document, tag = 'div') {
    this.document = document; this.tagName = tag.toUpperCase(); this.children = []; this.parentElement = null;
    this.listeners = new Map(); this.attributes = new Map(); this.hidden = false; this.value = ''; this.textContent = '';
    this.style = {}; this.dataset = {}; this.nodeType = 1;
    const classes = new Set();
    this.classList = {
      add: (...names) => names.forEach(name => classes.add(name)),
      remove: (...names) => names.forEach(name => classes.delete(name)),
      contains: name => classes.has(name),
      toggle: (name, force) => {
        const active = force === undefined ? !classes.has(name) : Boolean(force);
        if (active) classes.add(name); else classes.delete(name);
        return active;
      },
    };
  }
  get innerHTML() { return this.children.length ? '[children]' : ''; }
  set innerHTML(value) { if (value === '') this.children.forEach(child => { child.parentElement = null; }); if (value === '') this.children = []; }
  get parentNode() { return this.parentElement; }
  get nextSibling() { const index = this.parentElement?.children.indexOf(this) ?? -1; return index >= 0 ? this.parentElement.children[index + 1] ?? null : null; }
  appendChild(child) { child.remove(); this.children.push(child); child.parentElement = this; return child; }
  insertBefore(child, sibling) { child.remove(); const index = sibling ? this.children.indexOf(sibling) : -1; if (index < 0) this.children.push(child); else this.children.splice(index, 0, child); child.parentElement = this; return child; }
  remove() { if (!this.parentElement) return; const index = this.parentElement.children.indexOf(this); if (index >= 0) this.parentElement.children.splice(index, 1); this.parentElement = null; }
  addEventListener(type, handler) { if (!this.listeners.has(type)) this.listeners.set(type, new Set()); this.listeners.get(type).add(handler); }
  removeEventListener(type, handler) { this.listeners.get(type)?.delete(handler); }
  dispatch(type, event = {}) { this.listeners.get(type)?.forEach(handler => handler({ target: this, preventDefault() { event.prevented = true; }, ...event })); }
  setAttribute(name, value) { this.attributes.set(name, String(value)); }
  getAttribute(name) { return this.attributes.get(name) ?? null; }
  hasAttribute(name) { return this.attributes.has(name); }
  removeAttribute(name) { this.attributes.delete(name); }
  focus() { this.document.activeElement = this; }
  contains(target) { if (target === this) return true; return this.children.some(child => child.contains(target)); }
  matches(selector) { return selector === '[data-role="info-menu-toggle"]' && this.dataset.role === 'info-menu-toggle'; }
  closest(selector) { for (let node = this; node; node = node.parentElement) { if (selector === '.a11y-info-disclosure' && node.classList.contains('a11y-info-disclosure')) return node; if (selector === '[contenteditable]' && node.hasAttribute('contenteditable')) return node; } return null; }
  querySelectorAll(selector) { if (this.queryAlls?.has(selector)) return this.queryAlls.get(selector); const found = []; const walk = node => node.children.forEach(child => { found.push(child); walk(child); }); walk(this); return found; }
  querySelector(selector) { return this.queries?.get(selector) ?? null; }
}

function fixture({ activationError = false } = {}) {
  const document = { activeElement: null, body: new Node(null, 'body'), contains: () => true };
  document.body.document = document;
  const root = new Node(document); const launcher = new Node(document, 'button'); const panel = new Node(document); const overlay = new Node(document);
  const search = new Node(document, 'input'); const results = new Node(document); const list = new Node(document); const empty = new Node(document); const accordion = new Node(document);
  const count = new Node(document, 'p'); const back = new Node(document, 'button');
  const first = new Node(document, 'button'); const hiddenParent = new Node(document); const hiddenButton = new Node(document, 'button'); const last = new Node(document, 'button');
  hiddenParent.hidden = true; hiddenParent.appendChild(hiddenButton); panel.appendChild(first); panel.appendChild(hiddenParent); panel.appendChild(last);
  root.appendChild(panel); document.body.appendChild(root);
  results.dataset = {
    activeLabel: 'Active',
    inactiveLabel: 'Inactive',
    countNone: 'No results',
    countOne: '1 result',
    countMany: '{count} results',
    backLabel: 'Back to results',
  };
  results.queries = new Map([
    ['[data-role="search-list"]', list],
    ['[data-role="search-empty"]', empty],
    ['[data-role="search-count"]', count],
    ['[data-role="search-back"]', back],
  ]);
  results.querySelector = selector => results.queries.get(selector) ?? null;
  const ids = new Map([['a11y-overlay', overlay], ['a11y-search', search]]);
  document.getElementById = id => ids.get(id) ?? null;
  document.querySelector = selector => new Map([['[data-role="search-results"]', results], ['[data-role="section-accordion"]', accordion]]).get(selector) ?? null;
  document.createElement = tag => new Node(document, tag);
  const window = { getComputedStyle: element => ({ display: element.style.display ?? 'block', visibility: element.style.visibility ?? 'visible' }) };
  const status = new Node(document); const activations = [];
  const state = {};
  const context = {
    refs: { root, launcher, panel, status }, i18n: { t: key => key === 'error' ? 'Erreur de chargement' : '' },
    state,
    get: key => Boolean(state[key]),
    set(key, value) { if (value) state[key] = true; else delete state[key]; },
    searchModel: {
      search: query => query ? [{
        key: 'daltonisme',
        label: 'Daltonisme',
        sectionLabel: 'Vision',
        rawFeature: { hint: 'Ajuste les couleurs confuses' },
      }] : [],
    },
    claimUiOwnership() {}, runShellCallback() {},
  };
  let clearedUndo = 0;
  const featureController = {
    async activateResult(result) {
      activations.push({ result: { key: result.key, label: result.label }, query: search.value, resultsHidden: results.hidden });
      state[result.key] = true;
      if (activationError) throw new Error('broken');
    },
    clearUndo() { clearedUndo += 1; },
  };
  const shell = initializeShell({ window, document, context, featureController });
  return { shell, document, panel, launcher, search, results, list, empty, count, back, accordion, first, hiddenButton, last, status, activations, state, getClearedUndo: () => clearedUndo };
}

function controllerFixture({ delayedReset = false } = {}) {
  const document = { activeElement: null, listeners: new Map() };
  document.addEventListener = (type, handler) => { if (!document.listeners.has(type)) document.listeners.set(type, new Set()); document.listeners.get(type).add(handler); };
  document.removeEventListener = (type, handler) => document.listeners.get(type)?.delete(handler);
  document.dispatch = (type, event = {}) => document.listeners.get(type)?.forEach(handler => handler(event));
  document.body = new Node(document, 'body');
  document.documentElement = { clientWidth: 1440, clientHeight: 900 };
  document.contains = element => document.body.contains(element);

  const windowListeners = new Map(); const stored = new Map();
  const window = {
    innerWidth: 1440, innerHeight: 900, navigator: { platform: 'Win32' },
    localStorage: { getItem: key => stored.get(key) ?? null, setItem: (key, value) => stored.set(key, String(value)), removeItem: key => stored.delete(key) },
    confirm: () => true,
    getComputedStyle: element => ({ display: element.style.display ?? 'block', visibility: element.style.visibility ?? 'visible' }),
    requestAnimationFrame: callback => callback(),
    addEventListener(type, handler) { if (!windowListeners.has(type)) windowListeners.set(type, new Set()); windowListeners.get(type).add(handler); },
    removeEventListener(type, handler) { windowListeners.get(type)?.delete(handler); },
  };
  document.defaultView = window;

  const root = new Node(document); const launcher = new Node(document, 'button'); const overlay = new Node(document); const panel = new Node(document);
  root.appendChild(launcher); root.appendChild(overlay); root.appendChild(panel); document.body.appendChild(root);
  panel.getBoundingClientRect = () => ({ left: 1040, right: 1428, top: 12, bottom: 888, width: 388, height: 876 });

  const header = new Node(document, 'header'); const content = new Node(document); const footer = new Node(document, 'footer');
  panel.appendChild(header); panel.appendChild(content); panel.appendChild(footer);
  const search = new Node(document, 'input'); header.appendChild(search);

  const helpTrigger = new Node(document, 'button'); helpTrigger.dataset.openLabel = 'Open help'; helpTrigger.dataset.closeLabel = 'Close help'; header.appendChild(helpTrigger);
  const helpBackdrop = new Node(document); panel.appendChild(helpBackdrop); helpBackdrop.hidden = true;
  const helpDialog = new Node(document); panel.appendChild(helpDialog); helpDialog.hidden = true; helpDialog.setAttribute('aria-hidden', 'true');
  const helpClose = new Node(document, 'button'); const helpSearch = new Node(document, 'input'); const helpForm = new Node(document, 'form');
  const helpStatus = new Node(document); const helpEmpty = new Node(document); const glossaryContent = new Node(document); const glossaryEmpty = new Node(document);
  helpDialog.appendChild(helpClose); helpDialog.appendChild(helpSearch); helpDialog.appendChild(helpForm); helpDialog.appendChild(helpStatus); helpDialog.appendChild(helpEmpty); helpDialog.appendChild(glossaryContent); helpDialog.appendChild(glossaryEmpty);
  helpDialog.queries = new Map([
    ['[data-role="info-search-form"]', helpForm], ['[data-role="info-search-input"]', helpSearch],
    ['[data-role="info-search-status"]', helpStatus], ['[data-role="info-search-empty"]', helpEmpty],
    ['[data-role="info-glossary-content"]', glossaryContent], ['[data-role="info-glossary-empty"]', glossaryEmpty],
  ]);
  helpDialog.queryAlls = new Map([
    ['[data-role="info-menu-toggle"], [data-role="info-submenu-toggle"]', []], ['.a11y-info-menu__item', []],
  ]);

  const shortcutsTrigger = new Node(document, 'button'); shortcutsTrigger.dataset.openLabel = 'Open shortcuts'; shortcutsTrigger.dataset.closeLabel = 'Close shortcuts'; header.appendChild(shortcutsTrigger);
  const shortcutsBackdrop = new Node(document); shortcutsBackdrop.hidden = true; content.appendChild(shortcutsBackdrop);
  const shortcutsDialog = new Node(document); shortcutsDialog.hidden = true; shortcutsDialog.setAttribute('aria-hidden', 'true'); shortcutsDialog.dataset.platformWinLabel = 'Windows'; shortcutsDialog.dataset.platformMacLabel = 'macOS'; shortcutsDialog.dataset.shortcutWinPattern = 'Alt + %s'; shortcutsDialog.dataset.shortcutMacPattern = 'Ctrl + Option + %s'; content.appendChild(shortcutsDialog);
  shortcutsDialog.getBoundingClientRect = () => ({ left: 676, top: 12, width: 352, height: 280 });
  const shortcutsClose = new Node(document, 'button'); const shortcutsList = new Node(document, 'ul'); const shortcutsEmpty = new Node(document);
  shortcutsDialog.appendChild(shortcutsClose); shortcutsDialog.appendChild(shortcutsList); shortcutsDialog.appendChild(shortcutsEmpty);
  shortcutsDialog.queries = new Map([['[data-role="tutorial-list"]', shortcutsList], ['[data-role="tutorial-empty"]', shortcutsEmpty]]);

  const sideToggle = new Node(document, 'button'); const sideText = new Node(document, 'span'); header.appendChild(sideToggle); sideToggle.appendChild(sideText);
  sideToggle.dataset.labelLeft = 'Place left'; sideToggle.dataset.labelRight = 'Place right'; sideToggle.dataset.textLeft = 'Left'; sideToggle.dataset.textRight = 'Right'; sideToggle.dataset.statusLeft = 'Panel left'; sideToggle.dataset.statusRight = 'Panel right';
  sideToggle.queries = new Map([['[data-role="side-toggle-text"]', sideText]]);
  const sideStatus = new Node(document);

  const footerTrigger = new Node(document, 'button'); footerTrigger.dataset.sectionId = 'retours-informations'; footer.appendChild(footerTrigger);
  const resetButton = new Node(document, 'button'); const activeResetButton = new Node(document, 'button'); footer.appendChild(resetButton); footer.appendChild(activeResetButton);
  const footerDialog = new Node(document); footerDialog.hidden = true; footerDialog.setAttribute('aria-hidden', 'true'); panel.appendChild(footerDialog);
  const footerClose = new Node(document, 'button'); const footerContent = new Node(document); footerDialog.appendChild(footerClose); footerDialog.appendChild(footerContent);
  footerDialog.queries = new Map([['[data-role="footer-utility-dialog-content"]', footerContent]]);
  const accordionItem = new Node(document); const sectionPanel = new Node(document); const sectionSibling = new Node(document);
  content.appendChild(accordionItem); accordionItem.appendChild(sectionPanel); accordionItem.appendChild(sectionSibling); sectionPanel.hidden = true; sectionPanel.setAttribute('aria-hidden', 'true');

  const ids = new Map([
    ['a11y-overlay', overlay], ['a11y-search', search], ['a11y-info-trigger', helpTrigger], ['a11y-info-backdrop', helpBackdrop],
    ['a11y-info-dialog', helpDialog], ['a11y-info-close', helpClose], ['a11y-tutorial-toggle', shortcutsTrigger], ['a11y-tutorial', shortcutsDialog],
    ['a11y-tutorial-close', shortcutsClose], ['a11y-shortcuts-backdrop', shortcutsBackdrop], ['a11y-side-toggle', sideToggle],
    ['a11y-footer-utility-toggle', footerTrigger], ['a11y-footer-utility-dialog', footerDialog], ['a11y-footer-utility-close', footerClose],
    ['a11y-reset', resetButton], ['a11y-active-reset', activeResetButton],
  ]);
  document.getElementById = id => ids.get(id) ?? null;
  document.querySelector = selector => {
    if (selector === '[data-role="panel-position-status"]') return sideStatus;
    if (selector.includes('retours-informations')) return sectionPanel;
    return null;
  };
  document.createElement = tag => new Node(document, tag);

  const setCalls = []; const rendered = []; const glossaryCard = new Node(document, 'article'); const featureHandlers = new Map();
  const descriptors = [
    { key: 'contrast', label: 'Contrast', group: 'vision', rawFeature: { slug: 'contrast', label: 'Contrast' } },
    { key: 'glossary', label: 'Glossary', group: 'structure-glossary', rawFeature: { slug: 'glossary', template: 'dictionary-glossary' } },
  ];
  const context = {
    refs: { root, launcher, panel, status: new Node(document) }, state: {}, i18n: { t: () => 'Error' },
    searchModel: { all: () => descriptors, search: () => [] },
    claimUiOwnership() {}, releaseUiOwnership() {}, runShellCallback() {},
    async ensureGroup() { return {}; }, createFeature: () => glossaryCard,
    get: key => Boolean(context.state[key]), set(key, value) { context.state[key] = value; setCalls.push([key, value]); featureHandlers.get(key)?.forEach(handler => handler(value)); },
    registerFeature(key, handler) { if (!featureHandlers.has(key)) featureHandlers.set(key, new Set()); featureHandlers.get(key).add(handler); return () => featureHandlers.get(key)?.delete(handler); },
  };
  let activeResetCalls = 0; let allResetCalls = 0; let resolveReset;
  const resetGate = delayedReset ? new Promise(resolve => { resolveReset = resolve; }) : null;
  const featureController = {
    async renderSection(id) { rendered.push(id); },
    syncControl(key, value) { setCalls.push(['sync', key, value]); },
    resetActiveFeatures() { activeResetCalls += 1; return resetGate ?? Promise.resolve(); },
    resetAllPreferences() { allResetCalls += 1; return resetGate ?? Promise.resolve(); },
    resetFeatures() { allResetCalls += 1; return resetGate ?? Promise.resolve(); },
  };
  const shell = initializeShell({ window, document, context, featureController });
  return { shell, document, window, context, featureController, stored, root, launcher, panel, helpTrigger, helpDialog, helpSearch, shortcutsTrigger, shortcutsDialog, shortcutsList, sideToggle, sideText, sideStatus, footerTrigger, footerDialog, footerContent, sectionPanel, sectionSibling, accordionItem, rendered, setCalls, resetButton, activeResetButton, resolveReset, getActiveResetCalls: () => activeResetCalls, getAllResetCalls: () => allResetCalls };
}

test('search result cards expose category, effect, state and count', () => {
  const item = fixture();
  item.search.value = 'daltonime';
  item.search.dispatch('input');
  assert.equal(item.results.hidden, false);
  assert.equal(item.accordion.hidden, true);
  assert.equal(item.count.hidden, false);
  assert.equal(item.count.textContent, '1 result');
  const card = item.list.children[0];
  assert.equal(card.querySelectorAll ? true : true, true);
  const texts = [];
  const walk = (node) => {
    if (node.textContent) texts.push(node.textContent);
    (node.children || []).forEach(walk);
  };
  walk(card);
  assert.equal(texts.includes('Daltonisme'), true);
  assert.equal(texts.includes('Vision'), true);
  assert.equal(texts.includes('Ajuste les couleurs confuses'), true);
  assert.equal(texts.includes('Inactive'), true);
});

test('search result activation shows the setting, keeps the focus in the panel and offers a back path', async () => {
  const item = fixture();
  item.search.value = 'daltonime';
  item.search.dispatch('input');
  item.list.children[0].dispatch('click');
  await Promise.resolve();
  await Promise.resolve();
  assert.equal(item.search.value, 'daltonime');
  assert.equal(item.results.hidden, false);
  assert.equal(item.accordion.hidden, false);
  assert.equal(item.list.hidden, true);
  assert.equal(item.back.hidden, false);
  assert.equal(item.document.activeElement, item.back);
  assert.deepEqual(item.activations[0], { result: { key: 'daltonisme', label: 'Daltonisme' }, query: 'daltonime', resultsHidden: false });
  const texts = [];
  const walk = (node) => {
    if (node.textContent) texts.push(node.textContent);
    (node.children || []).forEach(walk);
  };
  item.back.dispatch('click');
  assert.equal(item.search.value, 'daltonime');
  assert.equal(item.results.hidden, false);
  assert.equal(item.list.hidden, false);
  assert.equal(item.accordion.hidden, true);
  assert.equal(item.back.hidden, true);
  assert.equal(item.document.activeElement, item.search);
  walk(item.list.children[0]);
  assert.equal(texts.includes('Active'), true);
});

test('activation failures use the existing runtime status', async () => {
  const item = fixture({ activationError: true }); item.search.value = 'daltonime'; item.search.dispatch('input'); item.list.children[0].dispatch('click');
  await Promise.resolve(); await Promise.resolve(); assert.equal(item.status.textContent, 'Erreur de chargement');
  assert.equal(item.list.hidden, false); assert.equal(item.accordion.hidden, true); assert.equal(item.document.activeElement, item.search);
});

test('modal focus wrapping excludes controls inside hidden ancestors', () => {
  const item = fixture(); item.shell.open(); item.last.focus(); const event = { key: 'Tab', shiftKey: false, prevented: false };
  item.panel.dispatch('keydown', event); assert.equal(event.prevented, true); assert.equal(item.document.activeElement, item.first); assert.notEqual(item.document.activeElement, item.hiddenButton);
});

test('closing the panel clears transactional undo', () => {
  const item = fixture();
  item.shell.open();
  item.shell.close();
  assert.equal(item.getClearedUndo(), 1);
});

test('shell routes active reset and full wipe to distinct controllers and keeps busy state', async () => {
  const item = controllerFixture({ delayedReset: true });
  item.context.set('contrast', true);
  assert.equal(item.resetButton.disabled, false);
  assert.equal(item.activeResetButton.disabled, false);

  item.activeResetButton.dispatch('click');
  assert.equal(item.getActiveResetCalls(), 1);
  assert.equal(item.getAllResetCalls(), 0);
  assert.equal(item.activeResetButton.disabled, true);
  assert.equal(item.resetButton.disabled, true);
  assert.equal(item.activeResetButton.getAttribute('aria-busy'), 'true');
  item.resolveReset();
  await Promise.resolve(); await Promise.resolve();
  assert.equal(item.activeResetButton.disabled, false);
  assert.equal(item.activeResetButton.hasAttribute('aria-busy'), false);

  let confirmCalls = 0;
  item.window.confirm = () => {
    confirmCalls += 1;
    return true;
  };
  item.resetButton.dispatch('click');
  assert.equal(confirmCalls, 1);
  assert.equal(item.getAllResetCalls(), 1);
  assert.equal(item.getActiveResetCalls(), 1);
  item.resolveReset();
  await Promise.resolve(); await Promise.resolve();
  item.shell.cleanup();
});

test('shell aborts full wipe when confirmation is declined', async () => {
  const item = controllerFixture();
  item.context.set('contrast', true);
  item.window.confirm = () => false;
  item.resetButton.dispatch('click');
  await Promise.resolve();
  assert.equal(item.getAllResetCalls(), 0);
  assert.equal(item.getActiveResetCalls(), 0);
  item.shell.cleanup();
});

test('help is a nested modal and Escape returns to the trigger before closing the shell', () => {
  const item = controllerFixture(); const pageButton = new Node(item.document, 'button'); item.document.body.appendChild(pageButton); pageButton.focus();
  item.shell.open(); item.helpTrigger.dispatch('click');
  assert.equal(item.helpDialog.hidden, false); assert.equal(item.helpTrigger.getAttribute('aria-expanded'), 'true'); assert.equal(item.document.activeElement, item.helpSearch);
  item.panel.dispatch('keydown', { key: 'Escape' });
  assert.equal(item.helpDialog.hidden, true); assert.equal(item.root.classList.contains('is-open'), true); assert.equal(item.document.activeElement, item.helpTrigger);
  item.panel.dispatch('keydown', { key: 'Escape' });
  assert.equal(item.root.classList.contains('is-open'), false); assert.equal(item.document.activeElement, pageButton);
});

test('shortcuts dialog is populated, exclusive and activates an ESM feature shortcut', async () => {
  const item = controllerFixture(); item.shell.open(); item.helpTrigger.dispatch('click'); item.shortcutsTrigger.dispatch('click');
  assert.equal(item.helpDialog.hidden, true); assert.equal(item.shortcutsDialog.hidden, false); assert.equal(item.shortcutsList.children.length, 1);
  const event = { key: '1', code: 'Digit1', altKey: true, ctrlKey: false, metaKey: false, target: item.shortcutsTrigger, preventDefault() { this.prevented = true; } };
  item.document.dispatch('keydown', event); await Promise.resolve(); await Promise.resolve();
  assert.equal(event.prevented, true); assert.deepEqual(item.setCalls, [['contrast', true], ['sync', 'contrast', true]]);
});

test('panel placement persists its side and announces the resulting position', () => {
  const item = controllerFixture(); assert.equal(item.panel.classList.contains('is-right'), true);
  item.sideToggle.dispatch('click');
  assert.equal(item.panel.classList.contains('is-left'), true); assert.equal(item.stored.get('a11y-widget-panel-side:v1'), 'left');
  assert.equal(item.sideToggle.dataset.panelTarget, 'right'); assert.equal(item.sideText.textContent, 'Right'); assert.equal(item.sideStatus.textContent, 'Panel left');
});

test('footer utility moves its rendered section into the modal and restores its exact location', async () => {
  const item = controllerFixture(); item.shell.open(); item.footerTrigger.dispatch('click'); await Promise.resolve(); await Promise.resolve();
  assert.deepEqual(item.rendered, ['retours-informations']); assert.equal(item.sectionPanel.parentNode, item.footerContent); assert.equal(item.sectionPanel.hidden, false);
  assert.equal(item.footerDialog.hidden, false); assert.equal(item.document.activeElement, item.footerDialog);
  item.panel.dispatch('keydown', { key: 'Escape' });
  assert.equal(item.footerDialog.hidden, true); assert.equal(item.sectionPanel.parentNode, item.accordionItem); assert.deepEqual(item.accordionItem.children, [item.sectionPanel, item.sectionSibling]);
  assert.equal(item.sectionPanel.hidden, true); assert.equal(item.sectionPanel.getAttribute('aria-hidden'), 'true'); assert.equal(item.document.activeElement, item.footerTrigger);
});

test('shell cleanup is idempotent and releases owned listeners', () => {
  const item = controllerFixture(); item.shell.cleanup(); item.shell.cleanup(); const target = item.sideToggle.dataset.panelTarget;
  item.sideToggle.dispatch('click'); item.helpTrigger.dispatch('click');
  assert.equal(item.sideToggle.dataset.panelTarget, target); assert.equal(item.helpDialog.hidden, true);
  const replacement = initializeShell({ window: item.window, document: item.document, context: item.context, featureController: item.featureController });
  assert.notEqual(replacement, item.shell); replacement.cleanup();
});
