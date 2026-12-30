#!/usr/bin/env node

import { createHash } from 'node:crypto';
import { access, readFile, writeFile } from 'node:fs/promises';
import { constants as fsConstants } from 'node:fs';
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';

const EXPECTED_VERSION = '1.9.3';
const EXPECTED_ZIP = `a11y-widget-${EXPECTED_VERSION}.zip`;
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function fail(message) {
  console.error(`macOS G4 preflight refused: ${message}`);
  process.exitCode = 1;
}

function parseArguments(argv) {
  const options = { zip: path.join(root, 'dist', EXPECTED_ZIP), checksum: null, output: null, url: null };

  for (let index = 0; index < argv.length; index += 1) {
    const argument = argv[index];
    if (argument === '--help') {
      console.log(`Usage: node scripts/macos-g4-preflight.mjs --url <wordpress-url> [--zip <${EXPECTED_ZIP}>] [--checksum <${EXPECTED_ZIP}.sha256>] [--output <environment.json>]`);
      process.exit(0);
    }
    if (!['--url', '--zip', '--checksum', '--output'].includes(argument) || !argv[index + 1]) {
      throw new Error(`Unknown or incomplete argument: ${argument}`);
    }
    options[argument.slice(2)] = argv[index + 1];
    index += 1;
  }

  if (!options.url) {
    throw new Error('--url is required. Use the exact WordPress test-page URL.');
  }
  if (!options.checksum) options.checksum = `${options.zip}.sha256`;
  return options;
}

function run(command, args, label) {
  const result = spawnSync(command, args, { encoding: 'utf8', shell: false });
  if (result.error || result.status !== 0) {
    const detail = (result.stderr || result.error?.message || '').trim();
    throw new Error(`${label} unavailable${detail ? `: ${detail}` : ''}`);
  }
  return result.stdout.trim();
}

function plistValue(file, key, label) {
  return run('/usr/libexec/PlistBuddy', ['-c', `Print :${key}`, file], label);
}

async function exists(file) {
  try {
    await access(file, fsConstants.R_OK);
    return true;
  } catch {
    return false;
  }
}

async function executable(file) {
  try {
    await access(file, fsConstants.X_OK);
    return true;
  } catch {
    return false;
  }
}

async function verifyWordPress(url) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 12_000);
  try {
    const response = await fetch(url, {
      headers: { 'user-agent': `MOBLS-G4-Preflight/${EXPECTED_VERSION}` },
      redirect: 'follow',
      signal: controller.signal,
    });
    if (!response.ok) {
      throw new Error(`WordPress URL returned HTTP ${response.status}.`);
    }
    const body = await response.text();
    const wordpressMarker = /wp-(?:content|includes|json)|<meta[^>]+generator[^>]+wordpress/i.test(body);
    if (!wordpressMarker) {
      throw new Error('The page responded, but no WordPress marker was found in its HTML.');
    }
    return { finalUrl: new URL(response.url), httpStatus: response.status };
  } catch (error) {
    if (error.name === 'AbortError') {
      throw new Error('WordPress URL did not respond within 12 seconds.');
    }
    throw error;
  } finally {
    clearTimeout(timeout);
  }
}

async function main() {
  if (process.platform !== 'darwin') {
    fail(`this check must run on real macOS (detected ${process.platform}). No VoiceOver action was attempted.`);
    return;
  }

  const options = parseArguments(process.argv.slice(2));
  const target = new URL(options.url);
  if (!['http:', 'https:'].includes(target.protocol) || target.username || target.password) {
    throw new Error('--url must be HTTP(S) and must not contain embedded credentials.');
  }

  if (path.basename(options.zip) !== EXPECTED_ZIP) {
    throw new Error(`Expected ZIP filename ${EXPECTED_ZIP}.`);
  }
  const archive = await readFile(options.zip);
  const sha256 = createHash('sha256').update(archive).digest('hex');
  const checksum = await readFile(options.checksum, 'utf8');
  const checksumMatch = /^([a-f0-9]{64}) {2}(a11y-widget-1\.9\.3\.zip)\r?\n$/.exec(checksum);
  if (!checksumMatch) {
    throw new Error(`Checksum file must identify ${EXPECTED_ZIP} with a lowercase SHA-256.`);
  }
  if (sha256 !== checksumMatch[1]) {
    throw new Error(`ZIP SHA-256 does not match ${path.basename(options.checksum)}.`);
  }

  const safariInfo = '/Applications/Safari.app/Contents/Info.plist';
  const voiceOverInfo = '/System/Library/CoreServices/VoiceOver.app/Contents/Info.plist';
  if (!await exists(safariInfo)) {
    throw new Error('Safari.app was not found in /Applications.');
  }
  if (!await exists(voiceOverInfo)) {
    throw new Error('The system VoiceOver app was not found.');
  }

  const safaridriverAvailable = await executable('/usr/bin/safaridriver');
  const wordpress = await verifyWordPress(target);
  const sanitizedTarget = new URL(wordpress.finalUrl);
  sanitizedTarget.username = '';
  sanitizedTarget.password = '';
  sanitizedTarget.search = '';
  sanitizedTarget.hash = '';

  const report = {
    schema: 'mobls-g4-macos-preflight/v1',
    generatedAt: new Date().toISOString(),
    status: 'READY_FOR_MANUAL_G4_VOICEOVER_SAFARI',
    automationScope: 'environment-only; VoiceOver was not started or controlled',
    artifact: {
      filename: EXPECTED_ZIP,
      version: EXPECTED_VERSION,
      sha256,
    },
    environment: {
      macOS: run('/usr/bin/sw_vers', ['-productVersion'], 'macOS version'),
      architecture: process.arch,
      safari: plistValue(safariInfo, 'CFBundleShortVersionString', 'Safari version'),
      voiceOver: plistValue(voiceOverInfo, 'CFBundleShortVersionString', 'VoiceOver version'),
      safaridriverAvailable,
      node: process.version,
    },
    wordpress: {
      url: sanitizedTarget.toString(),
      httpStatus: wordpress.httpStatus,
      htmlMarkerDetected: true,
    },
    manualResult: 'NOT_EXECUTED',
  };

  const json = `${JSON.stringify(report, null, 2)}\n`;
  if (options.output) {
    await writeFile(path.resolve(options.output), json, { encoding: 'utf8', flag: 'wx' });
    console.log(`Preflight passed. Environment JSON written to ${path.resolve(options.output)}.`);
  } else {
    process.stdout.write(json);
  }
}

main().catch((error) => fail(error.message));
