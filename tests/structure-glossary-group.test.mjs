import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { initialize, normalizeGlossaryEntries } from '../src/js/groups/structure-glossary.mjs';

class FakeElement {
  constructor(tagName, ownerDocument) {
    this.tagName = String(tagName).toUpperCase();
    this.ownerDocument = ownerDocument;
    this.attributes = new Map();
    this.children = [];
    this.listeners = new Map();
    this.className = '';
    this.dataset = {};
    this.hidden = false;
    this.value = '';
    this._textContent = '';
  }

  get textContent() {
    return this._textContent + this.children.map((child) => child.textContent).join('');
  }

  set textContent(value) {
    this._textContent = String(value ?? '');
    this.children = [];
  }

  appendChild(child) {
    this.children.push(child);
    return child;
  }

  replaceChildren(...children) {
    this._textContent = '';
    this.children = [...children];
  }

  setAttribute(name, value) {
    this.attributes.set(name, String(value));
  }

  getAttribute(name) {
    return this.attributes.get(name) ?? null;
  }

  addEventListener(name, handler) {
    if (!this.listeners.has(name)) this.listeners.set(name, new Set());
    this.listeners.get(name).add(handler);
  }

  removeEventListener(name, handler) {
    this.listeners.get(name)?.delete(handler);
  }

  dispatch(name) {
    this.listeners.get(name)?.forEach((handler) => handler({ target: this }));
  }

  closest() {
    return null;
  }

  getBoundingClientRect() {
    return { width: 1, height: 1 };
  }

  focus() {
    this.focused = true;
  }
}

class FakeDocument {
  createElement(tagName) {
    return new FakeElement(tagName, this);
  }

  getElementById() {
    return null;
  }

  querySelector() {
    return null;
  }
}

function descendants(root) {
  return [root, ...root.children.flatMap(descendants)];
}

function findByClass(root, className) {
  return descendants(root).filter((node) => node.className.split(/\s+/).includes(className));
}

function makeScope({ translations = {}, queryAll = () => [], isExempt = () => false } = {}) {
  const document = new FakeDocument();
  const factories = new Map();
  const cleanups = [];
  const scope = {
    document,
    window: { setTimeout: (callback) => callback(), getSelection: () => '' },
    toolkit: {
      getRawFeature: () => null,
      getAccessibleName: () => '',
      focusTarget() {},
      isExempt,
      queryAll,
      uniqueId: (prefix) => `${prefix}-1`,
    },
    refs: {},
    searchModel: { all: () => [] },
    i18n: { t: (key, fallback = '') => translations[key] ?? fallback },
    onCleanup: (callback) => cleanups.push(callback),
    runShellCallback() {},
    registerFeatureFactory(template, factory) {
      factories.set(template, factory);
      return () => factories.delete(template);
    },
  };
  return { scope, factories, cleanups };
}

test('structure/glossary group registers only its two lazy feature factories and cleans them up', () => {
  const { scope, factories, cleanups } = makeScope();
  const service = initialize(scope);

  assert.deepEqual([...factories.keys()], ['page-structure', 'dictionary-glossary']);
  assert.deepEqual(service.activateResult({ key: 'page-structure' }), { key: 'page-structure', skipSectionActivation: true });
  cleanups.forEach((cleanup) => cleanup());
  assert.equal(factories.size, 0);
});

test('normalizes translated server glossary entries without exposing metadata or aliases', () => {
  assert.deepEqual(normalizeGlossaryEntries([
    { term: ' Tastatur ', definition: ' Navigation ohne Zeigegerät. ', aliases: ['keyboard-token', '', 42], internal_key: 'secret' },
    { term: 'tastatur', definition: 'duplicate', aliases: [] },
    { label: 'technical-label', value: 'technical-value' },
  ]), [{ term: 'Tastatur', definition: 'Navigation ohne Zeigegerät.', aliases: ['keyboard-token'] }]);
});

test('renders the translated server dataset and uses aliases only for matching', () => {
  const { scope, factories } = makeScope();
  initialize(scope);
  const article = factories.get('dictionary-glossary')({
    label: 'Wörterbuch',
    settings: {
      glossary_entries: [
        { term: 'Tastatur', definition: 'Navigation ohne Zeigegerät.', aliases: ['keyboard-token'], internal_key: 'server-row-7' },
        { term: 'Kontrast', definition: 'Unterschied zwischen Vorder- und Hintergrund.', aliases: [] },
      ],
      empty_label: 'Keine passenden Einträge.',
    },
  });

  assert.match(article.textContent, /Tastatur/);
  assert.match(article.textContent, /Navigation ohne Zeigegerät/);
  assert.doesNotMatch(article.textContent, /keyboard-token|server-row-7|internal_key/);

  const input = descendants(article).find((node) => node.tagName === 'INPUT');
  input.value = 'keyboard-token';
  input.dispatch('input');
  assert.match(article.textContent, /Tastatur/);
  assert.doesNotMatch(article.textContent, /Kontrast|keyboard-token/);
});

test('uses a translated empty state when the server dataset is absent', () => {
  const { scope, factories } = makeScope({ translations: { glossary_empty: 'No localized entries.' } });
  initialize(scope);
  const article = factories.get('dictionary-glossary')({ label: 'Glossary', settings: {} });
  const emptyRows = findByClass(article, 'a11y-glossary-empty');

  assert.equal(emptyRows.length, 2);
  assert.deepEqual(emptyRows.map((row) => row.textContent), ['No localized entries.', 'No localized entries.']);
  assert.doesNotMatch(article.textContent, /glossary_empty/);
});

test('page terms stay inside ContentScope and honor exemptions', () => {
  const document = new FakeDocument();
  const allowed = document.createElement('abbr');
  allowed.textContent = 'API';
  allowed.setAttribute('title', 'Application programming interface');
  const exempt = document.createElement('abbr');
  exempt.textContent = 'CMS';
  exempt.setAttribute('title', 'Hidden administration term');
  const { scope, factories } = makeScope({
    queryAll: (selector) => selector === 'abbr[title], dfn[title]' ? [allowed, exempt] : [],
    isExempt: (element) => element === exempt,
  });
  initialize(scope);
  const article = factories.get('dictionary-glossary')({ label: 'Glossary', settings: { empty_label: 'None' } });

  assert.match(article.textContent, /Application programming interface/);
  assert.doesNotMatch(article.textContent, /Hidden administration term|CMS/);
});

test('structure/glossary source has no embedded glossary or visible French fallbacks', async () => {
  const source = await readFile(new URL('../src/js/groups/structure-glossary.mjs', import.meta.url), 'utf8');
  ['BUILTIN_TERMS', 'RGAA', 'WCAG', 'Référentiel', 'Structure de page', 'Aucun terme', 'Sélectionnez un mot'].forEach((symbol) => {
    assert.equal(source.includes(symbol), false, `${symbol} must be supplied by translated server data.`);
  });
  ['speechSynthesis', 'BRAILLE_SETTINGS_KEY', 'COLORBLIND_FILTER_PRESETS', 'DYSLEXIA_SETTINGS_KEY'].forEach((symbol) => {
    assert.equal(source.includes(symbol), false, `${symbol} must stay outside the structure/glossary group.`);
  });
});

test('structure view returns to options through the persistent header toggle', async () => {
  const source = await readFile(new URL('../src/js/groups/structure-glossary.mjs', import.meta.url), 'utf8');
  assert.match(source, /getElementById\('a11y-options-toggle'\)/);
  assert.match(source, /listen\(optionsToggle, 'click', \(\) => closeStructure\(\{ restoreFocus: false \}\)\)/);
  assert.match(source, /optionsToggle\?\.setAttribute\('aria-pressed', 'true'\)/);
  assert.match(source, /toggle\?\.setAttribute\('aria-pressed', 'false'\)/);
});
