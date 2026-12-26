import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

import {
  buildStudyReport,
  loadStudyCampaignData,
  renderStudyReportMarkdown,
  validateCampaign,
} from '../scripts/m11-report-study.mjs';

const root = new URL('../', import.meta.url);

test('synthetic campaign produces metrics but can never become a product verdict', async () => {
  const data = await loadStudyCampaignData();
  const report = buildStudyReport(data.campaign, data.records, data.incidents);

  assert.equal(report.synthetic_only, true);
  assert.equal(report.gate_state, 'not-eligible-for-human-decision');
  assert.deepEqual(report.blockers, ['synthetic-data', 'campaign-not-closed']);
  assert.equal(report.human_decision_required, true);
  assert.equal(report.automatic_verdict, null);
  assert.equal(Object.hasOwn(report, 'recommendation'), false);
  assert.equal(report.scope_states.length, 4);
  assert.equal(report.summary.synthetic_only, true);
  assert.equal(Object.hasOwn(report.summary, 'overall'), false);
});

test('a closed real campaign can only reach human review, never automatic promotion', async () => {
  const data = await loadStudyCampaignData();
  const campaign = structuredClone(data.campaign);
  campaign.synthetic_only = false;
  campaign.status = 'closed';

  const report = buildStudyReport(campaign, data.records, data.incidents);
  assert.equal(report.synthetic_only, false);
  assert.equal(report.gate_state, 'human-review-required');
  assert.deepEqual(report.blockers, []);
  assert.equal(report.automatic_verdict, null);
  assert.deepEqual(report.permitted_human_verdicts, ['promote', 'revise', 'experimental', 'remove']);
});

test('serious and unresolved incidents remain explicit machine blockers', async () => {
  const data = await loadStudyCampaignData();
  const campaign = structuredClone(data.campaign);
  const incidents = structuredClone(data.incidents);
  campaign.synthetic_only = false;
  campaign.status = 'closed';
  incidents[0].severity = 'serious';
  incidents[0].resolved = false;

  const report = buildStudyReport(campaign, data.records, incidents);
  assert.equal(report.gate_state, 'not-eligible-for-human-decision');
  assert.deepEqual(report.blockers, ['unresolved-incident', 'serious-incident-human-review']);
  assert.equal(report.scope_states.find(scope => scope.cohort === 'motion-sensitivity').serious_incidents, 1);
});

test('campaign validation rejects undeclared tasks, missing gates and unauthorized prototypes', async () => {
  const data = await loadStudyCampaignData();

  const outsideScope = structuredClone(data.records);
  outsideScope[0].task_id = 'undeclared-task';
  assert.throws(
    () => validateCampaign(data.campaign, outsideScope, data.incidents),
    /outside the declared campaign scopes/,
  );

  const approvedWithoutGate = structuredClone(data.campaign);
  approvedWithoutGate.synthetic_only = false;
  approvedWithoutGate.status = 'approved-for-collection';
  approvedWithoutGate.gates.safety_review = false;
  assert.throws(
    () => validateCampaign(approvedWithoutGate, data.records, data.incidents),
    /missing gate: safety_review/,
  );

  const unauthorized = structuredClone(data.campaign);
  unauthorized.scopes[0].prototype_authorized = false;
  assert.throws(
    () => validateCampaign(unauthorized, data.records, data.incidents),
    /unauthorized prototype/,
  );
});

test('report rendering stays cohort-scoped and states the human decision boundary', async () => {
  const data = await loadStudyCampaignData();
  const markdown = renderStudyReportMarkdown(buildStudyReport(data.campaign, data.records, data.incidents));

  assert.match(markdown, /Verdict automatique : aucun/);
  assert.match(markdown, /Décision humaine requise : oui/);
  assert.match(markdown, /reading-dyslexia — reading-layout/);
  assert.match(markdown, /motion-sensitivity — motion-reduction/);
  assert.doesNotMatch(markdown, /résultat global|recommande de promouvoir/i);
});

test('decision schema requires a bounded, explicitly human verdict', async () => {
  const schema = JSON.parse(await readFile(
    new URL('docs/M11_PROMOTION_DECISION_SCHEMA_2026.json', root),
    'utf8',
  ));
  const campaignSchema = JSON.parse(await readFile(
    new URL('docs/M11_STUDY_CAMPAIGN_SCHEMA_2026.json', root),
    'utf8',
  ));

  assert.equal(schema.additionalProperties, false);
  assert.equal(schema.properties.human_confirmed.const, true);
  assert.deepEqual(schema.properties.verdict.enum, ['promote', 'revise', 'experimental', 'remove']);
  assert.equal(schema.properties.gates_confirmed.properties.cohort_scope.const, true);
  assert.equal(campaignSchema.additionalProperties, false);
  assert.equal(campaignSchema.properties.retention.properties.contact_mapping_separate.const, true);
});
