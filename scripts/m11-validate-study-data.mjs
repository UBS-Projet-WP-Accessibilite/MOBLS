import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const recordPath = path.join(root, 'docs', 'M11_SYNTHETIC_STUDY_RECORDS_2026.jsonl');
const incidentPath = path.join(root, 'docs', 'M11_SYNTHETIC_INCIDENTS_2026.jsonl');

const COHORTS = new Set(['reading-dyslexia', 'low-vision', 'motion-sensitivity', 'motor', 'braille', 'aac']);
const FEATURES = new Set(['reading-layout', 'speech-tracking', 'reader-view', 'motion-reduction', 'color-distinction', 'control-sizing', 'braille-external', 'aac-author-metadata']);
const CONDITIONS = new Set(['original', 'adapted']);
const BROWSERS = new Set(['chrome', 'edge', 'firefox', 'safari', 'other']);
const OPERATING_SYSTEMS = new Set(['windows', 'macos', 'ios', 'android', 'linux', 'other']);
const ASSISTIVE_TECHNOLOGIES = new Set(['none', 'screen-reader', 'magnifier', 'switch', 'voice-input', 'aac', 'braille-display', 'other']);
const INPUTS = new Set(['keyboard', 'touch', 'pointer', 'switch', 'voice', 'mixed', 'other']);
const INCIDENT_TYPES = new Set(['safety', 'accessibility', 'privacy', 'protocol']);
const INCIDENT_SEVERITIES = new Set(['minor', 'moderate', 'serious']);
const INCIDENT_ACTIONS = new Set(['pause', 'stop-task', 'stop-session', 'escalate']);
const FORBIDDEN_KEYS = /^(?:name|full_name|email|phone|address|ip|ip_address|birth_date|diagnosis|medical_notes?|free_text|verbatim)$/i;

export function parseJsonLines(source, label) {
  return String(source)
    .split(/\r?\n/)
    .map(line => line.trim())
    .filter(Boolean)
    .map((line, index) => {
      try {
        return JSON.parse(line);
      } catch (error) {
        throw new Error(`${label}:${index + 1}: invalid JSON: ${error.message}`);
      }
    });
}

function assertRange(value, minimum, maximum, label) {
  if (!Number.isInteger(value) || value < minimum || value > maximum) {
    throw new Error(`${label} must be an integer from ${minimum} to ${maximum}.`);
  }
}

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

function assertIsoDate(value, label) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value || '')) throw new Error(`${label} must be an ISO date.`);
  const parsed = new Date(`${value}T00:00:00Z`);
  if (Number.isNaN(parsed.valueOf()) || parsed.toISOString().slice(0, 10) !== value) {
    throw new Error(`${label} must be a real calendar date.`);
  }
}

function inspectForbiddenKeys(value, location = 'record') {
  if (!value || typeof value !== 'object') return;
  for (const [key, child] of Object.entries(value)) {
    if (FORBIDDEN_KEYS.test(key)) throw new Error(`${location}.${key} is forbidden in the analytical dataset.`);
    inspectForbiddenKeys(child, `${location}.${key}`);
  }
}

function validateRecord(record, index) {
  const label = `record ${index + 1}`;
  inspectForbiddenKeys(record, label);
  assertExactKeys(record, [
    'schema_version',
    'record_id',
    'participant_id',
    'study_day',
    'consent_confirmed',
    'cohort',
    'feature',
    'task_id',
    'condition',
    'order',
    'environment',
    'outcomes',
    'self_report',
    'incident_ids',
  ], label);
  if (record.schema_version !== '1.0') throw new Error(`${label}: unsupported schema_version.`);
  if (!/^R\d{4}$/.test(record.record_id || '')) throw new Error(`${label}: invalid record_id.`);
  if (!/^P\d{3}$/.test(record.participant_id || '')) throw new Error(`${label}: invalid participant_id.`);
  assertIsoDate(record.study_day, `${label}.study_day`);
  if (record.consent_confirmed !== true) throw new Error(`${label}: consent must be confirmed before measurement.`);
  if (!COHORTS.has(record.cohort)) throw new Error(`${label}: invalid cohort.`);
  if (!FEATURES.has(record.feature)) throw new Error(`${label}: invalid feature.`);
  if (!/^[a-z0-9-]{3,40}$/.test(record.task_id || '')) throw new Error(`${label}: invalid task_id.`);
  if (!CONDITIONS.has(record.condition)) throw new Error(`${label}: invalid condition.`);
  assertRange(record.order, 1, 8, `${label}.order`);

  const environment = record.environment;
  assertExactKeys(environment, [
    'browser',
    'browser_version',
    'os',
    'at_kind',
    'at_version',
    'zoom_percent',
    'input',
  ], `${label}.environment`);
  if (!BROWSERS.has(environment.browser)) throw new Error(`${label}.environment.browser is invalid.`);
  if (!/^\d+(?:\.\d+){0,3}$/.test(environment.browser_version || '')) throw new Error(`${label}.environment.browser_version is invalid.`);
  if (!OPERATING_SYSTEMS.has(environment.os)) throw new Error(`${label}.environment.os is invalid.`);
  if (!ASSISTIVE_TECHNOLOGIES.has(environment.at_kind)) throw new Error(`${label}.environment.at_kind is invalid.`);
  if (
    environment.at_version !== null
    && (typeof environment.at_version !== 'string' || environment.at_version.length > 30)
  ) {
    throw new Error(`${label}.environment.at_version is invalid.`);
  }
  assertRange(environment.zoom_percent, 50, 800, `${label}.environment.zoom_percent`);
  if (!INPUTS.has(environment.input)) throw new Error(`${label}.environment.input is invalid.`);

  const outcomes = record.outcomes;
  assertExactKeys(outcomes, [
    'success',
    'errors',
    'duration_ms',
    'comprehension_correct',
    'comprehension_total',
    'abandoned',
  ], `${label}.outcomes`);
  if (typeof outcomes.success !== 'boolean' || typeof outcomes.abandoned !== 'boolean') throw new Error(`${label}: invalid outcome flags.`);
  assertRange(outcomes.errors, 0, 100, `${label}.outcomes.errors`);
  if (outcomes.duration_ms !== null) assertRange(outcomes.duration_ms, 0, 7200000, `${label}.outcomes.duration_ms`);
  assertRange(outcomes.comprehension_correct, 0, 100, `${label}.outcomes.comprehension_correct`);
  assertRange(outcomes.comprehension_total, 0, 100, `${label}.outcomes.comprehension_total`);
  if (outcomes.comprehension_correct > outcomes.comprehension_total) throw new Error(`${label}: comprehension exceeds total.`);

  const report = record.self_report;
  assertExactKeys(report, [
    'preference',
    'fatigue_before',
    'fatigue_after',
    'discomfort_before',
    'discomfort_after',
  ], `${label}.self_report`);
  if (report.preference !== null) assertRange(report.preference, 1, 5, `${label}.self_report.preference`);
  for (const key of ['fatigue_before', 'fatigue_after', 'discomfort_before', 'discomfort_after']) {
    assertRange(report[key], 0, 10, `${label}.self_report.${key}`);
  }
  if (!Array.isArray(record.incident_ids) || record.incident_ids.some(id => !/^I\d{4}$/.test(id))) {
    throw new Error(`${label}: invalid incident_ids.`);
  }
  if (new Set(record.incident_ids).size !== record.incident_ids.length) {
    throw new Error(`${label}: duplicate incident_ids.`);
  }
}

function validateIncident(incident, index) {
  const label = `incident ${index + 1}`;
  inspectForbiddenKeys(incident, label);
  assertExactKeys(incident, [
    'schema_version',
    'incident_id',
    'participant_id',
    'study_day',
    'cohort',
    'feature',
    'task_id',
    'condition',
    'type',
    'severity',
    'action',
    'resolved',
  ], label);
  if (incident.schema_version !== '1.0') throw new Error(`${label}: unsupported schema_version.`);
  if (!/^I\d{4}$/.test(incident.incident_id || '')) throw new Error(`${label}: invalid incident_id.`);
  if (!/^P\d{3}$/.test(incident.participant_id || '')) throw new Error(`${label}: invalid participant_id.`);
  assertIsoDate(incident.study_day, `${label}.study_day`);
  if (!COHORTS.has(incident.cohort) || !FEATURES.has(incident.feature) || !CONDITIONS.has(incident.condition)) {
    throw new Error(`${label}: invalid cohort, feature or condition.`);
  }
  if (!/^[a-z0-9-]{3,40}$/.test(incident.task_id || '')) throw new Error(`${label}: invalid task_id.`);
  if (!INCIDENT_TYPES.has(incident.type)) throw new Error(`${label}: invalid type.`);
  if (!INCIDENT_SEVERITIES.has(incident.severity)) throw new Error(`${label}: invalid severity.`);
  if (!INCIDENT_ACTIONS.has(incident.action)) throw new Error(`${label}: invalid action.`);
  if (typeof incident.resolved !== 'boolean') throw new Error(`${label}: invalid resolved flag.`);
}

function mean(values) {
  if (!values.length) return null;
  return Number((values.reduce((total, value) => total + value, 0) / values.length).toFixed(4));
}

function median(values) {
  if (!values.length) return null;
  const sorted = [...values].sort((left, right) => left - right);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
}

function summarizeGroup(records, incidentIds) {
  const comprehensionTotal = records.reduce((total, record) => total + record.outcomes.comprehension_total, 0);
  const comprehensionCorrect = records.reduce((total, record) => total + record.outcomes.comprehension_correct, 0);
  const preferences = records.map(record => record.self_report.preference).filter(value => value !== null);
  return {
    records: records.length,
    participants: new Set(records.map(record => record.participant_id)).size,
    success_rate: mean(records.map(record => Number(record.outcomes.success))),
    mean_errors: mean(records.map(record => record.outcomes.errors)),
    median_duration_ms: median(records.map(record => record.outcomes.duration_ms).filter(value => value !== null)),
    comprehension_rate: comprehensionTotal ? Number((comprehensionCorrect / comprehensionTotal).toFixed(4)) : null,
    abandonment_rate: mean(records.map(record => Number(record.outcomes.abandoned))),
    mean_fatigue_delta: mean(records.map(record => record.self_report.fatigue_after - record.self_report.fatigue_before)),
    mean_discomfort_delta: mean(records.map(record => record.self_report.discomfort_after - record.self_report.discomfort_before)),
    mean_preference: mean(preferences),
    incident_count: new Set(records.flatMap(record => record.incident_ids).filter(id => incidentIds.has(id))).size,
  };
}

export function validateAndSummarize(records, incidents, options = {}) {
  if (!Array.isArray(records) || !records.length) throw new Error('At least one record is required.');
  if (!Array.isArray(incidents)) throw new Error('Incidents must be an array.');
  records.forEach(validateRecord);
  incidents.forEach(validateIncident);

  const recordIds = new Set();
  const participantCohorts = new Map();
  for (const record of records) {
    if (recordIds.has(record.record_id)) throw new Error(`Duplicate record_id: ${record.record_id}.`);
    recordIds.add(record.record_id);
    const previousCohort = participantCohorts.get(record.participant_id);
    if (previousCohort && previousCohort !== record.cohort) throw new Error(`${record.participant_id} spans multiple cohorts.`);
    participantCohorts.set(record.participant_id, record.cohort);
  }

  const incidentMap = new Map();
  for (const incident of incidents) {
    if (incidentMap.has(incident.incident_id)) throw new Error(`Duplicate incident_id: ${incident.incident_id}.`);
    incidentMap.set(incident.incident_id, incident);
  }
  const referencedIncidentIds = new Set();
  for (const record of records) {
    for (const incidentId of record.incident_ids) {
      const incident = incidentMap.get(incidentId);
      if (!incident) throw new Error(`Unknown incident reference: ${incidentId}.`);
      if (
        incident.participant_id !== record.participant_id
        || incident.cohort !== record.cohort
        || incident.feature !== record.feature
        || incident.task_id !== record.task_id
        || incident.condition !== record.condition
        || incident.study_day !== record.study_day
      ) {
        throw new Error(`Incident ${incidentId} does not match its task record.`);
      }
      referencedIncidentIds.add(incidentId);
    }
  }
  for (const incidentId of incidentMap.keys()) {
    if (!referencedIncidentIds.has(incidentId)) throw new Error(`Orphan incident: ${incidentId}.`);
  }

  const participantTasks = new Map();
  for (const record of records) {
    const key = `${record.participant_id}|${record.feature}|${record.task_id}`;
    if (!participantTasks.has(key)) participantTasks.set(key, []);
    participantTasks.get(key).push(record.condition);
  }
  for (const [key, conditions] of participantTasks) {
    if (
      conditions.length !== 2
      || new Set(conditions).size !== 2
      || !conditions.includes('original')
      || !conditions.includes('adapted')
    ) {
      throw new Error(`${key} must contain exactly one original and one adapted condition.`);
    }
  }

  const grouped = new Map();
  for (const record of records) {
    const key = `${record.cohort}|${record.feature}|${record.condition}`;
    if (!grouped.has(key)) grouped.set(key, []);
    grouped.get(key).push(record);
  }

  const groups = [...grouped]
    .sort(([left], [right]) => left.localeCompare(right, 'en'))
    .map(([key, groupRecords]) => {
      const [cohort, feature, condition] = key.split('|');
      return {
        cohort,
        feature,
        condition,
        ...summarizeGroup(groupRecords, new Set(incidentMap.keys())),
      };
    });

  const comparisons = [];
  const comparisonKeys = new Set(groups.map(group => `${group.cohort}|${group.feature}`));
  for (const key of [...comparisonKeys].sort((left, right) => left.localeCompare(right, 'en'))) {
    const [cohort, feature] = key.split('|');
    const original = groups.find(group => group.cohort === cohort && group.feature === feature && group.condition === 'original');
    const adapted = groups.find(group => group.cohort === cohort && group.feature === feature && group.condition === 'adapted');
    if (!original || !adapted) throw new Error(`${key} lacks a condition summary.`);
    const delta = metric => (
      original[metric] === null || adapted[metric] === null
        ? null
        : Number((adapted[metric] - original[metric]).toFixed(4))
    );
    comparisons.push({
      cohort,
      feature,
      success_rate_delta: delta('success_rate'),
      mean_errors_delta: delta('mean_errors'),
      median_duration_ms_delta: delta('median_duration_ms'),
      comprehension_rate_delta: delta('comprehension_rate'),
      abandonment_rate_delta: delta('abandonment_rate'),
      mean_fatigue_delta_change: delta('mean_fatigue_delta'),
      mean_discomfort_delta_change: delta('mean_discomfort_delta'),
      mean_preference_delta: delta('mean_preference'),
    });
  }

  return Object.freeze({
    schema_version: '1.0',
    synthetic_only: options.syntheticOnly ?? true,
    records: records.length,
    incidents: incidents.length,
    cohorts: [...new Set(records.map(record => record.cohort))].sort(),
    groups,
    comparisons,
    blocked_without_authorized_prototype: ['aac', 'braille'],
  });
}

export async function loadSyntheticStudyData() {
  const [recordSource, incidentSource] = await Promise.all([
    readFile(recordPath, 'utf8'),
    readFile(incidentPath, 'utf8'),
  ]);
  return {
    records: parseJsonLines(recordSource, path.basename(recordPath)),
    incidents: parseJsonLines(incidentSource, path.basename(incidentPath)),
  };
}

const invokedPath = process.argv[1] ? pathToFileURL(path.resolve(process.argv[1])).href : '';
if (import.meta.url === invokedPath) {
  const data = await loadSyntheticStudyData();
  console.log(JSON.stringify(validateAndSummarize(data.records, data.incidents), null, 2));
}
