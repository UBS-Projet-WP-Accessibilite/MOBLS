import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';

import {
  createRuntimeI18n,
  readRuntimeConfig,
} from '../src/js/runtime/config.mjs';
import { createRuntimeUiState } from '../src/js/runtime/ui-state.mjs';
import { createPublicApiRuntime } from '../src/js/runtime/public-api.mjs';
import {
  connectionAllowsPreload,
  installRuntimePreload,
} from '../src/js/runtime/preload-policy.mjs';
import {
  createRuntimeContext,
  getOrCreateRuntimeContext,
} from '../src/js/runtime/runtime-context.mjs';
import { loadRuntimeStyles } from '../src/js/runtime/style-loader.mjs';
import {
  createRuntimeStorageAdapter,
  getSafeLocalStorage,
} from '../src/js/runtime/storage-adapter.mjs';
import { createFeatureSearchModel } from '../src/js/runtime/feature-catalog.mjs';
import { ModuleRegistry } from '../src/js/core/module-registry.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

test('runtime config and catalogue tolerate missing or invalid JSON', () => {
  assert.deepEqual(readRuntimeConfig(null), {});
  assert.deepEqual(readRuntimeConfig({ textContent: '{invalid' }), {});

  const config = readRuntimeConfig({
    textContent: JSON.stringify({
      strings: { loading: 'Serveur' },
    }),
  });
  const i18n = createRuntimeI18n(config);

  assert.equal(Object.hasOwn(config, 'legacyUrl'), false);
  assert.equal(i18n.t('loading'), 'Serveur');
  assert.equal(i18n.t('ready'), '');
});

test('runtime UI updates status and aria-busy consistently', () => {
  const makeElement = () => ({
    attributes: new Map(),
    setAttribute(name, value) {
      this.attributes.set(name, value);
    },
  });
  const rootElement = makeElement();
  const panel = makeElement();
  const launcher = makeElement();
  const status = { textContent: '' };
  const ui = createRuntimeUiState({ root: rootElement, panel, launcher, status });

  ui.setBusy(true);
  ui.setStatus('Chargement');

  assert.equal(rootElement.attributes.get('aria-busy'), 'true');
  assert.equal(panel.attributes.get('aria-busy'), 'true');
  assert.equal(launcher.attributes.get('aria-busy'), 'true');
  assert.equal(status.textContent, 'Chargement');

  ui.setBusy(false);
  assert.equal(rootElement.attributes.get('aria-busy'), 'false');
});

test('public API delegates directly and lazily initializes the owning group', async () => {
  const registrations = [];
  const sets = [];
  let groupLoads = 0;
  const context = {
    registerFeature(key, handler) {
      registrations.push([key, handler]);
      return () => registrations.push(['unsubscribe', key]);
    },
    get(key) {
      return key === 'known';
    },
    set(key, value) {
      sets.push([key, value]);
    },
    searchModel: { get: (key) => key === 'mode-nuit' ? { group: 'vision' } : null },
    ensureGroup: async (group) => {
      groupLoads += 1;
      return group;
    },
  };
  const runtime = createPublicApiRuntime({ context });
  const unsubscribe = runtime.api.registerFeature('mode-nuit', () => {});
  runtime.api.set('mode-nuit', true);
  await Promise.resolve();

  assert.equal(registrations.length, 1);
  assert.deepEqual(sets, [['mode-nuit', true]]);
  assert.equal(groupLoads, 1);
  assert.equal(runtime.api.get('known'), true);

  unsubscribe();
  assert.deepEqual(registrations.at(-1), ['unsubscribe', 'mode-nuit']);
});

test('preload policy respects Save-Data and slow connections', () => {
  assert.equal(connectionAllowsPreload({}), true);
  assert.equal(connectionAllowsPreload({ connection: { saveData: true } }), false);
  assert.equal(connectionAllowsPreload({ connection: { effectiveType: '2g' } }), false);
  assert.equal(connectionAllowsPreload({ mozConnection: { effectiveType: '4g' } }), true);
});

test('preload installation is idempotent and does not duplicate listeners', () => {
  const listeners = [];
  const launcher = {
    addEventListener: (type) => listeners.push(type),
    removeEventListener() {},
  };
  const window = {
    setTimeout: () => 1,
    clearTimeout() {},
  };
  const options = {
    window,
    navigator: { connection: { saveData: true } },
    launcher,
    preload: () => Promise.resolve(),
  };

  const first = installRuntimePreload(options);
  const second = installRuntimePreload(options);

  assert.equal(first, second);
  assert.deepEqual(listeners, ['pointerenter', 'focus']);
  first.cleanup();
});

test('deferred runtime styles are loaded once', async () => {
  const links = [];
  const document = {
    baseURI: 'https://example.test/',
    querySelectorAll: () => links,
    createElement: () => ({ dataset: {}, addEventListener(type, handler) { this[type] = handler; } }),
    head: { appendChild(link) { links.push(link); link.load(); } },
  };

  await loadRuntimeStyles(document, ['/modules-reading.css']);
  assert.equal(links.length, 1);
  assert.equal(links[0].dataset.a11yRuntimeStyle, 'true');
});

test('entry remains composition-only and public contracts stay present', () => {
  const entry = fs.readFileSync(path.join(root, 'src/js/entry.mjs'), 'utf8');
  const widget = fs.readFileSync(path.join(root, 'assets/widget.js'), 'utf8');

  assert.match(entry, /window\.A11yWidgetRuntime\s*=\s*Object\.freeze/);
  assert.match(entry, /context,/);
  assert.match(entry, /window\.A11yWidget\s*=\s*publicRuntime\.api/);
  assert.doesNotMatch(entry, /legacyUrl|loadClassicScript|ensureWidgetRuntime/);
  assert.doesNotMatch(entry, /function connectionAllowsPreload/);
  assert.match(entry, /await loadRuntimeStyles\(document, groupStyles\(name\)\)/);
  assert.match(widget, /new CustomEvent\('a11y:toggle'/);
  assert.match(widget, /a11y-widget-prefs:v1/);
  assert.match(widget, /runtimeContext\.applyStoredState/);
  assert.match(widget, /runtimeContext && runtimeContext\.storage/);
});

function createContextHarness(initial = {}) {
  const values = new Map(Object.entries(initial));
  const preferences = {
    get: (key) => values.get(key) ?? null,
    set: (key, value) => values.set(key, String(value)),
    remove: (key) => values.delete(key),
  };
  const events = [];
  class FakeCustomEvent {
    constructor(type, options) {
      this.type = type;
      this.detail = options.detail;
    }
  }
  const window = {
    CustomEvent: FakeCustomEvent,
    dispatchEvent: (event) => events.push(event),
  };
  const document = { documentElement: { dataset: {} } };
  const options = {
    window,
    document,
    preferences,
    contentScope: { root: () => null },
    i18n: { t: (key, fallback) => fallback ?? key },
    refs: {},
  };
  return { document, events, options, preferences, values, window };
}

test('runtime context owns feature state, v1 persistence and a11y:toggle dispatch', () => {
  const harness = createContextHarness({
    'a11y-widget-prefs:v1': JSON.stringify({ contrast: true }),
  });
  const context = createRuntimeContext(harness.options);
  const calls = [];
  const unsubscribe = context.registerFeature('contrast', (on, key) => calls.push([on, key]));

  assert.equal(context.state.contrast, true);
  context.set('contrast', false);

  assert.equal(context.get('contrast'), false);
  assert.equal(context.state.contrast, undefined);
  assert.deepEqual(calls, [[false, 'contrast']]);
  assert.equal(harness.events[0].type, 'a11y:toggle');
  assert.deepEqual(harness.events[0].detail, { key: 'contrast', on: false, source: 'user' });
  assert.equal(harness.values.get('a11y-widget-prefs:v1'), '{}');

  unsubscribe();
  context.set('contrast', true);
  assert.equal(calls.length, 1);
});

test('runtime storage survives blocked localStorage and preserves extension keys in memory', () => {
  const blockedWindow = {};
  Object.defineProperty(blockedWindow, 'localStorage', {
    get() {
      throw new Error('Blocked');
    },
  });
  const preferences = {
    get() { throw new RangeError('Unknown key'); },
    set() { throw new RangeError('Unknown key'); },
    remove() { throw new RangeError('Unknown key'); },
  };
  const storage = createRuntimeStorageAdapter({
    preferences,
    nativeStorage: getSafeLocalStorage(blockedWindow),
  });

  storage.setItem('extension:v1', 'enabled');
  assert.equal(storage.getItem('extension:v1'), 'enabled');
  storage.removeItem('extension:v1');
  assert.equal(storage.getItem('extension:v1'), null);
});

test('stored v1 state is read before handlers register and applied afterwards', () => {
  const harness = createContextHarness({
    'a11y-widget-prefs:v1': JSON.stringify({
      'ancien-mode': true,
      'lecture-focus': true,
    }),
  });
  const context = createRuntimeContext(harness.options);
  const applied = [];
  context.registerFeature('ancien-mode', (on) => applied.push(['handler', on]));

  context.applyStoredState((key, on) => {
    applied.push(['apply', key, on]);
    context.commit(key, on);
  });

  assert.deepEqual(applied, [
    ['apply', 'ancien-mode', true],
    ['handler', true],
    ['apply', 'lecture-focus', true],
  ]);
});

test('runtime context reload, reset and cleanup are idempotent', () => {
  const harness = createContextHarness();
  const context = createRuntimeContext(harness.options);
  let calls = 0;
  context.registerFeature('mode-nuit', () => { calls += 1; });
  context.set('mode-nuit', true);
  harness.values.set('a11y-widget-prefs:v1', JSON.stringify({ lecture: true }));

  assert.deepEqual(context.reloadPreferences(), { lecture: true });
  context.reset();
  context.reset();
  assert.deepEqual(context.state, {});
  assert.equal(harness.values.has('a11y-widget-prefs:v1'), false);

  context.cleanup();
  context.cleanup();
  context.commit('mode-nuit', false);
  assert.equal(calls, 1);
});

test('runtime context deduplicates double initialization and group listeners', async () => {
  const harness = createContextHarness();
  const firstContext = getOrCreateRuntimeContext(harness.options);
  const secondContext = getOrCreateRuntimeContext(harness.options);
  let initializations = 0;
  let calls = 0;
  const initializer = (scope) => {
    initializations += 1;
    scope.registerFeature('lecture', () => { calls += 1; });
    return { ready: true };
  };

  assert.equal(firstContext, secondContext);
  const first = firstContext.initializeGroup('reading', initializer);
  const second = firstContext.initializeGroup('reading', initializer);
  assert.equal(first, second);
  assert.deepEqual(await first, { ready: true });
  assert.equal(initializations, 1);

  firstContext.commit('lecture', true);
  assert.equal(calls, 1);
  firstContext.cleanupGroup('reading');
  firstContext.commit('lecture', false);
  assert.equal(calls, 1);
});

test('feature search maps every visible feature to a stable lightweight group', () => {
  const sections = [
    ['vision', 'vision-contraste'],
    ['lecture', 'cognitif-dyslexie'],
    ['mouvement', 'epilepsie-protection'],
    ['audio', 'audition-text-to-speech'],
    ['lecture', 'lecture-braille'],
    ['lecture', 'page-structure'],
  ].map(([id, slug]) => ({ id, title: id, features: [{ slug, label: slug }] }));
  const model = createFeatureSearchModel(sections);

  assert.deepEqual(model.all().map(({ group }) => group), [
    'vision',
    'reading',
    'movement-engine',
    'audio',
    'braille',
    'structure-glossary',
  ]);
  assert.equal(model.all().every((result) => result.action.type === 'activate-feature'), true);
  assert.equal(model.getRawFeature('vision-contraste')?.slug, 'vision-contraste');
  assert.equal(model.search('éCOUTER')[0].group, 'audio');
  assert.equal(model.search('mal aux yeux')[0].group, 'vision');
});

test('feature search tolerates useful typos without adding unrelated noise', () => {
  const model = createFeatureSearchModel([{
    id: 'features',
    title: 'Fonctionnalités',
    features: [
      { slug: 'daltonisme', label: 'Daltonisme' },
      { slug: 'luminosite', label: 'Luminosité réduite' },
      { slug: 'dyslexie', label: 'Dyslexie' },
      { slug: 'contraste', label: 'Contraste élevé' },
    ],
  }]);

  assert.equal(model.search('daltonime')[0]?.key, 'daltonisme');
  assert.equal(model.search('luminosit')[0]?.key, 'luminosite');
  assert.equal(model.search('dislexie')[0]?.key, 'dyslexie');
  assert.equal(model.search('LUMINOSITÉ')[0]?.key, 'luminosite');
  assert.deepEqual(model.search('astronaute quantique'), []);
});

test('feature search ranks exact labels before fuzzy matches and keeps ties stable', () => {
  const model = createFeatureSearchModel([{
    id: 'reading',
    title: 'Lecture',
    features: [
      { slug: 'dyslexie-exacte', label: 'Dyslexie' },
      { slug: 'dyslexie-guide-a', label: 'Guide dyslexique A' },
      { slug: 'dyslexie-guide-b', label: 'Guide dyslexique B' },
    ],
  }]);

  assert.deepEqual(model.search('dyslexie').map(({ key }) => key), [
    'dyslexie-exacte',
    'dyslexie-guide-a',
    'dyslexie-guide-b',
  ]);
});

test('feature search indexes a parent before its child options', () => {
  const model = createFeatureSearchModel([{
    id: 'vision',
    title: 'Vision',
    features: [{
      slug: 'daltonisme',
      label: 'Daltonisme',
      children: [
        { slug: 'deuteranopie', label: 'Deutéranopie' },
        { slug: 'protanopie', label: 'Protanopie' },
      ],
    }],
  }]);

  assert.equal(model.search('daltonime')[0]?.label, 'Daltonisme');
  assert.deepEqual(model.all().map(({ label }) => label), [
    'Daltonisme',
    'Deutéranopie',
    'Protanopie',
  ]);
});

test('feature catalogue marks contracted braille as French', () => {
  const model = createFeatureSearchModel([{ id: 'braille', features: [
    { slug: 'braille-contracte', label: 'Contracted' },
    { slug: 'braille-decontracte', label: 'Uncontracted' },
  ] }]);
  assert.equal(model.get('braille-contracte').language, 'fr');
  assert.equal(model.get('braille-decontracte').language, '');
});

test('activateResult imports and initializes its group once', async () => {
  const harness = createContextHarness();
  const modules = new ModuleRegistry();
  let imports = 0;
  let initializations = 0;
  let activations = 0;
  modules.register('audio', async () => {
    imports += 1;
    return {
      initialize: () => {
        initializations += 1;
        return { activateResult: () => { activations += 1; } };
      },
    };
  });
  const context = createRuntimeContext({ ...harness.options, modules });
  const result = { key: 'tts', group: 'audio' };

  await Promise.all([context.activateResult(result), context.activateResult(result)]);
  assert.equal(imports, 1);
  assert.equal(initializations, 1);
  assert.equal(activations, 2);
});

test('activateResult initializes its group before delegating section activation', async () => {
  const harness = createContextHarness();
  const order = [];
  const context = createRuntimeContext(harness.options);
  context.registerGroupInitializer('reading', () => {
    order.push('group');
    return {
      activateResult: () => {
        order.push('result');
      },
    };
  });
  const unregister = context.registerSectionActivator(sectionId => {
    order.push(`section:${sectionId}`);
  });

  await context.activateResult({ key: 'guide', group: 'reading', sectionId: 'lecture' });
  assert.deepEqual(order, ['group', 'result', 'section:lecture']);
  assert.throws(
    () => context.registerSectionActivator(() => {}),
    /already registered/,
  );

  unregister();
  await assert.rejects(
    context.activateSection('lecture'),
    /No section activator/,
  );
  context.registerSectionActivator(() => {});
  context.cleanup();
  await assert.rejects(
    context.activateSection('lecture'),
    /No section activator/,
  );
});

test('group feature factories are scoped and removed during cleanup', () => {
  const harness = createContextHarness();
  const context = createRuntimeContext(harness.options);
  const scope = context.createGroupScope('structure-glossary');
  const feature = { slug: 'page-structure' };
  scope.registerFeatureFactory('page-structure', (value) => ({ value }));
  assert.deepEqual(context.createFeature('page-structure', feature), { value: feature });
  context.cleanupGroup('structure-glossary');
  assert.equal(context.createFeature('page-structure', feature), null);
});

test('modal isolation preserves both the widget and its containing theme ancestor', async () => {
  const shellSource = fs.readFileSync(new URL('../src/js/runtime/shell.mjs', import.meta.url), 'utf8');
  assert.match(shellSource, /element\.contains\?\.\(root\)/);
  assert.match(shellSource, /root\?\.contains\(element\)/);
});

test('search shell exposes the CSS state that makes fuzzy results visible', () => {
  const shellSource = fs.readFileSync(new URL('../src/js/runtime/shell.mjs', import.meta.url), 'utf8');
  assert.match(shellSource, /classList\.toggle\('is-searching', searching\)/);
  assert.match(shellSource, /searchResults\.hidden = !searching/);
  assert.match(shellSource, /accordion\.hidden = searching/);
});
