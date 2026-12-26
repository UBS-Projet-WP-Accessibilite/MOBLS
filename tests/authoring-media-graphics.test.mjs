import assert from 'node:assert/strict';
import test from 'node:test';
import { analyzeAuthoringBlocks } from '../src/js/editor/authoring-checks.mjs';
import { mediaGraphicsCorpus } from './fixtures/authoring-media-graphics-corpus.mjs';

const resultsFor = fixture => analyzeAuthoringBlocks(fixture.blocks)
  .filter(result => result.domain === 'media-graphics');

test('media and graphics corpus preserves native, third-party, positive and negative cases', () => {
  mediaGraphicsCorpus.forEach(fixture => {
    const before = JSON.stringify(fixture.blocks);
    assert.deepEqual(
      resultsFor(fixture).map(result => [result.rule, result.type]),
      fixture.expected,
      fixture.description,
    );
    assert.equal(JSON.stringify(fixture.blocks), before, `${fixture.id} must not mutate blocks`);
  });
});

test('media findings inventory declarations without certifying their quality', () => {
  const captioned = resultsFor(mediaGraphicsCorpus.find(item => item.id === 'captioned-native-video'))[0];
  assert(captioned.evidence.some(item => item.includes('captions')));
  assert.match(captioned.limitation, /does not decode|quality/i);
  assert.match(captioned.instruction, /captions|audio description/i);

  const background = resultsFor(mediaGraphicsCorpus.find(item => item.id === 'background-audio'));
  assert(background.some(result => result.rule === 'background-audio-controls-review'));
  assert(background.every(result => result.type === 'needs-review'));
});

test('chart rules never infer meaning, color equivalence or interaction from pixels', () => {
  const canvas = resultsFor(mediaGraphicsCorpus.find(item => item.id === 'canvas-without-alternative'))[0];
  assert.match(canvas.limitation, /pixels|scripts/i);

  const chart = resultsFor(mediaGraphicsCorpus.find(item => item.id === 'chart-image'))[0];
  assert.match(chart.limitation, /never inferred from pixels/i);

  const color = resultsFor(mediaGraphicsCorpus.find(item => item.id === 'color-only-series'))[0];
  assert(color.evidence.some(item => item.includes('2 colored series')));
  assert.match(color.limitation, /Rendered labels|patterns|contrast/i);
});

test('every M7 result remains review-only, localizable and standards-scoped', () => {
  const results = mediaGraphicsCorpus.flatMap(resultsFor);
  assert(results.length >= 10);
  results.forEach(result => {
    assert.equal(result.type, 'needs-review', result.rule);
    assert(result.evidence.length > 0, result.rule);
    assert(result.explanation.length > 0, result.rule);
    assert(result.instruction.length > 0, result.rule);
    assert(result.limitation.length > 0, result.rule);
    assert(result.standard.startsWith('WCAG '), result.rule);
    assert(result.action.label.length > 0, result.rule);
  });
  assert.equal(results.some(result => /score|compliant|safe/iu.test(result.message)), false);
});

test('known chart false positive and external-script false negative stay explicit', () => {
  const falsePositive = mediaGraphicsCorpus.find(item => item.knownFalsePositive);
  const falseNegative = mediaGraphicsCorpus.find(item => item.knownFalseNegative);
  assert(falsePositive);
  assert(falseNegative);
  assert.equal(resultsFor(falsePositive)[0].rule, 'chart-equivalence-review');
  assert.deepEqual(resultsFor(falseNegative), []);
});
