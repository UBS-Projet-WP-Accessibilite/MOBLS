export const DEFAULT_CONTENT_SELECTOR = 'body';

const WIDGET_SELECTOR = '#a11y-widget-root';
const EXEMPT_SELECTOR = '[data-a11y-exempt]';

function getDefaultDocument() {
  return typeof globalThis.document === 'object' ? globalThis.document : null;
}

function normalizeOptions(options, selector) {
  if (options && typeof options.querySelector === 'function') {
    return {
      document: options,
      selector: normalizeSelector(selector),
      strict: false,
    };
  }

  return {
    document: options?.document ?? getDefaultDocument(),
    selector: normalizeSelector(options?.selector),
    strict: options?.strict === true,
  };
}

function normalizeSelector(selector) {
  return typeof selector === 'string' && selector.trim()
    ? selector.trim()
    : DEFAULT_CONTENT_SELECTOR;
}

/**
 * Resolves and queries the page area that accessibility modules may modify.
 */
export class ContentScope {
  #document;

  #selector;

  #strict;

  constructor(options = {}, selector = undefined) {
    const normalized = normalizeOptions(options, selector);
    this.#document = normalized.document;
    this.#selector = normalized.selector;
    this.#strict = normalized.strict;
  }

  root() {
    if (!this.#document || typeof this.#document.querySelector !== 'function') {
      return null;
    }

    const root = this.#resolveRoot();

    return this.isExempt(root) ? null : root;
  }

  contains(element) {
    const root = this.root();
    return Boolean(root && element && (root === element || root.contains?.(element)) && !this.isExempt(element));
  }

  queryAll(selector) {
    if (typeof selector !== 'string' || selector.length === 0) {
      throw new TypeError('Query selector must be a non-empty string.');
    }

    const root = this.root();

    if (!root || typeof root.querySelectorAll !== 'function') {
      return [];
    }

    return Array.from(root.querySelectorAll(selector)).filter(
      (element) => !this.isExempt(element),
    );
  }

  isExempt(element) {
    if (!element) {
      return false;
    }

    if (typeof element.closest === 'function') {
      try {
        return Boolean(
          element.closest(WIDGET_SELECTOR) || element.closest(EXEMPT_SELECTOR),
        );
      } catch {
        // Fall through to direct matching for lightweight or defensive DOM use.
      }
    }

    if (typeof element.matches === 'function') {
      try {
        return element.matches(WIDGET_SELECTOR) || element.matches(EXEMPT_SELECTOR);
      } catch {
        return false;
      }
    }

    return false;
  }

  #queryRoot(selector) {
    try {
      return this.#document.querySelector(selector);
    } catch {
      return null;
    }
  }

  #resolveRoot() {
    if (!this.#strict || this.#selector === DEFAULT_CONTENT_SELECTOR) {
      return this.#queryRoot(this.#selector)
        ?? (this.#selector === DEFAULT_CONTENT_SELECTOR ? null : this.#queryRoot(DEFAULT_CONTENT_SELECTOR));
    }
    try {
      const matches = Array.from(this.#document.querySelectorAll(this.#selector));
      return matches.length === 1 ? matches[0] : null;
    } catch {
      return null;
    }
  }
}

export default ContentScope;
