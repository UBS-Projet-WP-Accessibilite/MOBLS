import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import vm from 'node:vm';

const source = await readFile(new URL('../assets/scope-assistant.js', import.meta.url), 'utf8');

function loadInternals() {
  const window = { a11yScopeAssistant: { origin: 'https://example.test', protocol: 'a11y-widget-scope-assistant', version: 1 }, CSS: { escape: value => String(value) } };
  const document = { documentElement: {}, body: {} };
  window.window = window;
  const context = vm.createContext({ window, document, Set, Array, String, Number, Object, RegExp });
  vm.runInContext(source, context);
  return window.A11yScopeAssistantInternals;
}

function element({ tag = 'main', id = '', role = '', text = 'Contenu principal' } = {}) {
  const attributes = [];
  if (role) attributes.push({ name: 'role', value: role });
  return {
    tagName: tag.toUpperCase(), id, textContent: text, classList: [], attributes,
    parentElement: null,
    getAttribute(name) { return name === 'role' ? role || null : null; },
    hasAttribute(name) { return name === 'role' && Boolean(role); },
    querySelector() { return null; },
    closest() { return this; },
  };
}

test('selector generator prefers a unique stable id then a landmark', () => {
  const api = loadInternals();
  const byId = element({ id: 'primary-content' });
  const doc = { documentElement: {}, body: {}, querySelectorAll: selector => selector === '#primary-content' ? [byId] : [] };
  assert.equal(api.selectorFor(byId, doc), '#primary-content');

  const landmark = element({ tag: 'nav', role: 'navigation', text: 'Navigation principale' });
  const roleDoc = { documentElement: {}, body: {}, querySelectorAll: selector => selector === 'nav[role="navigation"]' ? [landmark] : [] };
  assert.equal(api.selectorFor(landmark, roleDoc), 'nav[role="navigation"]');
});

test('candidate exposes selector, name, breadcrumb, matches and boundary', () => {
  const api = loadInternals();
  const target = element({ id: 'article-content', text: 'Article lisible' });
  const doc = { documentElement: {}, body: {}, querySelectorAll: selector => selector === '#article-content' ? [target] : [] };
  const candidate = api.candidateFor(target, doc);
  assert.deepEqual(Object.keys(candidate), ['selector', 'breadcrumb', 'name', 'matchCount', 'effectiveBoundary']);
  assert.equal(candidate.selector, '#article-content');
  assert.equal(candidate.matchCount, 1);
  assert.equal(candidate.effectiveBoundary, '#article-content');
});

test('unstable tokens and forged postMessage sources or origins are rejected', () => {
  const api = loadInternals();
  assert.equal(api.stableToken('content-a8f91c22'), false);
  assert.equal(api.stableToken('is-active'), false);
  assert.equal(api.stableToken('main-content'), true);

  const frame = {};
  const valid = { origin: 'https://example.test', source: frame, data: { protocol: 'a11y-widget-scope-assistant', version: 1 } };
  assert.equal(api.validMessage(valid, frame), true);
  assert.equal(api.validMessage({ ...valid, source: {} }, frame), false);
  assert.equal(api.validMessage({ ...valid, origin: 'https://evil.test' }, frame), false);
});

test('assistant staging source emits singular context id and never object_id', () => {
  assert.match(source, /\{ type: 'singular', id: Number\(selected\.dataset\.id/);
  assert.doesNotMatch(source, /object_id|objectId|data-object-id/);
});

test('preview source excludes the widget and WordPress admin bar from selection', () => {
  assert.match(source, /closest\('#a11y-widget-root,#wpadminbar'\)/);
  assert.match(source, /model\.scopes = model\.scopes\.filter/);
});

test('page picker filters and bounds local result pages', () => {
  const api = loadInternals();
  const items = Array.from({ length: 23 }, (_value, index) => ({ label: `Article ${index + 1}` }));
  const lastPage = api.paginateItems(items, '', 99, 10);

  assert.equal(lastPage.page, 2);
  assert.equal(lastPage.pages, 3);
  assert.equal(lastPage.items.length, 3);
  assert.equal(api.paginateItems(items, 'article 2', 0, 10).total, 5);
});

test('admin staging keeps one reversible snapshot for add, remove and reset', () => {
  assert.match(source, /function remember\(\)/);
  assert.match(source, /data-scope-undo/);
  assert.match(source, /undoModel = JSON\.parse\(JSON\.stringify\(model\)\)/);
  assert.match(source, /Last change undone\./);
});
