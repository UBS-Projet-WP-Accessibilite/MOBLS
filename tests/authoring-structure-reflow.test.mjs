import assert from 'node:assert/strict';
import test from 'node:test';
import { analyzeAuthoringBlocks } from '../src/js/editor/authoring-checks.mjs';
import { analyzeStructureReflowBlock } from '../src/js/editor/authoring-structure-reflow.mjs';
import { structureReflowCorpus } from './fixtures/authoring-structure-reflow-corpus.mjs';

test('structure and reflow corpus preserves positive, negative and indeterminate source cases', () => {
  structureReflowCorpus.forEach(fixture => {
    const before = JSON.stringify(fixture.blocks);
    const results = analyzeAuthoringBlocks(fixture.blocks)
      .filter(result => result.domain === 'structure-reflow');
    assert.deepEqual(
      results.map(result => [result.rule, result.type]),
      fixture.expected,
      fixture.description,
    );
    assert.equal(JSON.stringify(fixture.blocks), before, `${fixture.id} must not mutate blocks`);
  });
});

test('every M6 result carries evidence, remediation, a limit and a standards scope', () => {
  const results = structureReflowCorpus.flatMap(fixture => (
    analyzeAuthoringBlocks(fixture.blocks).filter(result => result.domain === 'structure-reflow')
  ));
  assert(results.length >= 10);
  results.forEach(result => {
    assert(result.evidence.length > 0, result.rule);
    assert(result.explanation.length > 0, result.rule);
    assert(result.instruction.length > 0, result.rule);
    assert(result.action.label.length > 0, result.rule);
    assert(result.standard.startsWith('WCAG '), result.rule);
  });
  assert(results.filter(result => result.type === 'problem').length >= 2);
  assert(results.filter(result => result.type === 'needs-review').length >= 8);
  assert.equal(results.some(result => /score|compliant|passes WCAG/iu.test(result.message)), false);
});

test('reflow and target rules report declared evidence without deciding rendered exceptions', () => {
  const fixed = analyzeAuthoringBlocks(structureReflowCorpus.find(item => item.id === 'fixed-reflow').blocks)
    .find(result => result.rule === 'reflow-source-review');
  assert(fixed.evidence.some(item => item.includes('width: 640px')));
  assert(fixed.evidence.some(item => item.includes('white-space: nowrap')));
  assert.match(fixed.limitation, /Theme CSS|exceptions/i);

  const target = analyzeAuthoringBlocks(structureReflowCorpus.find(item => item.id === 'small-target').blocks)
    .find(result => result.rule === 'target-size-source-review');
  assert(target.evidence.some(item => item.includes('20px')));
  assert.match(target.explanation, /spacing|exceptions/i);
  assert.match(target.limitation, /bounding boxes|spacing/i);
});

test('landmark state is document-local and stable across nested block order', () => {
  const state = {};
  const first = analyzeStructureReflowBlock({
    clientId: 'main-a',
    name: 'core/group',
    attributes: { tagName: 'main' },
  }, state);
  const second = analyzeStructureReflowBlock({
    clientId: 'main-b',
    name: 'core/group',
    attributes: { tagName: 'main' },
  }, state);
  assert.deepEqual(first, []);
  assert.equal(second[0].rule, 'duplicate-main-landmark-review');
  assert.equal(state.mainCount, 2);
});

test('known static-source false positive and false negative remain explicit', () => {
  const falsePositive = structureReflowCorpus.find(item => item.knownFalsePositive);
  const falseNegative = structureReflowCorpus.find(item => item.knownFalseNegative);
  assert(falsePositive);
  assert(falseNegative);
  assert.equal(
    analyzeAuthoringBlocks(falsePositive.blocks).some(result => result.rule === 'status-message-semantics-review'),
    true,
  );
  assert.deepEqual(
    analyzeAuthoringBlocks(falseNegative.blocks).filter(result => result.domain === 'structure-reflow'),
    [],
  );
});
