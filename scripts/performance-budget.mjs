import { createHash } from 'node:crypto';
import { readFile, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { pluginSlug, releaseDirectory, root } from './build.mjs';

const budgetBytes = 250 * 1024;
const initialAssets = [
  'assets/widget.css',
  'assets/widget-core.js',
];

const entries = [];
for (const relativePath of initialAssets) {
  const absolutePath = path.join(releaseDirectory, relativePath);
  const file = await stat(absolutePath);
  entries.push({ path: relativePath.replaceAll('\\', '/'), bytes: file.size });
}

const initialBytes = entries.reduce((total, entry) => total + entry.bytes, 0);
const packageManifest = JSON.parse(await readFile(path.join(root, 'package.json'), 'utf8'));
const archiveName = `${pluginSlug}-${packageManifest.version}.zip`;
const archivePath = path.join(root, 'dist', archiveName);
const archive = await readFile(archivePath);
const report = {
  schema: 2,
  plugin_version: packageManifest.version,
  artifact: {
    path: `dist/${archiveName}`,
    bytes: archive.length,
    sha256: createHash('sha256').update(archive).digest('hex'),
  },
  budget_bytes: budgetBytes,
  initial_bytes: initialBytes,
  passed: initialBytes <= budgetBytes,
  assets: entries,
  deferred_modules: [
    'assets/modules/audio.js',
    'assets/modules/braille.js',
    'assets/modules/movement-engine.js',
    'assets/modules/reading.js',
    'assets/modules/structure-glossary.js',
    'assets/modules/vision.js',
  ],
  legacy_runtime: {
    path: 'assets/widget.js',
    referenced_by_public_runtime: false,
  },
};

await writeFile(
  path.join(root, 'dist', 'performance-budget.json'),
  `${JSON.stringify(report, null, 2)}\n`,
  'utf8',
);

if (!report.passed) {
  throw new Error(`Initial plugin assets exceed the 250 KiB budget: ${initialBytes} bytes.`);
}

console.log(`Initial plugin assets: ${initialBytes} / ${budgetBytes} bytes.`);
