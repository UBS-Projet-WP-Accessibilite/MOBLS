import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

import {
  loadSyntheticStudyData,
  validateAndSummarize,
} from '../scripts/m11-validate-study-data.mjs';

const root = new URL('../', import.meta.url);

test('synthetic study data is calculable and remains separated by cohort', async () => {
  const data = await loadSyntheticStudyData();
  const summary = validateAndSummarize(data.records, data.incidents);

  assert.equal(summary.synthetic_only, true);
  assert.equal(summary.records, 16);
  assert.equal(summary.incidents, 1);
  assert.deepEqual(summary.cohorts, ['low-vision', 'motion-sensitivity', 'motor', 'reading-dyslexia']);
  assert.equal(summary.groups.length, 8);
  assert.equal(summary.comparisons.length, 4);
  assert.deepEqual(summary.blocked_without_authorized_prototype, ['aac', 'braille']);
  assert.equal(Object.hasOwn(summary, 'overall'), false);
  assert(summary.groups.every(group => group.cohort && group.feature && group.condition));
});

test('the analysis preserves abandonment, missing duration and incident evidence', async () => {
  const data = await loadSyntheticStudyData();
  const summary = validateAndSummarize(data.records, data.incidents);
  const originalMotion = summary.groups.find(group => (
    group.cohort === 'motion-sensitivity'
    && group.feature === 'motion-reduction'
    && group.condition === 'original'
  ));

  assert.equal(originalMotion.records, 2);
  assert.equal(originalMotion.abandonment_rate, 0.5);
  assert.equal(originalMotion.median_duration_ms, 110000);
  assert.equal(originalMotion.incident_count, 1);
  assert.equal(originalMotion.comprehension_rate, null);
});

test('records without consent or with analytical PII keys are rejected', async () => {
  const data = await loadSyntheticStudyData();
  const withoutConsent = structuredClone(data.records);
  withoutConsent[0].consent_confirmed = false;
  assert.throws(() => validateAndSummarize(withoutConsent, data.incidents), /consent/);

  const withEmail = structuredClone(data.records);
  withEmail[0].email = 'synthetic@example.test';
  assert.throws(() => validateAndSummarize(withEmail, data.incidents), /forbidden/);

  const withUnexpectedNotes = structuredClone(data.records);
  withUnexpectedNotes[0].notes = 'unexpected analytical field';
  assert.throws(() => validateAndSummarize(withUnexpectedNotes, data.incidents), /notes is not allowed/);

  const withInvalidEnvironment = structuredClone(data.records);
  withInvalidEnvironment[0].environment.browser = 'unbounded-browser';
  assert.throws(() => validateAndSummarize(withInvalidEnvironment, data.incidents), /environment.browser is invalid/);
});

test('incomplete crossover pairs and cross-cohort participant reuse are rejected', async () => {
  const data = await loadSyntheticStudyData();
  assert.throws(() => validateAndSummarize(data.records.slice(1), data.incidents), /exactly one original and one adapted condition/);

  const crossCohort = structuredClone(data.records);
  crossCohort[1].cohort = 'low-vision';
  assert.throws(() => validateAndSummarize(crossCohort, data.incidents), /spans multiple cohorts/);

  const orphanIncident = structuredClone(data.incidents);
  orphanIncident.push({
    ...orphanIncident[0],
    incident_id: 'I0002',
  });
  assert.throws(() => validateAndSummarize(data.records, orphanIncident), /Orphan incident: I0002/);
});

test('protocol keeps human ownership, safety stops and synthetic-data limits explicit', async () => {
  const protocol = await readFile(new URL('docs/M11_HUMAN_STUDY_PROTOCOL_2026.md', root), 'utf8');
  const schema = JSON.parse(await readFile(new URL('docs/M11_STUDY_RECORD_SCHEMA_2026.json', root), 'utf8'));

  assert.match(protocol, /recrutement.*consentement.*personnes responsables/is);
  assert.match(protocol, /Arrêt immédiat/);
  assert.match(protocol, /ne peuvent soutenir aucune décision produit/);
  assert.match(protocol, /ne sont jamais fusionnées/);
  assert.equal(schema.additionalProperties, false);
  for (const forbidden of ['name', 'email', 'phone', 'diagnosis', 'birth_date', 'ip_address']) {
    assert.equal(Object.hasOwn(schema.properties, forbidden), false);
  }
});
