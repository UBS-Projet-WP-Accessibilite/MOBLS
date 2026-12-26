import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { cp, mkdir, mkdtemp, rm, symlink, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { validatePublicationPreflight } from '../scripts/publication-preflight.mjs';

const cases = [
  'zoom_200',
  'zoom_400',
  'nvda_firefox',
  'voiceover_safari',
  'forced_colors_firefox',
];

async function fixture() {
  const root = await mkdtemp(path.join(os.tmpdir(), 'publication-preflight-'));
  const artifact = Buffer.from('release ZIP fixture');
  const sha256 = createHash('sha256').update(artifact).digest('hex');
  await writeFile(path.join(root, 'a11y-widget-1.9.1.zip'), artifact);
  await writeFile(
    path.join(root, 'a11y-widget-1.9.1.zip.sha256'),
    `${sha256}  a11y-widget-1.9.1.zip\n`,
  );
  await mkdir(path.join(root, 'evidence', 'evidence'), { recursive: true });

  const result = {
    schema_version: 1,
    plugin_version: '1.9.1',
    artifact: { filename: 'a11y-widget-1.9.1.zip', sha256 },
    cases: Object.fromEntries(cases.map((caseId) => [caseId, {
      status: 'PASS',
      environment: 'Real test environment',
      tester: 'Tester',
      tested_at: '2026-07-11T10:00:00Z',
      evidence: [`evidence/${caseId}.txt`],
    }])),
    decision: { status: 'GO', signature: 'Owner', reference: 'G4-001' },
  };

  for (const caseId of cases) {
    const content = `proof:${caseId}`;
    await writeFile(path.join(root, 'evidence', `${caseId}.txt`), content);
    await writeFile(path.join(root, 'evidence', 'evidence', `${caseId}.txt`), content);
  }
  await writeFile(path.join(root, 'g4-result.json'), JSON.stringify(result));
  return { root, result, sha256 };
}

async function withFixture(run) {
  const data = await fixture();
  try {
    await run(data);
  } finally {
    await rm(data.root, { recursive: true, force: true });
  }
}

test('accepts one immutable ZIP identity for both publication channels', async () => {
  await withFixture(async ({ root, sha256 }) => {
    const summary = await validatePublicationPreflight(root);
    assert.deepEqual(summary.channels, ['private', 'wordpress_org']);
    assert.equal(summary.sha256, sha256);
    assert.equal(Object.values(summary).filter((value) => value === sha256).length, 1);
    assert.equal(summary.evidence.length, cases.length);
  });
});

test('requires every release-ready core entry', async () => {
  await withFixture(async ({ root }) => {
    await rm(path.join(root, 'g4-result.json'));
    await assert.rejects(validatePublicationPreflight(root), /G4 result is missing/);
  });
});

test('rejects malformed and mismatching checksums', async () => {
  await withFixture(async ({ root, sha256 }) => {
    const checksum = path.join(root, 'a11y-widget-1.9.1.zip.sha256');
    await writeFile(checksum, `${sha256} *a11y-widget-1.9.1.zip\n`);
    await assert.rejects(validatePublicationPreflight(root), /Invalid checksum file format/);
    await writeFile(checksum, `${'0'.repeat(64)}  a11y-widget-1.9.1.zip\n`);
    await assert.rejects(validatePublicationPreflight(root), /Checksum does not match/);
  });
});

test('delegates the release decision to the manual G4 validator', async () => {
  await withFixture(async ({ root, result }) => {
    result.decision.status = 'NO-GO';
    await writeFile(path.join(root, 'g4-result.json'), JSON.stringify(result));
    await assert.rejects(validatePublicationPreflight(root), /decision\.status must be GO/);
  });
});

test('rejects absent, changed, and symbolic bundled evidence', async () => {
  await withFixture(async ({ root }) => {
    const bundled = path.join(root, 'evidence', 'evidence', 'zoom_200.txt');
    await rm(bundled);
    await assert.rejects(validatePublicationPreflight(root), /Bundled evidence .* is missing/);
    await writeFile(bundled, 'different proof');
    await assert.rejects(validatePublicationPreflight(root), /Bundled evidence differs/);
    await rm(bundled);
    await symlink(path.join(root, 'evidence', 'zoom_200.txt'), bundled, 'file');
    await assert.rejects(validatePublicationPreflight(root), /must not contain a symbolic link/);
  });
});

test('rejects unexpected root entries and additional ZIP files', async () => {
  await withFixture(async ({ root }) => {
    await writeFile(path.join(root, 'notes.txt'), 'unexpected');
    await assert.rejects(validatePublicationPreflight(root), /Unexpected .*notes\.txt/);
  });
  await withFixture(async ({ root }) => {
    await cp(path.join(root, 'a11y-widget-1.9.1.zip'), path.join(root, 'other.zip'));
    await assert.rejects(validatePublicationPreflight(root), /Unexpected .*other\.zip/);
  });
});
