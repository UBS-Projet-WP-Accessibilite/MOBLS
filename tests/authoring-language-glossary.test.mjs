import assert from 'node:assert/strict';
import test from 'node:test';

import {
  analyzeLanguageGlossaryBlock,
  createLanguageGlossaryState,
} from '../src/js/editor/authoring-language-glossary.mjs';
import { languageGlossaryCorpus } from './fixtures/authoring-language-glossary-corpus.mjs';

const i18n = {
  __: value => value,
  sprintf: (format, ...values) => format.replace(/%(?:(\d+)\$)?[sd]/g, (_match, position) => String(values[(position ? Number(position) : 1) - 1] ?? '')),
};

test('language corpus preserves declared definitions, reviews and known limits', () => {
  for (const fixture of languageGlossaryCorpus) {
    const results = analyzeLanguageGlossaryBlock(fixture.block, createLanguageGlossaryState(), i18n);
    assert.deepEqual(results.map(result => result.rule), fixture.expectedRules, fixture.id);
  }
});

test('document state reports only the first unexplained occurrence', () => {
  const state = createLanguageGlossaryState();
  const first = analyzeLanguageGlossaryBlock({
    name: 'core/paragraph',
    attributes: { content: 'Use the API.' },
  }, state, i18n);
  assert.equal(first.length, 1);
  assert.equal(first[0].message, 'Check whether “API” needs an expansion or definition.');
  assert.equal(state.reported.has('API'), true);

  const second = analyzeLanguageGlossaryBlock({
    name: 'core/paragraph',
    attributes: { content: 'The API remains stable.' },
  }, state, i18n);

  assert.equal(second.length, 0, JSON.stringify(second.map(result => result.message)));
});

test('Gutenberg RichText values are analyzed without accepting arbitrary objects', () => {
  const richText = {
    toString() {
      return 'The API is stable.';
    },
  };
  const opaque = {};

  assert.equal(analyzeLanguageGlossaryBlock({
    name: 'core/paragraph',
    attributes: { content: richText },
  }, createLanguageGlossaryState(), i18n).length, 1);
  assert.equal(analyzeLanguageGlossaryBlock({
    name: 'core/paragraph',
    attributes: { content: opaque },
  }, createLanguageGlossaryState(), i18n).length, 0);
});

test('every language finding remains review-only and standards-scoped', () => {
  const state = createLanguageGlossaryState();
  const results = languageGlossaryCorpus.flatMap(fixture => analyzeLanguageGlossaryBlock(fixture.block, state, i18n));

  for (const result of results) {
    assert.equal(result.type, 'needs-review');
    assert(result.evidence.length > 0);
    assert.match(result.limitation, /cannot|may not/i);
    assert.match(result.standard, /WCAG 2\.2/);
  }
});

test('the analyzer never rewrites source or calls a network service', () => {
  const block = {
    clientId: 'immutable',
    name: 'core/paragraph',
    attributes: { content: 'The API is stable.' },
  };
  const before = JSON.stringify(block);
  analyzeLanguageGlossaryBlock(block, createLanguageGlossaryState(), i18n);

  assert.equal(JSON.stringify(block), before);
  assert.doesNotMatch(analyzeLanguageGlossaryBlock.toString(), /fetch\s*\(|XMLHttpRequest|WebSocket/);
});
