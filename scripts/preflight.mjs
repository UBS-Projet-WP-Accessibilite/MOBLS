import { readFileSync } from 'node:fs';
import { readdir } from 'node:fs/promises';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const excludedDirectories = new Set(['.git', 'build', 'dist', 'node_modules', 'vendor']);

async function collect(directory, extensions) {
  const files = [];
  const entries = await readdir(directory, { withFileTypes: true });

  for (const entry of entries) {
    if (entry.isDirectory() && excludedDirectories.has(entry.name)) {
      continue;
    }

    const absolutePath = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      files.push(...await collect(absolutePath, extensions));
    } else if (entry.isFile() && extensions.has(path.extname(entry.name))) {
      files.push(absolutePath);
    }
  }

  return files;
}

function run(binary, args, label) {
  const result = spawnSync(binary, args, {
    cwd: root,
    encoding: 'utf8',
    env: process.env,
    shell: false,
  });

  if (result.error || result.status !== 0) {
    const detail = [result.error?.message, result.stdout, result.stderr].filter(Boolean).join('\n');
    throw new Error(`${label} failed.\n${detail}`);
  }
}

function capture(pattern, source, label) {
  const match = source.match(pattern);
  if (!match) {
    throw new Error(`Unable to read ${label}.`);
  }
  return match[1].trim();
}

const phpBinary = process.env.PHP_BINARY || 'php';
const phpFiles = await collect(root, new Set(['.php']));
const javascriptFiles = await collect(root, new Set(['.js', '.mjs']));

for (const file of phpFiles) {
  run(phpBinary, ['-l', file], `PHP syntax check for ${path.relative(root, file)}`);
}

for (const file of javascriptFiles) {
  run(process.execPath, ['--check', file], `Node syntax check for ${path.relative(root, file)}`);
}

const pluginSource = readFileSync(path.join(root, 'a11y-widget.php'), 'utf8');
const readmeSource = readFileSync(path.join(root, 'readme.txt'), 'utf8');
const packageManifest = JSON.parse(readFileSync(path.join(root, 'package.json'), 'utf8'));
const pluginName = capture(/^\s*\*\s*Plugin Name:\s*(.+)$/mi, pluginSource, 'plugin name');
const readmeName = capture(/^===\s*(.+?)\s*===$/m, readmeSource, 'readme plugin name');
const pluginVersion = capture(/^\s*\*\s*Version:\s*([^\s]+)\s*$/m, pluginSource, 'plugin version');
const stableTag = capture(/^Stable tag:\s*(.+)$/mi, readmeSource, 'readme stable tag');
const constantVersion = capture(/define\(\s*'A11Y_WIDGET_VERSION',\s*'([^']+)'\s*\)/, pluginSource, 'runtime version');

if (new Set([pluginVersion, stableTag, constantVersion, packageManifest.version]).size !== 1) {
  throw new Error(`Version mismatch: header=${pluginVersion}, constant=${constantVersion}, readme=${stableTag}, npm=${packageManifest.version}.`);
}

if (pluginName !== readmeName) {
  throw new Error(`Plugin name mismatch: header="${pluginName}", readme="${readmeName}".`);
}

console.log(`Preflight passed: ${phpFiles.length} PHP files, ${javascriptFiles.length} JavaScript files, version ${pluginVersion}.`);
