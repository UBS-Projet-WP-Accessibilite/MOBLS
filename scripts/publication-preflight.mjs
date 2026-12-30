import { createHash } from 'node:crypto';
import { lstat, readFile, readdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { validateManualG4Result } from './manual-g4-gate.mjs';

const ARTIFACT = 'a11y-widget-1.9.3.zip';
const CHECKSUM = `${ARTIFACT}.sha256`;
const RESULT = 'g4-result.json';
const EVIDENCE = 'evidence';
const ALLOWED_ROOT_ENTRIES = new Set([ARTIFACT, CHECKSUM, RESULT, EVIDENCE]);

async function requireRegularFile(filePath, label) {
  let stats;
  try {
    stats = await lstat(filePath);
  } catch (error) {
    throw new Error(`${label} is missing or unreadable: ${filePath} (${error.message})`);
  }

  if (stats.isSymbolicLink() || !stats.isFile()) {
    throw new Error(`${label} must be a regular file and not a symbolic link: ${filePath}`);
  }
}

async function requireRealPath(root, relativePath, label) {
  const segments = relativePath.split(path.sep).filter(Boolean);
  let current = root;

  for (const segment of segments) {
    current = path.join(current, segment);
    let stats;
    try {
      stats = await lstat(current);
    } catch (error) {
      throw new Error(`${label} is missing or unreadable: ${current} (${error.message})`);
    }
    if (stats.isSymbolicLink()) {
      throw new Error(`${label} must not contain a symbolic link: ${current}`);
    }
  }

  await requireRegularFile(current, label);
  return current;
}

export async function validatePublicationPreflight(releaseReadyDirectory) {
  const root = path.resolve(releaseReadyDirectory);
  let rootStats;
  try {
    rootStats = await lstat(root);
  } catch (error) {
    throw new Error(`Release-ready directory is missing or unreadable: ${root} (${error.message})`);
  }
  if (rootStats.isSymbolicLink() || !rootStats.isDirectory()) {
    throw new Error(`Release-ready path must be a directory and not a symbolic link: ${root}`);
  }

  const entries = await readdir(root, { withFileTypes: true });
  for (const entry of entries) {
    if (!ALLOWED_ROOT_ENTRIES.has(entry.name)) {
      throw new Error(`Unexpected release-ready root entry: ${entry.name}`);
    }
  }

  const artifactPath = path.join(root, ARTIFACT);
  const checksumPath = path.join(root, CHECKSUM);
  const resultPath = path.join(root, RESULT);
  const evidenceRoot = path.join(root, EVIDENCE);
  await requireRegularFile(artifactPath, 'Release ZIP');
  await requireRegularFile(checksumPath, 'Checksum file');
  await requireRegularFile(resultPath, 'G4 result');

  let evidenceStats;
  try {
    evidenceStats = await lstat(evidenceRoot);
  } catch (error) {
    throw new Error(`Evidence directory is missing or unreadable: ${evidenceRoot} (${error.message})`);
  }
  if (evidenceStats.isSymbolicLink() || !evidenceStats.isDirectory()) {
    throw new Error(`Evidence path must be a directory and not a symbolic link: ${evidenceRoot}`);
  }

  const artifact = await readFile(artifactPath);
  const sha256 = createHash('sha256').update(artifact).digest('hex');
  const checksumText = await readFile(checksumPath, 'utf8');
  const checksumMatch = /^([a-f0-9]{64}) {2}(a11y-widget-1\.9\.3\.zip)\r?\n$/.exec(checksumText);
  if (!checksumMatch) {
    throw new Error(`Invalid checksum file format: expected "<lowercase SHA-256>  ${ARTIFACT}" and one trailing newline`);
  }
  if (checksumMatch[1] !== sha256) {
    throw new Error(`Checksum does not match ${ARTIFACT}`);
  }

  const accepted = await validateManualG4Result(resultPath, artifactPath);
  if (accepted.sha256 !== sha256) {
    throw new Error('G4 result and checksum do not identify the same ZIP');
  }

  for (const evidence of accepted.evidence) {
    const sourcePath = await requireRealPath(root, evidence, `Accepted evidence ${evidence}`);
    const bundledPath = await requireRealPath(
      evidenceRoot,
      evidence,
      `Bundled evidence ${evidence}`,
    );
    const [source, bundled] = await Promise.all([readFile(sourcePath), readFile(bundledPath)]);
    if (!source.equals(bundled)) {
      throw new Error(`Bundled evidence differs from accepted evidence: ${evidence}`);
    }
  }

  return {
    status: 'READY_FOR_PUBLICATION',
    artifact: ARTIFACT,
    sha256,
    channels: ['private', 'wordpress_org'],
    evidence: accepted.evidence,
  };
}

async function main() {
  if (process.argv.length !== 3) {
    throw new Error('Usage: node scripts/publication-preflight.mjs <release-ready-directory>');
  }
  const summary = await validatePublicationPreflight(process.argv[2]);
  console.log(JSON.stringify(summary, null, 2));
}

const isCli = process.argv[1]
  && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isCli) {
  main().catch((error) => {
    console.error(`Publication preflight rejected: ${error.message}`);
    process.exitCode = 1;
  });
}
