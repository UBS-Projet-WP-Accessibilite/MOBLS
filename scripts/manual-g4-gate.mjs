import { createHash } from 'node:crypto';
import { lstat, open, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const EXPECTED_SCHEMA_VERSION = 1;
const EXPECTED_PLUGIN_VERSION = '1.9.3';
const REQUIRED_CASES = [
  'zoom_200',
  'zoom_400',
  'nvda_firefox',
  'voiceover_safari',
  'forced_colors_firefox',
];

function nonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

function validIsoDate(value) {
  if (!nonEmptyString(value)) {
    return false;
  }

  const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})(?:\.\d{1,3})?(Z|[+-](\d{2}):(\d{2}))$/.exec(value);
  if (!match) {
    return false;
  }

  const [, year, month, day, hour, minute, second, zone, offsetHour, offsetMinute] = match;
  const daysInMonth = new Date(Date.UTC(Number(year), Number(month), 0)).getUTCDate();
  const validOffset = zone === 'Z'
    || (Number(offsetHour) <= 23 && Number(offsetMinute) <= 59);

  return Number(month) >= 1
    && Number(month) <= 12
    && Number(day) >= 1
    && Number(day) <= daysInMonth
    && Number(hour) <= 23
    && Number(minute) <= 59
    && Number(second) <= 59
    && validOffset
    && Number.isFinite(Date.parse(value));
}

async function validateEvidenceReference(entry, resultDirectory) {
  if (!nonEmptyString(entry)) {
    return { error: 'must be a non-empty path' };
  }

  const reference = entry.trim();
  if ([...reference].some((character) => {
    const codePoint = character.codePointAt(0);
    return codePoint <= 31 || codePoint === 127;
  })) {
    return { error: 'must not contain control characters' };
  }
  const segments = reference.split(/[\\/]+/);
  if (path.isAbsolute(reference) || path.win32.isAbsolute(reference)) {
    return { error: `must be relative to the result file (received ${reference})` };
  }
  if (/^[a-z][a-z\d+.-]*:/i.test(reference) || reference.startsWith('//')) {
    return { error: `must be a local path (received ${reference})` };
  }
  if (reference.includes('\\')) {
    return { error: `must use forward slashes for portability (received ${reference})` };
  }
  if (segments.includes('..')) {
    return { error: `must not contain a .. segment (received ${reference})` };
  }

  const normalized = path.normalize(reference);
  const evidencePath = path.resolve(resultDirectory, normalized);
  let stats;
  try {
    stats = await lstat(evidencePath);
  } catch (error) {
    return { error: `is missing or unreadable: ${normalized} (${error.message})` };
  }

  if (stats.isSymbolicLink()) {
    return { error: `must not be a symbolic link: ${normalized}` };
  }
  if (!stats.isFile()) {
    return { error: `must point to a regular file: ${normalized}` };
  }

  try {
    const handle = await open(evidencePath, 'r');
    await handle.close();
  } catch (error) {
    return { error: `is unreadable: ${normalized} (${error.message})` };
  }

  return { normalized, evidencePath };
}

export async function validateManualG4Result(resultPath, artifactPath) {
  const errors = [];
  const evidence = [];
  const seenEvidence = new Set();
  const resultDirectory = path.dirname(path.resolve(resultPath));
  let rawResult;

  try {
    rawResult = await readFile(resultPath, 'utf8');
  } catch (error) {
    throw new Error(`G4 result file is missing or unreadable: ${resultPath} (${error.message})`);
  }

  let result;
  try {
    result = JSON.parse(rawResult);
  } catch (error) {
    throw new Error(`G4 result file contains invalid JSON: ${resultPath} (${error.message})`);
  }

  if (result?.schema_version !== EXPECTED_SCHEMA_VERSION) {
    errors.push(`schema_version must be ${EXPECTED_SCHEMA_VERSION}`);
  }
  if (result?.plugin_version !== EXPECTED_PLUGIN_VERSION) {
    errors.push(`plugin_version must be ${EXPECTED_PLUGIN_VERSION}`);
  }

  let artifact;
  try {
    artifact = await readFile(artifactPath);
  } catch (error) {
    errors.push(`artifact is missing or unreadable: ${artifactPath} (${error.message})`);
  }

  const expectedFilename = path.basename(artifactPath);
  if (result?.artifact?.filename !== expectedFilename) {
    errors.push(`artifact.filename must be ${expectedFilename}`);
  }

  if (!/^[a-f0-9]{64}$/.test(result?.artifact?.sha256 ?? '')) {
    errors.push('artifact.sha256 must be a lowercase 64-character SHA-256');
  } else if (artifact) {
    const actualSha256 = createHash('sha256').update(artifact).digest('hex');
    if (result.artifact.sha256 !== actualSha256) {
      errors.push(`artifact.sha256 does not match ${expectedFilename}`);
    }
  }

  for (const caseId of REQUIRED_CASES) {
    const testCase = result?.cases?.[caseId];
    if (!testCase || typeof testCase !== 'object' || Array.isArray(testCase)) {
      errors.push(`required case ${caseId} is missing`);
      continue;
    }

    if (testCase.status !== 'PASS') {
      errors.push(`${caseId}.status must be PASS (received ${String(testCase.status)})`);
    }
    if (!nonEmptyString(testCase.environment)) {
      errors.push(`${caseId}.environment must be non-empty`);
    }
    if (!nonEmptyString(testCase.tester)) {
      errors.push(`${caseId}.tester must be non-empty`);
    }
    if (!validIsoDate(testCase.tested_at)) {
      errors.push(`${caseId}.tested_at must be a valid ISO date with timezone`);
    }
    if (!Array.isArray(testCase.evidence) || testCase.evidence.length === 0) {
      errors.push(`${caseId}.evidence must contain at least one non-empty entry`);
      continue;
    }

    for (const entry of testCase.evidence) {
      const checked = await validateEvidenceReference(entry, resultDirectory);
      if (checked.error) {
        errors.push(`${caseId}.evidence ${checked.error}`);
        continue;
      }

      const duplicateKey = process.platform === 'win32'
        ? checked.evidencePath.toLowerCase()
        : checked.evidencePath;
      if (seenEvidence.has(duplicateKey)) {
        errors.push(`${caseId}.evidence contains duplicate reference: ${checked.normalized}`);
        continue;
      }

      seenEvidence.add(duplicateKey);
      evidence.push(checked.normalized);
    }
  }

  if (result?.decision?.status !== 'GO') {
    errors.push('decision.status must be GO');
  }
  if (!nonEmptyString(result?.decision?.signature)) {
    errors.push('decision.signature must be non-empty');
  }
  if (!nonEmptyString(result?.decision?.reference)) {
    errors.push('decision.reference must be non-empty');
  }

  if (errors.length > 0) {
    throw new Error(`Manual G4 release gate rejected:\n- ${errors.join('\n- ')}`);
  }

  return {
    artifact: expectedFilename,
    sha256: result.artifact.sha256,
    pluginVersion: result.plugin_version,
    evidence,
  };
}

async function main() {
  const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
  const resultPath = process.argv[2];
  const artifactPath = process.argv[3]
    ? path.resolve(process.argv[3])
    : path.join(root, 'dist', `a11y-widget-${EXPECTED_PLUGIN_VERSION}.zip`);

  if (!resultPath) {
    throw new Error('Usage: node scripts/manual-g4-gate.mjs <G4-result.json> [artifact.zip]');
  }

  const accepted = await validateManualG4Result(path.resolve(resultPath), artifactPath);
  console.log(
    `Manual G4 release gate: GO for ${accepted.artifact} `
      + `(plugin ${accepted.pluginVersion}, sha256 ${accepted.sha256}).`,
  );
}

const isCli = process.argv[1]
  && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isCli) {
  main().catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  });
}
