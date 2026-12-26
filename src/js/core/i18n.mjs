function isCatalogue(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function normalizeCatalogues(serverOrOptions, fallbackCatalogue) {
  if (
    isCatalogue(serverOrOptions) &&
    (Object.hasOwn(serverOrOptions, 'catalogue') ||
      Object.hasOwn(serverOrOptions, 'serverCatalogue') ||
      Object.hasOwn(serverOrOptions, 'fallback'))
  ) {
    return {
      server: serverOrOptions.catalogue ?? serverOrOptions.serverCatalogue ?? {},
      fallback: serverOrOptions.fallback ?? {},
    };
  }

  return {
    server: serverOrOptions ?? {},
    fallback: fallbackCatalogue ?? {},
  };
}

function catalogueValue(catalogue, key) {
  if (!isCatalogue(catalogue) || !Object.hasOwn(catalogue, key)) {
    return undefined;
  }

  const value = catalogue[key];
  return value === null || value === undefined ? undefined : String(value);
}

/**
 * Translator backed by strings localized by the server, then local fallbacks.
 */
export class I18n {
  #serverCatalogue;

  #fallbackCatalogue;

  constructor(serverOrOptions = {}, fallbackCatalogue = {}) {
    const catalogues = normalizeCatalogues(serverOrOptions, fallbackCatalogue);
    this.#serverCatalogue = isCatalogue(catalogues.server) ? catalogues.server : {};
    this.#fallbackCatalogue = isCatalogue(catalogues.fallback) ? catalogues.fallback : {};

    this.t = this.t.bind(this);
    this.has = this.has.bind(this);
  }

  has(key) {
    return catalogueValue(this.#serverCatalogue, key) !== undefined ||
      catalogueValue(this.#fallbackCatalogue, key) !== undefined;
  }

  t(key, fallback = undefined) {
    const serverValue = catalogueValue(this.#serverCatalogue, key);

    if (serverValue !== undefined) {
      return serverValue;
    }

    const fallbackValue = catalogueValue(this.#fallbackCatalogue, key);

    if (fallbackValue !== undefined) {
      return fallbackValue;
    }

    return fallback === undefined ? String(key) : String(fallback);
  }
}

export function createI18n(serverCatalogue = {}, fallbackCatalogue = {}) {
  return new I18n(serverCatalogue, fallbackCatalogue);
}

export default createI18n;
