import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const tests = [
  'tests/static-regressions.test.js',
  'tests/i18n-catalogues.test.mjs',
  'tests/i18n-regressions.test.js',
  'tests/tts-chunking.test.js',
  'tests/syllabification.test.js',
  'tests/production-regressions.test.js',
  'tests/preference-adapter-regressions.test.js',
  'tests/transformation-safety-regressions.test.js',
  'tests/runtime-services-regressions.test.js',
  'tests/manual-g4-gate.test.mjs',
  'tests/macos-g4-preflight.test.mjs',
  'tests/publication-preflight.test.mjs',
  'tests/core-platform.test.mjs',
  'tests/group-toolkit.test.mjs',
  'tests/css-accessibility.test.mjs',
  'tests/js-runtime-contracts.test.mjs',
  'tests/feature-controller.test.mjs',
  'tests/core-features.test.mjs',
  'tests/system-preferences.test.mjs',
  'tests/language-policy.test.mjs',
  'tests/m10-braille-aac-decision.test.mjs',
  'tests/m11-study-protocol.test.mjs',
  'tests/m11-study-report.test.mjs',
  'tests/user-state.test.mjs',
  'tests/shell.test.mjs',
  'tests/scope-rules.test.mjs',
  'tests/scope-assistant.test.mjs',
  'tests/authoring-checks.test.mjs',
  'tests/authoring-language-glossary.test.mjs',
  'tests/authoring-media-graphics.test.mjs',
  'tests/authoring-motion-flash.test.mjs',
  'tests/authoring-structure-reflow.test.mjs',
  'tests/authoring-sidebar.test.mjs',
  'tests/structure-glossary-group.test.mjs',
  'tests/audio-group.test.mjs',
  'tests/braille-group.test.mjs',
  'tests/cvd-machado.test.mjs',
  'tests/vision-group.test.mjs',
  'tests/reading-group.test.mjs',
  'tests/reader-view-browser.test.mjs',
  'tests/movement-engine-group.test.mjs',
];

for (const test of tests) {
  const result = spawnSync(process.execPath, [test], {
    cwd: root,
    stdio: 'inherit',
  });

  if (result.error) {
    throw result.error;
  }

  if (result.status !== 0) {
    process.exit(result.status ?? 1);
  }
}

console.log('Node regression checks passed.');
