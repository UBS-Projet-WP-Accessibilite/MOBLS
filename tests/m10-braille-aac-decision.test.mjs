import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

import { translateBrailleUncontracted } from '../src/js/groups/braille.mjs';

const root = new URL('../', import.meta.url);

async function read(relativePath) {
  return readFile(new URL(relativePath, root), 'utf8');
}

test('M10 records bounded Braille and AAC decisions without runtime authorization', async () => {
  const decision = JSON.parse(await read('docs/M10_BRAILLE_AAC_DECISION_2026.json'));

  assert.equal(decision.runtimeMutationAllowed, false);
  assert.equal(decision.braille.productDecision, 'external-tool');
  assert.equal(decision.braille.currentHandwrittenMapping, 'reject-as-authoritative-translation');
  assert.deepEqual(decision.braille.candidateTables, ['fr-bfu-comp6.utb', 'fr-bfu-g2.ctb']);
  assert.equal(decision.aac.productDecision, 'defer');
  assert.equal(decision.aac.automaticTextToSymbolMapping, 'reject');
  assert.match(decision.promotionGate, /M11 human evidence/);
});

test('the handwritten visual mapping remains demonstrably different from BFU', () => {
  const current = translateBrailleUncontracted('éàç');
  const bfuSixDotReference = '⠿⠷⠯';

  assert.equal(current, '⠑⠁⠉');
  assert.notEqual(current, bfuSixDotReference);
});

test('M10 adds no Liblouis dependency or AAC rendering path', async () => {
  const packageJson = JSON.parse(await read('package.json'));
  const dependencyNames = Object.keys({
    ...(packageJson.dependencies || {}),
    ...(packageJson.devDependencies || {}),
  });
  const runtimeSources = [
    await read('src/js/groups/braille.mjs'),
    await read('src/js/entry.mjs'),
    await read('includes/feature-registry/sections.php'),
  ].join('\n');

  assert.equal(dependencyNames.some(name => /liblouis/i.test(name)), false);
  assert.doesNotMatch(runtimeSources, /\badapt-symbol\b/);
  assert.doesNotMatch(runtimeSources, /\bliblouis\b/i);
});

test('the public Braille boundary stays visual-only and hardware-neutral', async () => {
  const registry = await read('includes/feature-registry/sections.php');

  assert.match(registry, /Contracted Braille \(visual demo\)/);
  assert.match(registry, /Uncontracted Braille \(visual demo\)/);
  assert.match(registry, /Does not drive a hardware braille display/);
});
