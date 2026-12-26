import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { buildRelease, pluginSlug, releaseDirectory, root } from './build.mjs';

const distDirectory = path.join(root, 'dist');
const verify = process.argv.includes('--verify');
const utf8Flag = 0x0800;
const storeMethod = 0;
const fixedDosTime = 0;
const fixedDosDate = ((2000 - 1980) << 9) | (1 << 5) | 1;

const crcTable = Array.from({ length: 256 }, (_, index) => {
  let value = index;
  for (let bit = 0; bit < 8; bit += 1) {
    value = (value & 1) !== 0 ? 0xedb88320 ^ (value >>> 1) : value >>> 1;
  }
  return value >>> 0;
});

function crc32(buffer) {
  let crc = 0xffffffff;
  for (const byte of buffer) {
    crc = crcTable[(crc ^ byte) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

async function collectFiles(directory, prefix = '') {
  const entries = await readdir(directory, { withFileTypes: true });
  entries.sort((left, right) => left.name.localeCompare(right.name, 'en'));
  const files = [];

  for (const entry of entries) {
    const absolutePath = path.join(directory, entry.name);
    const relativePath = prefix ? `${prefix}/${entry.name}` : entry.name;

    if (entry.isDirectory()) {
      files.push(...await collectFiles(absolutePath, relativePath));
    } else if (entry.isFile()) {
      files.push({
        absolutePath,
        archivePath: `${pluginSlug}/${relativePath}`.replaceAll('\\', '/'),
      });
    } else {
      throw new Error(`Unsupported release entry: ${absolutePath}`);
    }
  }

  return files;
}

function assertReleaseContents(files) {
  const paths = new Set(files.map((file) => file.archivePath));
  const required = [
    `${pluginSlug}/a11y-widget.php`,
    `${pluginSlug}/readme.txt`,
    `${pluginSlug}/THIRD_PARTY_LICENSES.txt`,
    `${pluginSlug}/assets/admin.css`,
    `${pluginSlug}/assets/admin.js`,
    `${pluginSlug}/assets/editor-authoring.css`,
    `${pluginSlug}/assets/editor-authoring.js`,
    `${pluginSlug}/assets/scope-assistant.css`,
    `${pluginSlug}/assets/scope-assistant.js`,
    `${pluginSlug}/assets/widget.css`,
    `${pluginSlug}/assets/widget-core.js`,
    `${pluginSlug}/assets/widget-core.js.map`,
    `${pluginSlug}/assets/widget.js`,
    `${pluginSlug}/includes/admin-settings.php`,
    `${pluginSlug}/includes/admin/editor-authoring.php`,
    `${pluginSlug}/includes/admin/class-scope-assistant.php`,
    `${pluginSlug}/languages/a11y-widget-fr_FR-a11y-widget-authoring.json`,
    `${pluginSlug}/languages/a11y-widget-fr_FR-a11y-widget-scope-assistant.json`,
    `${pluginSlug}/languages/a11y-widget-fr_FR.mo`,
    `${pluginSlug}/languages/a11y-widget-fr_FR.po`,
    `${pluginSlug}/languages/a11y-widget.pot`,
    `${pluginSlug}/templates/widget.php`,
  ];

  for (const requiredPath of required) {
    if (!paths.has(requiredPath)) {
      throw new Error(`Required package entry is missing: ${requiredPath}`);
    }
  }

  const forbiddenDirectory = /(^|\/)(?:\.cache|\.github|build|dist|node_modules|scripts|tests|vendor)(?:\/|$)/;
  const forbiddenFile = /\/(?:\.stylelintrc\.json|composer\.(?:json|lock)|eslint\.config\.mjs|package(?:-lock)?\.json|phpcs\.xml\.dist|phpunit\.xml\.dist)$/;
  const forbidden = files.find((file) => forbiddenDirectory.test(file.archivePath) || forbiddenFile.test(file.archivePath));
  if (forbidden) {
    throw new Error(`Development-only file leaked into the release: ${forbidden.archivePath}`);
  }
}

function createZip(entries) {
  const localParts = [];
  const centralParts = [];
  let localOffset = 0;

  for (const entry of entries) {
    const data = readFileSync(entry.absolutePath);
    const name = Buffer.from(entry.archivePath, 'utf8');
    const checksum = crc32(data);
    const localHeader = Buffer.alloc(30);

    localHeader.writeUInt32LE(0x04034b50, 0);
    localHeader.writeUInt16LE(20, 4);
    localHeader.writeUInt16LE(utf8Flag, 6);
    localHeader.writeUInt16LE(storeMethod, 8);
    localHeader.writeUInt16LE(fixedDosTime, 10);
    localHeader.writeUInt16LE(fixedDosDate, 12);
    localHeader.writeUInt32LE(checksum, 14);
    localHeader.writeUInt32LE(data.length, 18);
    localHeader.writeUInt32LE(data.length, 22);
    localHeader.writeUInt16LE(name.length, 26);
    localHeader.writeUInt16LE(0, 28);

    localParts.push(localHeader, name, data);

    const centralHeader = Buffer.alloc(46);
    centralHeader.writeUInt32LE(0x02014b50, 0);
    centralHeader.writeUInt16LE(0x0314, 4);
    centralHeader.writeUInt16LE(20, 6);
    centralHeader.writeUInt16LE(utf8Flag, 8);
    centralHeader.writeUInt16LE(storeMethod, 10);
    centralHeader.writeUInt16LE(fixedDosTime, 12);
    centralHeader.writeUInt16LE(fixedDosDate, 14);
    centralHeader.writeUInt32LE(checksum, 16);
    centralHeader.writeUInt32LE(data.length, 20);
    centralHeader.writeUInt32LE(data.length, 24);
    centralHeader.writeUInt16LE(name.length, 28);
    centralHeader.writeUInt16LE(0, 30);
    centralHeader.writeUInt16LE(0, 32);
    centralHeader.writeUInt16LE(0, 34);
    centralHeader.writeUInt16LE(0, 36);
    centralHeader.writeUInt32LE((0o100644 << 16) >>> 0, 38);
    centralHeader.writeUInt32LE(localOffset, 42);
    centralParts.push(centralHeader, name);

    localOffset += localHeader.length + name.length + data.length;
  }

  const centralDirectory = Buffer.concat(centralParts);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(0, 4);
  end.writeUInt16LE(0, 6);
  end.writeUInt16LE(entries.length, 8);
  end.writeUInt16LE(entries.length, 10);
  end.writeUInt32LE(centralDirectory.length, 12);
  end.writeUInt32LE(localOffset, 16);
  end.writeUInt16LE(0, 20);

  return Buffer.concat([...localParts, centralDirectory, end]);
}

function getPluginVersion() {
  const plugin = readFileSync(path.join(root, 'a11y-widget.php'), 'utf8');
  const match = plugin.match(/^\s*\*\s*Version:\s*([^\s]+)\s*$/m);
  if (!match) {
    throw new Error('Unable to read the plugin version from a11y-widget.php.');
  }
  return match[1];
}

function digest(buffer) {
  return createHash('sha256').update(buffer).digest('hex');
}

async function createPackage(destination) {
  const files = await collectFiles(releaseDirectory);
  assertReleaseContents(files);
  const zip = createZip(files);
  await writeFile(destination, zip);
  return zip;
}

await mkdir(distDirectory, { recursive: true });
const version = getPluginVersion();
const output = path.join(distDirectory, `${pluginSlug}-${version}.zip`);

await buildRelease();
const firstZip = await createPackage(output);

if (verify) {
  const verificationOutput = path.join(distDirectory, `.${pluginSlug}-reproducibility-check.zip`);
  try {
    await buildRelease();
    const secondZip = await createPackage(verificationOutput);
    if (digest(firstZip) !== digest(secondZip)) {
      throw new Error('Release ZIP reproducibility check failed.');
    }
  } finally {
    await rm(verificationOutput, { force: true });
  }
  console.log(`Reproducibility verified: sha256 ${digest(firstZip)}`);
}

const persistedZip = await readFile(output);
const persistedDigest = digest(persistedZip);
await writeFile(`${output}.sha256`, `${persistedDigest}  ${path.basename(output)}\n`, 'utf8');
console.log(`Release package written to ${path.relative(root, output)} (${persistedZip.length} bytes).`);
console.log(`Checksum written to ${path.relative(root, `${output}.sha256`)}.`);
