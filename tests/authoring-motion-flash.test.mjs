import assert from 'node:assert/strict';
import test from 'node:test';
import {
  analyzeMotionFlashBlock,
  parseCssTime,
} from '../src/js/editor/authoring-motion-flash.mjs';
import { motionFlashCorpus } from './fixtures/authoring-motion-flash-corpus.mjs';

test('CSS time parsing is explicit and unit-safe', () => {
  assert.equal(parseCssTime('200ms'), 200);
  assert.equal(parseCssTime('0.25s'), 250);
  assert.equal(parseCssTime('0'), null);
  assert.equal(parseCssTime('fast'), null);
});

test('motion and flash corpus preserves known negatives, indeterminate cases and unsupported surfaces', () => {
  motionFlashCorpus.forEach(item => {
    const before = JSON.stringify(item.block);
    const results = analyzeMotionFlashBlock(item.block);
    assert.deepEqual(
      results.map(result => [result.rule, result.type]),
      item.expected,
      item.id,
    );
    assert.equal(JSON.stringify(item.block), before, `${item.id}: analysis must not mutate block content`);
  });
});

test('rapid cycles and animated file extensions never become automated flash failures', () => {
  const rapid = analyzeMotionFlashBlock(motionFlashCorpus.find(item => item.id === 'rapid-css-cycle-is-not-a-flash-verdict').block);
  assert.equal(rapid[0].type, 'needs-review');
  assert.match(rapid[0].evidence.join(' '), /200 ms/);
  assert.match(rapid[0].evidence.join(' '), /5\.00 cycles\/s/);
  assert.match(rapid[0].limitation, /not a flash-threshold measurement/i);

  const gif = analyzeMotionFlashBlock(motionFlashCorpus.find(item => item.id === 'gif-extension-known-false-positive').block);
  assert.equal(gif[0].type, 'needs-review');
  assert.match(gif[0].explanation, /does not prove/i);
});

test('unsupported output reports its surface and never claims a safe result', () => {
  const items = motionFlashCorpus.filter(item => item.classification === 'unsupported');
  items.forEach(item => {
    const results = analyzeMotionFlashBlock(item.block);
    assert.equal(results.every(result => result.type === 'unsupported'), true);
    assert.equal(results.every(result => result.evidence.length > 0), true);
    assert.equal(results.every(result => /No pass or fail conclusion/i.test(result.limitation)), true);
  });
});

test('known external-CSS false negative remains explicit in the corpus', () => {
  const item = motionFlashCorpus.find(candidate => candidate.classification === 'known-false-negative');
  assert.equal(item.id, 'external-css-known-false-negative');
  assert.deepEqual(analyzeMotionFlashBlock(item.block), []);
});

test('findings are stable, bounded and carry remediation context', () => {
  const block = motionFlashCorpus.find(item => item.id === 'autoplay-looping-video').block;
  const first = analyzeMotionFlashBlock(block);
  const second = analyzeMotionFlashBlock(block);
  assert.deepEqual(first, second);
  first.forEach(result => {
    assert.ok(['problem', 'needs-review', 'unsupported'].includes(result.type));
    assert.ok(result.message.length > 0);
    assert.ok(result.explanation.length > 0);
    assert.ok(result.instruction.length > 0);
    assert.ok(result.actionLabel.length > 0);
    assert.ok(result.evidence.length > 0);
  });
});
