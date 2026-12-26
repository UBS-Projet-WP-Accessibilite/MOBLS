import { FRENCH_ONLY_FEATURES } from './language-policy.mjs';

export const FEATURE_GROUPS = Object.freeze([
  'vision',
  'reading',
  'movement-engine',
  'audio',
  'braille',
  'structure-glossary',
]);

const SYNONYMS = [
  [['mal aux yeux', 'fatigue visuelle', 'trop lumineux'], ['migraine', 'luminosite', 'contraste']],
  [['lecture difficile', 'ligne perdue', 'texte trop petit'], ['guide de lecture', 'dyslexie', 'espacement']],
  [['je veux ecouter', 'ecouter', 'voix'], ['audio', 'lecture audio', 'synthese vocale', 'tts']],
  [['curseur invisible', 'clic difficile'], ['curseur', 'navigation', 'boutons']],
  [['flash', 'animation', 'gif', 'parallax'], ['mouvement', 'epilepsie']],
  [['braille', 'plage braille'], ['braille visuel', 'unicode']],
  [['daltonisme', 'couleurs confuses'], ['daltonisme', 'vision', 'contraste']],
  [['plan de page', 'titres', 'sommaire'], ['structure de page', 'reperes', 'guide de lecture']],
];

export function normalizeSearchText(value) {
  if (typeof value !== 'string') {
    return '';
  }
  const normalized = typeof value.normalize === 'function' ? value.normalize('NFD') : value;
  return normalized.replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
}

export function resolveFeatureGroup(feature, section = {}) {
  const value = normalizeSearchText([
    feature?.slug,
    feature?.template,
    section.id,
    section.slug,
    section.title,
  ].filter(Boolean).join(' '));

  if (/braille/.test(value)) return 'braille';
  if (/page-structure|glossary|glossaire|structure de page/.test(value)) return 'structure-glossary';
  if (/audio|audition|text-to-speech|tts|lecture vocale/.test(value)) return 'audio';
  if (/mouvement|epilep|moteur|navigation|curseur|bouton/.test(value)) return 'movement-engine';
  if (/lecture|reading|dyslex|cognitif|syllab/.test(value)) return 'reading';
  return 'vision';
}

function collectScalars(value, target) {
  if (!value || typeof value !== 'object') return;
  Object.values(value).forEach((entry) => {
    if (['string', 'number', 'boolean'].includes(typeof entry)) target.push(String(entry));
  });
}

function searchNeedles(query) {
  const normalized = normalizeSearchText(query);
  if (!normalized) return [];
  const needles = [normalized];
  SYNONYMS.forEach(([terms, targets]) => {
    if (terms.some((term) => normalized.includes(normalizeSearchText(term)) || normalizeSearchText(term).includes(normalized))) {
      targets.map(normalizeSearchText).forEach((target) => {
        if (!needles.includes(target)) needles.push(target);
      });
    }
  });
  return needles;
}

function tokenize(value) {
  return normalizeSearchText(value).split(/[^a-z0-9]+/).filter(Boolean);
}

function allowedDistance(length) {
  if (length < 4) return 0;
  if (length < 8) return 1;
  return 2;
}

function boundedDistance(left, right, limit) {
  if (Math.abs(left.length - right.length) > limit) return limit + 1;
  let previous = Array.from({ length: right.length + 1 }, (_, index) => index);
  for (let leftIndex = 1; leftIndex <= left.length; leftIndex += 1) {
    const current = [leftIndex];
    let rowMinimum = current[0];
    for (let rightIndex = 1; rightIndex <= right.length; rightIndex += 1) {
      current[rightIndex] = Math.min(
        current[rightIndex - 1] + 1,
        previous[rightIndex] + 1,
        previous[rightIndex - 1] + (left[leftIndex - 1] === right[rightIndex - 1] ? 0 : 1),
      );
      rowMinimum = Math.min(rowMinimum, current[rightIndex]);
    }
    if (rowMinimum > limit) return limit + 1;
    previous = current;
  }
  return previous[right.length];
}

function tokenScore(queryToken, candidateToken) {
  if (candidateToken === queryToken) return 620;
  if (candidateToken.startsWith(queryToken)) return 540;
  if (queryToken.length >= 4 && candidateToken.includes(queryToken)) return 470;
  const limit = allowedDistance(queryToken.length);
  if (!limit) return 0;
  const distance = boundedDistance(queryToken, candidateToken, limit);
  return distance <= limit ? 390 - (distance * 45) : 0;
}

function scoreDescriptor(descriptor, needle, synonym = false) {
  const label = normalizeSearchText(descriptor.label);
  const queryTokens = tokenize(needle);
  if (!queryTokens.length) return 0;
  let score = 0;
  if (label === needle) score = 1000;
  else if (label.startsWith(needle)) score = 900;
  else if (descriptor.searchText.includes(needle)) score = 740;

  const candidateTokens = tokenize(descriptor.searchText);
  const tokenScores = queryTokens.map((queryToken) => (
    Math.max(0, ...candidateTokens.map((candidateToken) => tokenScore(queryToken, candidateToken)))
  ));
  if (tokenScores.some((value) => value === 0)) return score;
  score = Math.max(score, Math.min(...tokenScores) + Math.min(120, (queryTokens.length - 1) * 35));
  return synonym ? score - 90 : score;
}

export function createFeatureSearchModel(sections = []) {
  const descriptors = [];
  const seen = new Set();
  const addFeature = (feature, section) => {
    const key = typeof feature?.slug === 'string' ? feature.slug : '';
    const label = typeof feature?.label === 'string' ? feature.label : '';
    if (!key || !label || seen.has(key)) return;
    seen.add(key);
    const text = [key, label, feature.hint, section.id, section.slug, section.title];
    collectScalars(feature.settings, text);
    descriptors.push(Object.freeze({
      key,
      label,
      rawFeature: feature,
      group: resolveFeatureGroup(feature, section),
      sectionId: section.id || '',
      sectionLabel: section.title || '',
      action: Object.freeze({ type: 'activate-feature', key }),
      language: FRENCH_ONLY_FEATURES.has(key) ? 'fr' : '',
      searchText: normalizeSearchText(text.filter(Boolean).join(' ')),
    }));
  };

  sections.forEach((section) => {
    (Array.isArray(section?.features) ? section.features : []).forEach((feature) => {
      if (Array.isArray(feature?.children) && feature.children.length) {
        addFeature(feature, section);
        feature.children.forEach((child) => addFeature(child, section));
      } else {
        addFeature(feature, section);
      }
    });
  });

  return Object.freeze({
    all: () => descriptors.slice(),
    get: (key) => descriptors.find((descriptor) => descriptor.key === key) ?? null,
    getRawFeature: (key) => descriptors.find((descriptor) => descriptor.key === key)?.rawFeature ?? null,
    search(query) {
      const needles = searchNeedles(query);
      if (!needles.length) return [];
      return descriptors
        .map((descriptor, index) => ({
          descriptor,
          index,
          score: Math.max(...needles.map((needle, needleIndex) => (
            scoreDescriptor(descriptor, needle, needleIndex > 0)
          ))),
        }))
        .filter(({ score }) => score >= 345)
        .sort((left, right) => right.score - left.score || left.index - right.index)
        .slice(0, 20)
        .map(({ descriptor }) => descriptor);
    },
  });
}
