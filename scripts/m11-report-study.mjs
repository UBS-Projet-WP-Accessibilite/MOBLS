import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

import {
  parseJsonLines,
  validateAndSummarize,
} from './m11-validate-study-data.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const defaultPaths = Object.freeze({
  campaign: path.join(root, 'docs', 'M11_SYNTHETIC_CAMPAIGN_2026.json'),
  records: path.join(root, 'docs', 'M11_SYNTHETIC_STUDY_RECORDS_2026.jsonl'),
  incidents: path.join(root, 'docs', 'M11_SYNTHETIC_INCIDENTS_2026.jsonl'),
});

const COHORTS = new Set(['reading-dyslexia', 'low-vision', 'motion-sensitivity', 'motor', 'braille', 'aac']);
const FEATURES = new Set(['reading-layout', 'speech-tracking', 'reader-view', 'motion-reduction', 'color-distinction', 'control-sizing', 'braille-external', 'aac-author-metadata']);
const STATUSES = new Set(['synthetic-exercise', 'draft', 'approved-for-collection', 'closed']);
const GATE_KEYS = Object.freeze([
  'technical_review',
  'privacy_legal_review',
  'safety_review',
  'accessible_consent_materials',
  'analysis_plan_frozen',
]);
const ROLE_KEYS = Object.freeze([
  'facilitator_assigned',
  'decision_owner_assigned',
  'incident_owner_assigned',
  'data_owner_assigned',
]);

function assertExactKeys(value, keys, label) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw new Error(`${label} must be an object.`);
  }
  const expected = new Set(keys);
  for (const key of Object.keys(value)) {
    if (!expected.has(key)) throw new Error(`${label}.${key} is not allowed.`);
  }
  for (const key of expected) {
    if (!Object.hasOwn(value, key)) throw new Error(`${label}.${key} is required.`);
  }
}

function assertBooleanMap(value, keys, label) {
  assertExactKeys(value, keys, label);
  for (const key of keys) {
    if (typeof value[key] !== 'boolean') throw new Error(`${label}.${key} must be boolean.`);
  }
}

function assertIsoDate(value, label) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value || '')) throw new Error(`${label} must be an ISO date.`);
  const parsed = new Date(`${value}T00:00:00Z`);
  if (Number.isNaN(parsed.valueOf()) || parsed.toISOString().slice(0, 10) !== value) {
    throw new Error(`${label} must be a real calendar date.`);
  }
}

function validateScope(scope, index) {
  const label = `campaign.scopes[${index}]`;
  assertExactKeys(scope, ['cohort', 'feature', 'task_ids', 'prototype_authorized'], label);
  if (!COHORTS.has(scope.cohort)) throw new Error(`${label}.cohort is invalid.`);
  if (!FEATURES.has(scope.feature)) throw new Error(`${label}.feature is invalid.`);
  if (!Array.isArray(scope.task_ids) || !scope.task_ids.length) throw new Error(`${label}.task_ids must not be empty.`);
  if (new Set(scope.task_ids).size !== scope.task_ids.length) throw new Error(`${label}.task_ids contains duplicates.`);
  if (scope.task_ids.some(taskId => !/^[a-z0-9-]{3,40}$/.test(taskId))) throw new Error(`${label}.task_ids is invalid.`);
  if (typeof scope.prototype_authorized !== 'boolean') throw new Error(`${label}.prototype_authorized must be boolean.`);
  if (
    scope.cohort === 'braille'
    && scope.feature !== 'braille-external'
  ) {
    throw new Error(`${label} must use braille-external.`);
  }
  if (
    scope.cohort === 'aac'
    && scope.feature !== 'aac-author-metadata'
  ) {
    throw new Error(`${label} must use aac-author-metadata.`);
  }
}

export function validateCampaign(campaign, records, incidents) {
  assertExactKeys(campaign, [
    'schema_version',
    'campaign_id',
    'protocol_version',
    'candidate_version',
    'synthetic_only',
    'status',
    'scopes',
    'gates',
    'retention',
    'human_roles',
  ], 'campaign');
  if (campaign.schema_version !== '1.0') throw new Error('campaign.schema_version is unsupported.');
  if (!/^C\d{4}-\d{3}$/.test(campaign.campaign_id || '')) throw new Error('campaign.campaign_id is invalid.');
  if (campaign.protocol_version !== 'M11-2026-07-29') throw new Error('campaign.protocol_version is unsupported.');
  if (!/^\d+\.\d+\.\d+$/.test(campaign.candidate_version || '')) throw new Error('campaign.candidate_version is invalid.');
  if (typeof campaign.synthetic_only !== 'boolean') throw new Error('campaign.synthetic_only must be boolean.');
  if (!STATUSES.has(campaign.status)) throw new Error('campaign.status is invalid.');
  if (campaign.synthetic_only !== (campaign.status === 'synthetic-exercise')) {
    throw new Error('synthetic_only and status synthetic-exercise must agree.');
  }
  if (!Array.isArray(campaign.scopes) || !campaign.scopes.length) throw new Error('campaign.scopes must not be empty.');
  campaign.scopes.forEach(validateScope);

  const scopeKeys = new Set();
  for (const scope of campaign.scopes) {
    const key = `${scope.cohort}|${scope.feature}`;
    if (scopeKeys.has(key)) throw new Error(`Duplicate campaign scope: ${key}.`);
    scopeKeys.add(key);
  }

  assertBooleanMap(campaign.gates, GATE_KEYS, 'campaign.gates');
  assertBooleanMap(campaign.human_roles, ROLE_KEYS, 'campaign.human_roles');
  assertExactKeys(campaign.retention, ['analytical_delete_after', 'contact_mapping_separate'], 'campaign.retention');
  assertIsoDate(campaign.retention.analytical_delete_after, 'campaign.retention.analytical_delete_after');
  if (campaign.retention.contact_mapping_separate !== true) {
    throw new Error('campaign.retention.contact_mapping_separate must be true.');
  }

  if (['approved-for-collection', 'closed'].includes(campaign.status)) {
    const missingGate = GATE_KEYS.find(key => !campaign.gates[key]);
    if (missingGate) throw new Error(`Approved campaign is missing gate: ${missingGate}.`);
    const missingRole = ROLE_KEYS.find(key => !campaign.human_roles[key]);
    if (missingRole) throw new Error(`Approved campaign is missing human role: ${missingRole}.`);
  }

  const observedScopes = new Set();
  for (const record of records) {
    const scope = campaign.scopes.find(candidate => (
      candidate.cohort === record.cohort
      && candidate.feature === record.feature
      && candidate.task_ids.includes(record.task_id)
    ));
    if (!scope) throw new Error(`Record ${record.record_id} is outside the declared campaign scopes.`);
    if (!scope.prototype_authorized) throw new Error(`Record ${record.record_id} uses an unauthorized prototype.`);
    if (record.study_day > campaign.retention.analytical_delete_after) {
      throw new Error(`Record ${record.record_id} occurs after the analytical deletion date.`);
    }
    observedScopes.add(`${record.cohort}|${record.feature}`);
  }
  for (const scopeKey of scopeKeys) {
    if (!observedScopes.has(scopeKey)) throw new Error(`Campaign scope ${scopeKey} has no task record.`);
  }

  for (const incident of incidents) {
    if (incident.study_day > campaign.retention.analytical_delete_after) {
      throw new Error(`Incident ${incident.incident_id} occurs after the analytical deletion date.`);
    }
  }

  return campaign;
}

export function buildStudyReport(campaign, records, incidents) {
  const summary = validateAndSummarize(records, incidents, {
    syntheticOnly: campaign.synthetic_only,
  });
  validateCampaign(campaign, records, incidents);

  const blockers = [];
  if (campaign.synthetic_only) blockers.push('synthetic-data');
  if (campaign.status !== 'closed') blockers.push('campaign-not-closed');
  for (const key of GATE_KEYS) {
    if (!campaign.gates[key]) blockers.push(`missing-gate:${key}`);
  }
  for (const key of ROLE_KEYS) {
    if (!campaign.human_roles[key]) blockers.push(`missing-human-role:${key}`);
  }
  if (incidents.some(incident => !incident.resolved)) blockers.push('unresolved-incident');
  if (incidents.some(incident => incident.severity === 'serious')) blockers.push('serious-incident-human-review');

  const scopeStates = campaign.scopes.map(scope => {
    const scopedRecords = records.filter(record => record.cohort === scope.cohort && record.feature === scope.feature);
    const scopedIncidentIds = new Set(scopedRecords.flatMap(record => record.incident_ids));
    const scopedIncidents = incidents.filter(incident => scopedIncidentIds.has(incident.incident_id));
    return {
      cohort: scope.cohort,
      feature: scope.feature,
      tasks: [...scope.task_ids],
      participants: new Set(scopedRecords.map(record => record.participant_id)).size,
      records: scopedRecords.length,
      incidents: scopedIncidents.length,
      serious_incidents: scopedIncidents.filter(incident => incident.severity === 'serious').length,
      unresolved_incidents: scopedIncidents.filter(incident => !incident.resolved).length,
    };
  });

  return Object.freeze({
    schema_version: '1.0',
    campaign_id: campaign.campaign_id,
    candidate_version: campaign.candidate_version,
    synthetic_only: campaign.synthetic_only,
    campaign_status: campaign.status,
    generated_from_pseudonymous_records: true,
    gate_state: blockers.length ? 'not-eligible-for-human-decision' : 'human-review-required',
    blockers,
    human_decision_required: true,
    automatic_verdict: null,
    permitted_human_verdicts: ['promote', 'revise', 'experimental', 'remove'],
    scope_states: scopeStates,
    summary,
  });
}

function formatMetric(value) {
  return value === null ? 'n/a' : String(value);
}

export function renderStudyReportMarkdown(report) {
  const lines = [
    `# Rapport M11 — ${report.campaign_id}`,
    '',
    `- Candidat : ${report.candidate_version}`,
    `- Données synthétiques : ${report.synthetic_only ? 'oui' : 'non'}`,
    `- État de campagne : ${report.campaign_status}`,
    `- État du gate : ${report.gate_state}`,
    `- Verdict automatique : aucun`,
    `- Décision humaine requise : oui`,
    '',
    '## Bloquants',
    '',
  ];
  if (report.blockers.length) {
    lines.push(...report.blockers.map(blocker => `- ${blocker}`));
  } else {
    lines.push('- aucun bloquant machine ; revue humaine toujours requise');
  }
  lines.push('', '## Résultats séparés par cohorte et fonction', '');
  for (const comparison of report.summary.comparisons) {
    lines.push(
      `### ${comparison.cohort} — ${comparison.feature}`,
      '',
      `- Δ réussite : ${formatMetric(comparison.success_rate_delta)}`,
      `- Δ erreurs moyennes : ${formatMetric(comparison.mean_errors_delta)}`,
      `- Δ durée médiane (ms) : ${formatMetric(comparison.median_duration_ms_delta)}`,
      `- Δ compréhension : ${formatMetric(comparison.comprehension_rate_delta)}`,
      `- Δ abandon : ${formatMetric(comparison.abandonment_rate_delta)}`,
      `- changement de fatigue : ${formatMetric(comparison.mean_fatigue_delta_change)}`,
      `- changement d’inconfort : ${formatMetric(comparison.mean_discomfort_delta_change)}`,
      '',
    );
  }
  lines.push(
    '## Limite de décision',
    '',
    'Ce rapport ne recommande et ne produit aucun verdict. Une personne responsable doit examiner les résultats, les incidents, les limites qualitatives et les gates, puis enregistrer une décision bornée par cohorte et fonction.',
    '',
  );
  return lines.join('\n');
}

export async function loadStudyCampaignData(paths = defaultPaths) {
  const [campaignSource, recordSource, incidentSource] = await Promise.all([
    readFile(paths.campaign, 'utf8'),
    readFile(paths.records, 'utf8'),
    readFile(paths.incidents, 'utf8'),
  ]);
  return {
    campaign: JSON.parse(campaignSource),
    records: parseJsonLines(recordSource, path.basename(paths.records)),
    incidents: parseJsonLines(incidentSource, path.basename(paths.incidents)),
  };
}

function parseArguments(argv) {
  const options = {
    ...defaultPaths,
    format: 'markdown',
    output: null,
  };
  for (let index = 0; index < argv.length; index += 1) {
    const argument = argv[index];
    if (!['--campaign', '--records', '--incidents', '--format', '--output'].includes(argument)) {
      throw new Error(`Unknown argument: ${argument}.`);
    }
    const value = argv[index + 1];
    if (!value) throw new Error(`${argument} requires a value.`);
    index += 1;
    if (argument === '--format') {
      if (!['json', 'markdown'].includes(value)) throw new Error('--format must be json or markdown.');
      options.format = value;
    } else if (argument === '--output') {
      options.output = path.resolve(value);
    } else {
      options[argument.slice(2)] = path.resolve(value);
    }
  }
  return options;
}

const invokedPath = process.argv[1] ? pathToFileURL(path.resolve(process.argv[1])).href : '';
if (import.meta.url === invokedPath) {
  const options = parseArguments(process.argv.slice(2));
  const data = await loadStudyCampaignData(options);
  const report = buildStudyReport(data.campaign, data.records, data.incidents);
  const output = options.format === 'json'
    ? `${JSON.stringify(report, null, 2)}\n`
    : renderStudyReportMarkdown(report);
  if (options.output) {
    await writeFile(options.output, output, 'utf8');
  } else {
    process.stdout.write(output);
  }
}
