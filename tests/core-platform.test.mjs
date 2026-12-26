import test from 'node:test';
import assert from 'node:assert/strict';

import { PreferenceStore } from '../src/js/core/preference-store.mjs';
import { ContentScope } from '../src/js/core/content-scope.mjs';
import { ModuleRegistry } from '../src/js/core/module-registry.mjs';
import { selectRuntimePreloadGroups } from '../src/js/runtime/preload-policy.mjs';
import { createI18n } from '../src/js/core/i18n.mjs';

class FakeStorage {
  constructor(initial = {}) {
    this.values = new Map(Object.entries(initial));
    this.throwOnGet = false;
    this.throwOnSet = false;
  }

  getItem(key) {
    if (this.throwOnGet) {
      throw new Error('Storage unavailable');
    }

    return this.values.get(key) ?? null;
  }

  setItem(key, value) {
    if (this.throwOnSet) {
      throw new Error('Storage unavailable');
    }

    this.values.set(key, String(value));
  }

  removeItem(key) {
    this.values.delete(key);
  }
}

test('PreferenceStore preserves caller-provided v1 keys and clears only those keys', () => {
  const preferenceKey = 'a11y-widget-prefs:v1';
  const positionKey = 'a11y-widget-panel-side:v1';
  const storage = new FakeStorage({ unrelated: 'keep-me' });
  const store = new PreferenceStore({
    keys: [preferenceKey, positionKey],
    storage,
  });

  store.set(preferenceKey, '{"contrast":true}');
  store.set(positionKey, 'left');

  assert.equal(storage.values.get(preferenceKey), '{"contrast":true}');
  assert.equal(storage.values.get(positionKey), 'left');
  assert.equal(store.get(positionKey), 'left');
  assert.throws(() => store.set('a11y-widget-prefs:v2', 'no'), RangeError);

  store.clear();

  assert.equal(storage.values.has(preferenceKey), false);
  assert.equal(storage.values.has(positionKey), false);
  assert.equal(storage.values.get('unrelated'), 'keep-me');
});

test('PreferenceStore falls back to its memory mirror when storage is missing or throws', () => {
  const key = 'a11y-widget-prefs:v1';
  const memoryOnly = new PreferenceStore([key], null);

  memoryOnly.set(key, 'memory');
  assert.equal(memoryOnly.get(key), 'memory');
  memoryOnly.remove(key);
  assert.equal(memoryOnly.get(key), null);

  const storage = new FakeStorage();
  const failover = new PreferenceStore([key], storage);
  failover.set(key, 'mirrored');
  storage.throwOnGet = true;

  assert.equal(failover.get(key), 'mirrored');

  const failingWrites = new FakeStorage();
  failingWrites.throwOnSet = true;
  const writeFailover = new PreferenceStore([key], failingWrites);
  writeFailover.set(key, 'still-available');

  assert.equal(writeFailover.get(key), 'still-available');
});

function fakeElement({ closest = {}, matches = [], directMatches = [] } = {}) {
  return {
    closest(selector) {
      return closest[selector] ?? null;
    },
    matches(selector) {
      return directMatches.includes(selector);
    },
    querySelectorAll(selector) {
      return selector === '.candidate' ? matches : [];
    },
  };
}

test('ContentScope defaults to body and excludes widget and exempt descendants', () => {
  const widgetRoot = {};
  const exemptRoot = {};
  const regular = fakeElement();
  const inWidget = fakeElement({ closest: { '#a11y-widget-root': widgetRoot } });
  const exempt = fakeElement({ closest: { '[data-a11y-exempt]': exemptRoot } });
  const body = fakeElement({ matches: [regular, inWidget, exempt] });
  const document = {
    querySelector(selector) {
      return selector === 'body' ? body : null;
    },
  };
  const scope = new ContentScope({ document });

  assert.equal(scope.root(), body);
  assert.deepEqual(scope.queryAll('.candidate'), [regular]);
});

test('ContentScope accepts a configurable root selector and tolerates no document', () => {
  const article = fakeElement();
  const document = {
    querySelector(selector) {
      return selector === 'main article' ? article : null;
    },
    querySelectorAll(selector) {
      return selector === 'main article' ? [article] : [];
    },
  };

  assert.equal(new ContentScope({ document, selector: 'main article' }).root(), article);
  assert.equal(new ContentScope({ document: null }).root(), null);
  assert.deepEqual(new ContentScope({ document: null }).queryAll('p'), []);
});

test('ContentScope preserves first-match fallback unless strict mode is explicit', () => {
  const body = fakeElement();
  const queries = [];
  const document = {
    querySelector(selector) {
      queries.push(selector);
      if (selector === '[') {
        throw new SyntaxError('Invalid selector');
      }
      return selector === 'body' ? body : null;
    },
    querySelectorAll(selector) {
      queries.push(selector);
      if (selector === '[') throw new SyntaxError('Invalid selector');
      if (selector === '.many') return [fakeElement(), fakeElement()];
      return [];
    },
  };

  const invalidSyntax = new ContentScope({ document, selector: '[' });
  assert.equal(invalidSyntax.root(), body);

  queries.length = 0;
  const unmatched = new ContentScope({ document, selector: 'main.missing' });
  assert.equal(unmatched.root(), body);
  assert.equal(new ContentScope({ document, selector: '.many' }).root(), body);
  assert.equal(new ContentScope({ document, selector: '.many', strict: true }).root(), null);
  assert.equal(new ContentScope({ document, selector: 'main.missing', strict: true }).root(), null);

  assert.equal(new ContentScope({ document, selector: '' }).root(), body);
  assert.equal(new ContentScope({ document, selector: null }).root(), body);
});

test('ContentScope exposes uniform exemption checks for direct nodes and descendants', () => {
  const widgetRoot = {};
  const exemptRoot = {};
  const scope = new ContentScope({ document: null });
  const widgetDescendant = fakeElement({ closest: { '#a11y-widget-root': widgetRoot } });
  const exemptDescendant = fakeElement({ closest: { '[data-a11y-exempt]': exemptRoot } });
  const directWidget = {
    matches(selector) {
      return selector === '#a11y-widget-root';
    },
  };
  const directExempt = {
    matches(selector) {
      return selector === '[data-a11y-exempt]';
    },
  };

  assert.equal(scope.isExempt(widgetDescendant), true);
  assert.equal(scope.isExempt(exemptDescendant), true);
  assert.equal(scope.isExempt(directWidget), true);
  assert.equal(scope.isExempt(directExempt), true);
  assert.equal(scope.isExempt(fakeElement()), false);
  assert.equal(scope.isExempt(null), false);
});

test('ContentScope never exposes an exempt configured root', () => {
  const exemptRoot = fakeElement({
    closest: { '[data-a11y-exempt]': {} },
    matches: [fakeElement()],
  });
  const body = fakeElement();
  const document = {
    querySelector(selector) {
      if (selector === '.private-scope') {
        return exemptRoot;
      }
      return selector === 'body' ? body : null;
    },
    querySelectorAll(selector) {
      return selector === '.private-scope' ? [exemptRoot] : [];
    },
  };
  const scope = new ContentScope({ document, selector: '.private-scope' });

  assert.equal(scope.root(), null);
  assert.deepEqual(scope.queryAll('.candidate'), []);
});

test('ModuleRegistry deduplicates load promises and preloads registered modules', async () => {
  const registry = new ModuleRegistry();
  let alphaImports = 0;
  let betaImports = 0;

  registry
    .register('alpha', async () => {
      alphaImports += 1;
      return { name: 'alpha' };
    })
    .register('beta', async () => {
      betaImports += 1;
      return { name: 'beta' };
    });

  const first = registry.load('alpha');
  const second = registry.load('alpha');

  assert.equal(first, second);
  assert.deepEqual(await first, { name: 'alpha' });
  assert.deepEqual(await registry.preload(), [
    { name: 'alpha' },
    { name: 'beta' },
  ]);
  assert.equal(alphaImports, 1);
  assert.equal(betaImports, 1);
  await assert.rejects(registry.load('missing'), /Unknown module/);
});

test('forced colors excludes the speculative vision group without blocking explicit loads', () => {
  const groups = ['audio', 'vision', 'movement-engine', 'reading'];
  assert.deepEqual(selectRuntimePreloadGroups(groups, { forcedColors: true }), [
    'audio',
    'movement-engine',
    'reading',
  ]);
  assert.deepEqual(selectRuntimePreloadGroups(groups, { forcedColors: false }), groups);
});

test('ModuleRegistry permits a retry after a rejected importer', async () => {
  const registry = new ModuleRegistry();
  let attempts = 0;

  registry.register('retryable', async () => {
    attempts += 1;
    if (attempts === 1) {
      throw new Error('Temporary failure');
    }
    return 'loaded';
  });

  await assert.rejects(registry.load('retryable'), /Temporary failure/);
  assert.equal(await registry.load('retryable'), 'loaded');
  assert.equal(attempts, 2);
});

test('i18n prefers the server catalogue, then the fallback catalogue and explicit fallback', () => {
  const i18n = createI18n(
    { open: 'Ouvrir', empty: '' },
    { open: 'Open', close: 'Close' },
  );
  const { t } = i18n;

  assert.equal(t('open'), 'Ouvrir');
  assert.equal(t('close'), 'Close');
  assert.equal(t('empty'), '');
  assert.equal(t('missing', 'Valeur de secours'), 'Valeur de secours');
  assert.equal(t('key-only'), 'key-only');
  assert.equal(i18n.has('close'), true);
  assert.equal(i18n.has('unknown'), false);
});
