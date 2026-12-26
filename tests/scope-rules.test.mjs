import assert from 'node:assert/strict';
import test from 'node:test';
import { createScopeRules, MANAGED_SCOPE_ATTRIBUTE } from '../src/js/runtime/scope-rules.mjs';

class Element {
  constructor(match = false) { this.match = match; this.children = []; this.attributes = new Map(); }
  append(child) { this.children.push(child); }
  matches(selector) { return selector === '.target' && this.match; }
  querySelectorAll(selector) { const result = []; const walk = node => node.children.forEach(child => { if (child.matches(selector)) result.push(child); walk(child); }); walk(this); return result; }
  setAttribute(name, value = '') { this.attributes.set(name, String(value)); }
  getAttribute(name) { return this.attributes.get(name) ?? null; }
  hasAttribute(name) { return this.attributes.has(name); }
  removeAttribute(name) { this.attributes.delete(name); }
}

test('scope rules mark eligible nodes, batch mutations, and restore on cleanup', () => {
  const root = new Element(); const first = new Element(true); root.append(first); let observerCallback; let disconnected = 0; const microtasks = [];
  const window = { queueMicrotask: callback => microtasks.push(callback), MutationObserver: class { constructor(callback) { observerCallback = callback; } observe() {} disconnect() { disconnected += 1; } } };
  const contentScope = { root: () => root, contains: element => element === root || root.children.includes(element) };
  const rules = createScopeRules({ window, contentScope }); const applied = []; const restored = [];
  rules.register('.target', element => { applied.push(element); return () => restored.push(element); }); rules.start();
  assert.equal(first.attributes.has(MANAGED_SCOPE_ATTRIBUTE), true);
  const second = new Element(true); root.append(second); observerCallback([{ addedNodes: [second] }, { addedNodes: [second] }]);
  assert.equal(microtasks.length, 1); microtasks.shift()(); assert.deepEqual(applied, [first, second]);
  rules.cleanup(); assert.equal(disconnected, 1); assert.deepEqual(restored, [first, second]); assert.equal(first.attributes.has(MANAGED_SCOPE_ATTRIBUTE), false);
});

test('managed exemptions preserve author attributes and restore exact state', () => {
  const root = new Element(); const authored = new Element(); authored.setAttribute('data-a11y-exempt', 'author'); const managed = new Element(); root.append(authored); root.append(managed);
  const rules = createScopeRules({ window: {}, contentScope: { root: () => root, contains: () => true } });
  const restoreAuthor = rules.exempt(authored); assert.equal(authored.getAttribute('data-a11y-exempt'), 'author'); assert.equal(authored.hasAttribute('data-a11y-exempt-managed'), false);
  const restoreManaged = rules.exempt(managed); assert.equal(managed.hasAttribute('data-a11y-exempt'), true); assert.equal(managed.hasAttribute('data-a11y-exempt-managed'), true);
  restoreAuthor(); restoreManaged(); assert.equal(authored.getAttribute('data-a11y-exempt'), 'author'); assert.equal(managed.hasAttribute('data-a11y-exempt'), false); assert.equal(managed.hasAttribute('data-a11y-exempt-managed'), false);
  rules.cleanup();
});

test('scope rules never apply to exempt or out-of-scope nodes', () => {
  const root = new Element(); const outside = new Element(true); const rules = createScopeRules({ window: {}, contentScope: { root: () => root, contains: () => false } }); let calls = 0;
  rules.register('.target', () => { calls += 1; }); rules.start(); rules.flush(); assert.equal(rules.isEligible(outside), false); assert.equal(calls, 0); rules.cleanup();
});
