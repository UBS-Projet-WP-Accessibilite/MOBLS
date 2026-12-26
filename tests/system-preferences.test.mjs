import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import {
  applySystemPreferencePlan,
  applyTransientSystemPreferencePlan,
  buildTransientSystemPreferenceCss,
  createSystemPreferenceService,
  detectSystemPreferences,
  hasExplicitMotionState,
  hasExplicitVisionState,
  planSystemPreferences,
  previewSystemPreferences,
} from '../src/js/runtime/system-preferences.mjs';

test('system preference detection and preview are pure', () => {
  const calls = [];
  const matchMedia = query => { calls.push(query); return { media: query, matches: /reduced-motion|forced-colors|contrast: more/.test(query) }; };
  const detected = detectSystemPreferences(matchMedia);
  assert.deepEqual(detected, { reducedMotion: true, forcedColors: true, contrast: 'more', colorScheme: 'no-preference', moreContrast: true, darkScheme: false });
  const plan = previewSystemPreferences(matchMedia);
  assert.deepEqual(plan.actions[0], { type: 'reduce-motion', group: 'movement-engine', when: 'no-explicit-motion' });
  assert.equal(plan.actions.length, 1);
  assert.equal(plan.information[0].type, 'forced-colors');
  assert.deepEqual(plan.suggestions, []);
  assert.equal(calls.length, 14);
});

test('less contrast becomes an action while custom and color scheme remain information', () => {
  const plan = planSystemPreferences({ reducedMotion: false, forcedColors: false, contrast: 'less', colorScheme: 'light' });
  assert.deepEqual(plan.actions, [{ type: 'decrease-contrast', group: 'vision', when: 'no-explicit-vision' }]);
  assert.deepEqual(plan.information.map(item => [item.type, item.value]), [['color-scheme', 'light']]);
  assert.deepEqual(planSystemPreferences({ contrast: 'custom' }).information.map(item => [item.type, item.value]), [['color-scheme', 'unsupported'], ['contrast', 'custom']]);
});

test('more contrast is omitted from the plan when vision is already explicit', () => {
  assert.deepEqual(planSystemPreferences({ contrast: 'more' }, { hasExplicitVision: true }).actions, []);
  assert.deepEqual(planSystemPreferences({ contrast: 'less' }, { hasExplicitVision: true }).actions, []);
});

test('explicit motion wins and forced colors suppresses automatic visual contrast', () => {
  assert.deepEqual(planSystemPreferences(
    { reducedMotion: true, forcedColors: true, contrast: 'more' },
    { hasExplicitMotion: true, hasExplicitVision: false },
  ).actions, []);
});

test('unsupported media features are reported explicitly', () => {
  const detected = detectSystemPreferences(query => ({ media: 'not all', matches: false, query }));
  assert.equal(detected.contrast, 'unsupported'); assert.equal(detected.colorScheme, 'unsupported');
});

test('stored feature and group settings are recognized as explicit choices', () => {
  const values = new Map([
    ['a11y-widget-epilepsy-settings:v1', '{}'],
    ['a11y-widget-brightness-settings:v1', '{}'],
  ]);
  const context = {
    state: {},
    storage: { getItem: key => values.get(key) ?? null },
    searchModel: { all: () => [{ key: 'luminosite-reglages', group: 'vision' }] },
  };
  assert.equal(hasExplicitMotionState(context), true);
  assert.equal(hasExplicitVisionState(context), true);
  values.clear();
  context.state['epilepsie-protection'] = false;
  context.state['luminosite-reglages'] = false;
  assert.equal(hasExplicitMotionState(context), true);
  assert.equal(hasExplicitVisionState(context), true);
});

function fakeDocument() {
  const attributes = new Map();
  const children = [];
  const root = {
    hasAttribute: name => attributes.has(name),
    getAttribute: name => attributes.get(name) ?? null,
    setAttribute: (name, value) => attributes.set(name, String(value)),
    removeAttribute: name => attributes.delete(name),
    appendChild(node) { children.push(node); node.isConnected = true; return node; },
  };
  const document = {
    documentElement: root,
    head: root,
    createElement() {
      return {
        id: '',
        textContent: '',
        isConnected: false,
        setAttribute() {},
        remove() {
          const index = children.indexOf(this);
          if (index >= 0) children.splice(index, 1);
          this.isConnected = false;
        },
      };
    },
    getElementById: id => children.find(node => node.id === id) ?? null,
  };
  return { document, root, attributes, children };
}

test('transient system application is scoped, non-persistent and restores exact ownership', () => {
  const fixture = fakeDocument();
  fixture.root.setAttribute('data-a11y-system-color-scheme', 'author-value');
  const plan = planSystemPreferences({
    reducedMotion: true,
    forcedColors: false,
    contrast: 'more',
    colorScheme: 'dark',
  });
  const transaction = applyTransientSystemPreferencePlan(plan, fixture);
  assert.equal(transaction.persistent, false);
  assert.equal(fixture.attributes.get('data-a11y-system-reduced-motion'), 'reduce');
  assert.equal(fixture.attributes.get('data-a11y-system-color-scheme'), 'dark');
  assert.equal(fixture.children.length, 1);
  assert.match(fixture.children[0].textContent, /animation-duration:\.01ms/);
  assert.match(fixture.children[0].textContent, /contrast\(120%\)/);
  assert.doesNotMatch(fixture.children[0].textContent, /localStorage|a11y-widget-prefs/);
  transaction.rollback();
  transaction.rollback();
  assert.equal(fixture.attributes.has('data-a11y-system-reduced-motion'), false);
  assert.equal(fixture.attributes.get('data-a11y-system-color-scheme'), 'author-value');
  assert.equal(fixture.children.length, 0);
});

test('transient CSS keeps forced colors free of visual filters', () => {
  const plan = planSystemPreferences({ reducedMotion: true, forcedColors: true, contrast: 'more' });
  const css = buildTransientSystemPreferenceCss(plan);
  assert.match(css, /animation-duration:\.01ms/);
  assert.doesNotMatch(css, /filter:/);
});

function mediaWindow(initial = {}) {
  const states = new Map(Object.entries(initial));
  const events = new Map();
  const queryLists = new Map();
  const window = {
    document: null,
    CustomEvent: class {
      constructor(type, options) { this.type = type; this.detail = options.detail; }
    },
    matchMedia(query) {
      if (!queryLists.has(query)) {
        const handlers = new Set();
        queryLists.set(query, {
          media: query,
          get matches() { return Boolean(states.get(query)); },
          addEventListener(type, handler) { if (type === 'change') handlers.add(handler); },
          removeEventListener(type, handler) { if (type === 'change') handlers.delete(handler); },
          handlers,
        });
      }
      return queryLists.get(query);
    },
    addEventListener(type, handler) {
      if (!events.has(type)) events.set(type, new Set());
      events.get(type).add(handler);
    },
    removeEventListener(type, handler) { events.get(type)?.delete(handler); },
    dispatchEvent(event) { events.get(event.type)?.forEach(handler => handler(event)); },
    set(query, value) {
      states.set(query, value);
      queryLists.get(query)?.handlers.forEach(handler => handler({ matches: value, media: query }));
    },
    listenerCount() {
      return [...queryLists.values()].reduce((sum, item) => sum + item.handlers.size, 0)
        + [...events.values()].reduce((sum, set) => sum + set.size, 0);
    },
  };
  return window;
}

test('live media changes update session state without storage writes and cleanup detaches listeners', async () => {
  const fixture = fakeDocument();
  const window = mediaWindow({
    '(prefers-reduced-motion: reduce)': true,
    '(prefers-color-scheme: dark)': true,
  });
  window.document = fixture.document;
  let writes = 0;
  const context = {
    state: {},
    storage: {
      getItem: () => null,
      setItem: () => { writes += 1; },
    },
    searchModel: { all: () => [], get: () => null },
  };
  const service = createSystemPreferenceService({ window, document: fixture.document, context });
  service.start();
  assert.equal(fixture.attributes.get('data-a11y-system-reduced-motion'), 'reduce');
  assert.equal(fixture.attributes.get('data-a11y-system-color-scheme'), 'dark');
  assert.ok(window.listenerCount() >= 9);
  window.set('(prefers-reduced-motion: reduce)', false);
  await Promise.resolve();
  assert.equal(fixture.attributes.get('data-a11y-system-reduced-motion'), 'no-preference');
  assert.equal(writes, 0);
  service.cleanup();
  assert.equal(window.listenerCount(), 0);
  assert.equal(fixture.attributes.has('data-a11y-system-reduced-motion'), false);
  window.set('(prefers-reduced-motion: reduce)', true);
  await Promise.resolve();
  assert.equal(fixture.attributes.has('data-a11y-system-reduced-motion'), false);
});

test('a user toggle takes priority while reset returns control to the system preference', async () => {
  const fixture = fakeDocument();
  const window = mediaWindow({ '(prefers-reduced-motion: reduce)': true });
  window.document = fixture.document;
  const context = {
    state: {},
    storage: { getItem: () => null },
    searchModel: { all: () => [], get: () => null },
  };
  const service = createSystemPreferenceService({ window, document: fixture.document, context });
  service.start();
  window.dispatchEvent(new window.CustomEvent('a11y:toggle', {
    detail: { key: 'epilepsie-protection', on: false, source: 'user' },
  }));
  await Promise.resolve();
  assert.equal(fixture.children[0].textContent, '');
  window.dispatchEvent(new window.CustomEvent('a11y:toggle', {
    detail: { key: 'epilepsie-protection', on: false, source: 'reset' },
  }));
  await Promise.resolve();
  assert.match(fixture.children[0].textContent, /animation-duration:\.01ms/);
  service.cleanup();
});

test('entry starts the system bootstrap before visual controllers and the shell', async () => {
  const entry = await readFile(new URL('../src/js/entry.mjs', import.meta.url), 'utf8');
  const scopeMark = entry.indexOf("contentRoot?.setAttribute('data-a11y-content-root', '')");
  const bootstrap = entry.indexOf('systemPreferences.start()');
  const core = entry.indexOf('initializeCoreFeatures(');
  const shell = entry.indexOf('initializeShell(');
  assert.ok(scopeMark >= 0 && scopeMark < bootstrap);
  assert.ok(bootstrap < core);
  assert.ok(bootstrap < shell);
});

test('manual reduced-motion apply persists through existing v1 settings and is reversible', async () => {
  const commits = []; const settings = { reduceMotion: false, stopGifs: true };
  const service = { getState: () => ({ epilepsy: { ...settings } }), setEpilepsy(value, persist) { commits.push(['settings', value, persist]); Object.assign(settings, value); } };
  const context = { get: () => false, searchModel: { all: () => [] }, ensureGroup: async () => service, commit: (...args) => commits.push(['feature', ...args]) };
  const transaction = await applySystemPreferencePlan(planSystemPreferences({ reducedMotion: true }), context);
  assert.equal(settings.reduceMotion, true);
  assert.deepEqual(commits[1], ['feature', 'epilepsie-protection', true, { persist: true, source: 'system-profile' }]);
  await transaction.rollback();
  assert.equal(settings.reduceMotion, false);
  assert.deepEqual(commits.at(-1), ['feature', 'epilepsie-protection', false, { persist: true, source: 'system-profile' }]);
});

test('failed application rolls back earlier actions', async () => {
  let active = false;
  const service = { getState: () => ({ epilepsy: { reduceMotion: false } }), setEpilepsy(value) { active = value.reduceMotion; } };
  const context = { get: () => false, searchModel: { all: () => [] }, ensureGroup: async () => service, commit(_key, value) { active = value; throw new Error('commit failed'); } };
  await assert.rejects(applySystemPreferencePlan(planSystemPreferences({ reducedMotion: true }), context), /commit failed/);
  assert.equal(active, false);
});

test('all required groups load before the first system mutation', async () => {
  const order = [];
  const movement = { getState: () => ({ epilepsy: {} }), setEpilepsy() { order.push('mutate:movement'); } };
  const vision = { getState: () => ({ brightness: {} }), setBrightness() { order.push('mutate:vision'); } };
  const context = {
    searchModel: { all: () => [] }, state: {}, get: () => false,
    async ensureGroup(group) { order.push(`load:${group}`); return group === 'vision' ? vision : movement; },
    commit() {},
  };
  await applySystemPreferencePlan(
    planSystemPreferences({ reducedMotion: true, contrast: 'more' }, { hasExplicitVision: false }),
    context,
  );
  assert.deepEqual(order.slice(0, 2).sort(), ['load:movement-engine', 'load:vision']);
  assert.equal(order.slice(2).every(item => item.startsWith('mutate:')), true);
});

test('more contrast applies only without explicit vision state and rolls back', async () => {
  const calls = []; const brightness = { mode: 'normal', contrast: 100 };
  const service = { getState: () => ({ brightness: { ...brightness } }), setBrightness(value, persist) { calls.push(['settings', value, persist]); Object.assign(brightness, value); } };
  const descriptors = [{ key: 'luminosite-reglages', group: 'vision' }];
  const context = { state: {}, searchModel: { all: () => descriptors }, get: () => false, ensureGroup: async group => { calls.push(['ensure', group]); return service; }, commit: (...args) => calls.push(['feature', ...args]) };
  const transaction = await applySystemPreferencePlan(planSystemPreferences({ contrast: 'more' }), context);
  assert.equal(brightness.mode, 'high_contrast'); assert.deepEqual(calls[0], ['ensure', 'vision']);
  await transaction.rollback(); assert.equal(brightness.mode, 'normal');
  calls.length = 0; context.state['luminosite-reglages'] = true;
  await applySystemPreferencePlan(planSystemPreferences({ contrast: 'more' }), context);
  assert.deepEqual(calls, [['ensure', 'vision']]);
});

test('less contrast applies low contrast, persists, and rolls back exactly', async () => {
  const calls = []; const brightness = { mode: 'normal', contrast: 120, saturation: 90 };
  const service = { getState: () => ({ brightness: { ...brightness } }), setBrightness(value, persist) { calls.push(['settings', { ...value }, persist]); Object.keys(brightness).forEach(key => delete brightness[key]); Object.assign(brightness, value); } };
  const context = { state: {}, searchModel: { all: () => [{ key: 'luminosite-reglages', group: 'vision' }] }, get: () => false, ensureGroup: async () => service, commit: (...args) => calls.push(['feature', ...args]) };
  const transaction = await applySystemPreferencePlan(planSystemPreferences({ contrast: 'less' }), context);
  assert.equal(brightness.mode, 'low_contrast'); assert.equal(calls[0][2], true); assert.deepEqual(calls[1], ['feature', 'luminosite-reglages', true, { persist: true, source: 'system-profile' }]);
  await transaction.rollback(); assert.deepEqual(brightness, { mode: 'normal', contrast: 120, saturation: 90 }); assert.deepEqual(calls.at(-1), ['feature', 'luminosite-reglages', false, { persist: true, source: 'system-profile' }]);
});
