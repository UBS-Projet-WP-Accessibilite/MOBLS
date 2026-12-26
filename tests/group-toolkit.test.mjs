import assert from 'node:assert/strict';
import test from 'node:test';
import { createGroupToolkit } from '../src/js/runtime/group-toolkit.mjs';

function element(tagName = 'div') {
  const attributes = new Map();
  const listeners = new Map();
  return {
    tagName: tagName.toUpperCase(),
    id: '',
    className: '',
    textContent: '',
    htmlFor: '',
    focused: false,
    setAttribute(name, value) { attributes.set(name, String(value)); },
    getAttribute(name) { return attributes.has(name) ? attributes.get(name) : null; },
    hasAttribute(name) { return attributes.has(name); },
    removeAttribute(name) { attributes.delete(name); },
    addEventListener(name, handler) { listeners.set(name, handler); },
    removeEventListener(name, handler) { if (listeners.get(name) === handler) listeners.delete(name); },
    focus() { this.focused = true; },
    scrollIntoView() {},
    blur() { listeners.get('blur')?.(); },
    closest() { return null; },
  };
}

function harness() {
  const elements = new Map();
  const labels = [];
  const document = {
    createElement: (tagName) => element(tagName),
    getElementById: (id) => elements.get(id) ?? null,
    querySelectorAll: (selector) => selector === 'label' ? labels : [],
  };
  const regular = element();
  const exempt = element();
  const contentScope = {
    root: () => regular,
    queryAll: () => [regular, exempt].filter((item) => item !== exempt),
    isExempt: (item) => item === exempt,
  };
  return { document, contentScope, elements, labels, regular, exempt };
}

test('toolkit delegates bounded content access and exposes raw feature settings', () => {
  const scope = harness();
  const feature = { slug: 'guide', settings: { size: 3 } };
  const toolkit = createGroupToolkit({
    ...scope,
    featureCatalog: { getRawFeature: (key) => key === 'guide' ? feature : null },
  });
  assert.equal(toolkit.root(), scope.regular);
  assert.deepEqual(toolkit.queryAll('p'), [scope.regular]);
  assert.equal(toolkit.queryOne('p'), scope.regular);
  assert.equal(toolkit.isExempt(scope.exempt), true);
  assert.equal(toolkit.getRawFeature('guide'), feature);
  assert.equal(toolkit.getFeatureSetting('guide', 'size'), 3);
  assert.equal(toolkit.getFeatureSetting('missing', 'size', 1), 1);
});

test('accessible names follow labelledby, aria-label, associated label and text priority', () => {
  const scope = harness();
  const heading = element();
  heading.textContent = 'Titre référencé';
  scope.elements.set('title', heading);
  const control = element('button');
  control.id = 'control';
  control.textContent = 'Texte';
  control.setAttribute('aria-label', 'Libellé ARIA');
  control.setAttribute('aria-labelledby', 'title');
  const label = element('label');
  label.htmlFor = 'control';
  label.textContent = 'Libellé associé';
  scope.labels.push(label);
  const toolkit = createGroupToolkit(scope);

  assert.equal(toolkit.getAccessibleName(control), 'Titre référencé');
  control.removeAttribute('aria-labelledby');
  assert.equal(toolkit.getAccessibleName(control), 'Libellé ARIA');
  control.removeAttribute('aria-label');
  assert.equal(toolkit.getAccessibleName(control), 'Libellé associé');
  scope.labels.length = 0;
  assert.equal(toolkit.getAccessibleName(control), 'Texte');
});

test('temporary focus restores the exact tabindex on blur or toolkit cleanup', () => {
  const scope = harness();
  const toolkit = createGroupToolkit(scope);
  const first = element();
  toolkit.focusTarget(first);
  assert.equal(first.getAttribute('tabindex'), '-1');
  first.blur();
  assert.equal(first.hasAttribute('tabindex'), false);

  const second = element();
  second.setAttribute('tabindex', '2');
  toolkit.focusTarget(second);
  toolkit.cleanup();
  toolkit.cleanup();
  assert.equal(second.getAttribute('tabindex'), '2');
});

test('DOM factories produce unique accessible primitives', () => {
  const scope = harness();
  const toolkit = createGroupToolkit({ ...scope, idPrefix: 'test' });
  const card = toolkit.createCard({ text: 'Carte' });
  const button = toolkit.createButton({ text: 'Ouvrir', attributes: { 'aria-expanded': 'false' } });
  const status = toolkit.createLiveRegion();
  assert.notEqual(card.id, button.id);
  assert.notEqual(button.id, status.id);
  assert.equal(card.className, 'a11y-feature-card');
  assert.equal(button.getAttribute('type'), 'button');
  assert.equal(button.getAttribute('aria-expanded'), 'false');
  assert.equal(status.getAttribute('role'), 'status');
  assert.equal(status.getAttribute('aria-live'), 'polite');
});
