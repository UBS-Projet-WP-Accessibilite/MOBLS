import { createI18n } from '../core/i18n.mjs';

export const DEFAULT_RUNTIME_STRINGS = Object.freeze({
  loading: '',
  ready: '',
  error: '',
});

export function readRuntimeConfig(configElement) {
  if (!configElement) {
    return {};
  }

  try {
    const parsed = JSON.parse(configElement.textContent || '{}');
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed)
      ? parsed
      : {};
  } catch {
    return {};
  }
}

export function createRuntimeI18n(config = {}) {
  return createI18n(config.strings ?? {}, DEFAULT_RUNTIME_STRINGS);
}
