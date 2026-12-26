import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdir, mkdtemp, rm, symlink, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { validateManualG4Result } from '../scripts/manual-g4-gate.mjs';

const requiredCases = [
  'zoom_200',
  'zoom_400',
  'nvda_firefox',
  'voiceover_safari',
  'forced_colors_firefox',
];

const temp = await mkdtemp(path.join(os.tmpdir(), 'manual-g4-gate-'));
const artifactPath = path.join(temp, 'a11y-widget-1.9.2.zip');
const artifact = Buffer.from('deterministic artifact fixture');
const sha256 = createHash('sha256').update(artifact).digest('hex');
await writeFile(artifactPath, artifact);
const evidenceDirectory = path.join(temp, 'evidence');
await mkdir(evidenceDirectory);
await Promise.all(requiredCases.map((caseId) => (
  writeFile(path.join(evidenceDirectory, `${caseId}.png`), `evidence for ${caseId}`)
)));

function validResult() {
  return {
    schema_version: 1,
    plugin_version: '1.9.2',
    artifact: { filename: path.basename(artifactPath), sha256 },
    cases: Object.fromEntries(requiredCases.map((caseId) => [caseId, {
      status: 'PASS',
      environment: 'Real platform and browser versions',
      tester: 'Test Person',
      tested_at: '2026-07-11T10:00:00.000Z',
      evidence: [`evidence/${caseId}.png`],
    }])),
    decision: { status: 'GO', signature: 'Release Owner', reference: 'G4-TEST-001' },
  };
}

let sequence = 0;
async function writeResult(result) {
  const resultPath = path.join(temp, `result-${sequence += 1}.json`);
  await writeFile(resultPath, JSON.stringify(result), 'utf8');
  return resultPath;
}

async function rejects(result, pattern, selectedArtifact = artifactPath) {
  const resultPath = await writeResult(result);
  await assert.rejects(validateManualG4Result(resultPath, selectedArtifact), pattern);
}

try {
  const accepted = await validateManualG4Result(await writeResult(validResult()), artifactPath);
  assert.equal(accepted.pluginVersion, '1.9.2');
  assert.equal(accepted.sha256, sha256);
  assert.deepEqual(accepted.evidence, requiredCases.map((caseId) => path.join('evidence', `${caseId}.png`)));

  const normalizedEvidence = validResult();
  normalizedEvidence.cases.zoom_200.evidence = ['evidence/./zoom_200.png'];
  const normalizedAccepted = await validateManualG4Result(
    await writeResult(normalizedEvidence),
    artifactPath,
  );
  assert.equal(normalizedAccepted.evidence[0], path.join('evidence', 'zoom_200.png'));

  const offsetDate = validResult();
  offsetDate.cases.zoom_200.tested_at = '2026-07-11T12:00:00+02:00';
  await validateManualG4Result(await writeResult(offsetDate), artifactPath);

  await assert.rejects(
    validateManualG4Result(path.join(temp, 'absent.json'), artifactPath),
    /result file is missing or unreadable/,
  );

  const invalidJsonPath = path.join(temp, 'invalid.json');
  await writeFile(invalidJsonPath, '{not json', 'utf8');
  await assert.rejects(validateManualG4Result(invalidJsonPath, artifactPath), /invalid JSON/);

  const wrongSchema = validResult();
  wrongSchema.schema_version = 2;
  await rejects(wrongSchema, /schema_version must be 1/);

  const wrongVersion = validResult();
  wrongVersion.plugin_version = '1.5.1';
  await rejects(wrongVersion, /plugin_version must be 1\.9\.2/);

  const wrongFilename = validResult();
  wrongFilename.artifact.filename = 'other.zip';
  await rejects(wrongFilename, /artifact\.filename/);

  const wrongSha = validResult();
  wrongSha.artifact.sha256 = '0'.repeat(64);
  await rejects(wrongSha, /sha256 does not match/);

  const missingCase = validResult();
  delete missingCase.cases.zoom_400;
  await rejects(missingCase, /required case zoom_400 is missing/);

  for (const status of ['FAIL', 'BLOCKED', 'NON_EXECUTED']) {
    const badStatus = validResult();
    badStatus.cases.nvda_firefox.status = status;
    await rejects(badStatus, new RegExp(`nvda_firefox\\.status must be PASS.*${status}`));
  }

  const missingEnvironment = validResult();
  missingEnvironment.cases.zoom_200.environment = ' ';
  await rejects(missingEnvironment, /zoom_200\.environment must be non-empty/);

  const missingTester = validResult();
  missingTester.cases.voiceover_safari.tester = '';
  await rejects(missingTester, /voiceover_safari\.tester must be non-empty/);

  const badDate = validResult();
  badDate.cases.zoom_400.tested_at = 'yesterday';
  await rejects(badDate, /zoom_400\.tested_at must be a valid ISO date with timezone/);

  const impossibleDate = validResult();
  impossibleDate.cases.zoom_400.tested_at = '2026-02-30T10:00:00.000Z';
  await rejects(impossibleDate, /zoom_400\.tested_at must be a valid ISO date with timezone/);

  const missingEvidence = validResult();
  missingEvidence.cases.forced_colors_firefox.evidence = [];
  await rejects(missingEvidence, /forced_colors_firefox\.evidence/);

  const evidenceUrl = validResult();
  evidenceUrl.cases.zoom_200.evidence = ['https://example.test/evidence.png'];
  await rejects(evidenceUrl, /zoom_200\.evidence must be a local path/);

  const absoluteEvidence = validResult();
  absoluteEvidence.cases.zoom_200.evidence = [path.join(temp, 'evidence', 'zoom_200.png')];
  await rejects(absoluteEvidence, /zoom_200\.evidence must be relative/);

  const parentEvidence = validResult();
  parentEvidence.cases.zoom_200.evidence = ['evidence/../evidence/zoom_200.png'];
  await rejects(parentEvidence, /zoom_200\.evidence must not contain a \.\. segment/);

  const absentEvidence = validResult();
  absentEvidence.cases.zoom_200.evidence = ['evidence/absent.png'];
  await rejects(absentEvidence, /zoom_200\.evidence is missing or unreadable/);

  const directoryEvidence = validResult();
  directoryEvidence.cases.zoom_200.evidence = ['evidence'];
  await rejects(directoryEvidence, /zoom_200\.evidence must point to a regular file/);

  const evidenceLink = path.join(temp, 'evidence-link.png');
  await symlink(path.join(evidenceDirectory, 'zoom_200.png'), evidenceLink, 'file');
  const symbolicEvidence = validResult();
  symbolicEvidence.cases.zoom_200.evidence = ['evidence-link.png'];
  await rejects(symbolicEvidence, /zoom_200\.evidence must not be a symbolic link/);

  const duplicateEvidence = validResult();
  duplicateEvidence.cases.zoom_400.evidence = ['evidence/./zoom_200.png'];
  await rejects(duplicateEvidence, /zoom_400\.evidence contains duplicate reference/);

  const backslashEvidence = validResult();
  backslashEvidence.cases.zoom_200.evidence = ['evidence\\zoom_200.png'];
  await rejects(backslashEvidence, /must use forward slashes for portability/);

  const controlCharacterEvidence = validResult();
  controlCharacterEvidence.cases.zoom_200.evidence = ['evidence/zoom_200.png\nother'];
  await rejects(controlCharacterEvidence, /must not contain control characters/);

  const noGo = validResult();
  noGo.decision.status = 'NO-GO';
  const previousCi = process.env.CI;
  process.env.CI = 'true';
  try {
    await rejects(noGo, /decision\.status must be GO/);
  } finally {
    if (previousCi === undefined) {
      delete process.env.CI;
    } else {
      process.env.CI = previousCi;
    }
  }

  const unsigned = validResult();
  unsigned.decision.signature = '';
  await rejects(unsigned, /decision\.signature must be non-empty/);

  const unreferenced = validResult();
  unreferenced.decision.reference = ' ';
  await rejects(unreferenced, /decision\.reference must be non-empty/);

  await rejects(validResult(), /artifact is missing or unreadable/, path.join(temp, 'absent.zip'));

  console.log('Manual G4 release gate tests passed.');
} finally {
  await rm(temp, { recursive: true, force: true });
}
