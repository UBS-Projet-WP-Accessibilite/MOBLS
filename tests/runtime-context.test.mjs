import assert from 'node:assert/strict';
import test from 'node:test';
import { createRuntimeContext } from '../src/js/runtime/runtime-context.mjs';

function fixture(options = {}) {
  const memory = new Map();
  const preferences = {
    get: key => memory.get(key) ?? null,
    set: (key, value) => memory.set(key, String(value)),
    remove: key => memory.delete(key),
  };
  const document = {
    documentElement: { dataset: {} },
    getElementById: () => null,
    querySelectorAll: () => [],
    createElement: () => ({}),
  };
  const window = {
    CustomEvent: class CustomEvent { constructor(type, options) { this.type = type; this.detail = options.detail; } },
    dispatchEvent() {},
  };
  const context = createRuntimeContext({
    window,
    document,
    preferences,
    storage: preferences,
    contentScope: { root: () => null, queryAll: () => [] },
    i18n: { t: value => value },
    modules: null,
    searchModel: { all: () => [], get: () => null },
    resetStorageKeys: options.resetStorageKeys ?? [],
  });
  return { context, memory, preferences };
}

test('a late group initializer cannot survive cleanup or delete its replacement', async () => {
  const { context } = fixture();
  let release;
  let oldNotifications = 0;
  let oldCleanup = 0;
  let replacementCleanup = 0;
  const gate = new Promise(resolve => { release = resolve; });
  const late = context.initializeGroup('reading', async (scope) => {
    await gate;
    scope.set('late-key', true);
    scope.registerFeature('late-key', () => { oldNotifications += 1; });
    scope.onCleanup(() => { oldCleanup += 1; });
    return { id: 'late' };
  });

  await Promise.resolve();
  context.cleanupGroup('reading');
  const replacement = context.initializeGroup('reading', async (scope) => {
    scope.onCleanup(() => { replacementCleanup += 1; });
    return { id: 'replacement' };
  });
  release();

  await assert.rejects(late, /Stale group initialization/);
  assert.equal((await replacement).id, 'replacement');
  assert.equal(context.get('late-key'), false);
  context.set('late-key', true);
  assert.equal(oldNotifications, 0);
  assert.equal(oldCleanup, 1);
  context.cleanupGroup('reading');
  assert.equal(replacementCleanup, 1);
});

test('active reset clears feature state but preserves group and placement preferences', () => {
  const resetStorageKeys = [
    'a11y-widget-prefs:v1',
    'a11y-widget-colorblind-settings:v1',
  ];
  const { context, memory } = fixture({ resetStorageKeys });
  memory.set('a11y-widget-prefs:v1', '{"contrast":true}');
  memory.set('a11y-widget-colorblind-settings:v1', '{"strength":0.8}');
  memory.set('a11y-widget-panel-side:v1', 'left');
  context.set('contrast', true);

  context.reset({ clearPreferences: false });

  assert.equal(memory.has('a11y-widget-prefs:v1'), false);
  assert.equal(memory.get('a11y-widget-colorblind-settings:v1'), '{"strength":0.8}');
  assert.equal(memory.get('a11y-widget-panel-side:v1'), 'left');
});

test('full reset clears allowlisted preferences and preserves placement keys', () => {
  const resetStorageKeys = [
    'a11y-widget-prefs:v1',
    'a11y-widget-colorblind-settings:v1',
    'a11y-widget-favorites:v1',
  ];
  const { context, memory } = fixture({ resetStorageKeys });
  resetStorageKeys.forEach((key) => memory.set(key, 'stored'));
  memory.set('a11y-widget-launcher-pos:v1', '{"x":12,"y":24}');
  memory.set('a11y-widget-panel-side:v1', 'left');
  memory.set('a11y-widget-info-dialog-pos:v1', '{"x":30,"y":40}');

  context.reset({ clearPreferences: true });

  resetStorageKeys.forEach((key) => assert.equal(memory.has(key), false));
  assert.equal(memory.get('a11y-widget-launcher-pos:v1'), '{"x":12,"y":24}');
  assert.equal(memory.get('a11y-widget-panel-side:v1'), 'left');
  assert.equal(memory.get('a11y-widget-info-dialog-pos:v1'), '{"x":30,"y":40}');
});
