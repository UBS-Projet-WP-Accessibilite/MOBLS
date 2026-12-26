export const FRENCH_ONLY_FEATURES = Object.freeze(new Set(['braille-contracte']));

export function documentLanguage(document) {
  return String(document?.documentElement?.lang || '').trim().toLowerCase().replace(/_/g, '-');
}

export function isFrenchDocument(document) {
  const language = documentLanguage(document);
  return language === 'fr' || language.startsWith('fr-');
}

export function allowsAutomaticFeature(document, key) {
  return !FRENCH_ONLY_FEATURES.has(String(key)) || isFrenchDocument(document);
}

export function filterAutomaticFeatureState(state, document) {
  const filtered = { ...(state && typeof state === 'object' ? state : {}) };
  Object.keys(filtered).forEach(key => {
    if (!allowsAutomaticFeature(document, key)) delete filtered[key];
  });
  return filtered;
}
