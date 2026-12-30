import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import process from 'node:process';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const script = path.join(root, 'scripts', 'macos-g4-preflight.mjs');

test('macOS G4 preflight is syntactically valid', () => {
  const result = spawnSync(process.execPath, ['--check', script], { encoding: 'utf8' });
  assert.equal(result.status, 0, result.stderr);
});

test('macOS G4 preflight refuses non-macOS before parsing or network access', { skip: process.platform === 'darwin' }, () => {
  const result = spawnSync(process.execPath, [script, '--url', 'not-a-url'], { encoding: 'utf8' });
  assert.equal(result.status, 1);
  assert.match(result.stderr, /must run on real macOS/);
  assert.match(result.stderr, /No VoiceOver action was attempted/);
});

test('preflight validates the candidate checksum file and contains no VoiceOver automation command', async () => {
  const source = await readFile(script, 'utf8');
  assert.match(source, /EXPECTED_VERSION = '1\.9\.3'/);
  assert.match(source, /options\.checksum = `\$\{options\.zip\}\.sha256`/);
  assert.match(source, /Checksum file must identify/);
  assert.doesNotMatch(source, /osascript|AppleScript|tell application|VO-[A-Z]|key code|System Events/i);
});
