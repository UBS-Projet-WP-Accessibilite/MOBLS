import assert from 'node:assert/strict';
import test from 'node:test';
import { createRuntimeContext } from '../src/js/runtime/runtime-context.mjs';
import { documentLanguage, filterAutomaticFeatureState, isFrenchDocument } from '../src/js/runtime/language-policy.mjs';

function doc(lang) {
  return { documentElement: { lang, dataset: {} } };
}

test('document language recognizes French regional tags without inspecting content', () => {
  assert.equal(documentLanguage(doc('FR_ca')), 'fr-ca');
  assert.equal(isFrenchDocument(doc('fr-FR')), true);
  assert.equal(isFrenchDocument(doc('en')), false);
  assert.equal(isFrenchDocument(doc('')), false);
});

test('automatic state removes only French contracted braille outside French', () => {
  const state = { 'braille-contracte': true, 'braille-decontracte': true, contraste: true };
  assert.deepEqual(filterAutomaticFeatureState(state, doc('en')), { 'braille-decontracte': true, contraste: true });
  assert.deepEqual(filterAutomaticFeatureState(state, doc('fr')), state);
});

test('runtime blocks restoration but preserves explicit manual activation', () => {
  const document = doc('en');
  const preferences = { get: () => JSON.stringify({ 'braille-contracte': true }), set() {}, remove() {} };
  const window = { CustomEvent: class { constructor(type, options) { this.type = type; this.detail = options.detail; } }, dispatchEvent() {} };
  const context = createRuntimeContext({ window, document, preferences, searchModel: { all: () => [] } });
  assert.equal(context.state['braille-contracte'], undefined);
  context.commit('braille-contracte', true, { persist: false });
  assert.equal(context.state['braille-contracte'], true);
  assert.equal(context.get('braille-contracte'), true);
});
