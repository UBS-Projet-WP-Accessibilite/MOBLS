function text(value) {
  return typeof value === 'string' ? value.trim() : '';
}

function readLabelledBy(document, element) {
  const references = text(element?.getAttribute?.('aria-labelledby')).split(/\s+/).filter(Boolean);
  return references
    .map((id) => text(document?.getElementById?.(id)?.textContent))
    .filter(Boolean)
    .join(' ');
}

function readAssociatedLabel(document, element) {
  const id = text(element?.id);
  if (id && typeof document?.querySelectorAll === 'function') {
    const label = Array.from(document.querySelectorAll('label')).find(
      (candidate) => candidate?.htmlFor === id || candidate?.getAttribute?.('for') === id,
    );
    if (label) {
      return text(label.textContent);
    }
  }
  try {
    return text(element?.closest?.('label')?.textContent);
  } catch {
    return '';
  }
}

/**
 * Shared, dependency-light helpers passed to every lazy feature group.
 */
export function createGroupToolkit({
  document,
  contentScope,
  featureCatalog = null,
  idPrefix = 'a11y-group',
} = {}) {
  const cleanups = new Set();
  let sequence = 0;
  let cleaned = false;

  function uniqueId(suffix = 'item') {
    let candidate;
    do {
      sequence += 1;
      candidate = `${idPrefix}-${suffix}-${sequence}`;
    } while (document?.getElementById?.(candidate));
    return candidate;
  }

  function getRawFeature(key) {
    if (!featureCatalog) return null;
    if (typeof featureCatalog.getRawFeature === 'function') {
      return featureCatalog.getRawFeature(key);
    }
    const entry = typeof featureCatalog.get === 'function' ? featureCatalog.get(key) : null;
    return entry?.rawFeature ?? entry?.feature ?? entry ?? null;
  }

  function getFeatureSetting(key, setting, fallback = undefined) {
    const feature = getRawFeature(key);
    if (!feature || typeof feature !== 'object') return fallback;
    if (feature.settings && Object.hasOwn(feature.settings, setting)) {
      return feature.settings[setting];
    }
    return Object.hasOwn(feature, setting) ? feature[setting] : fallback;
  }

  function root() {
    return contentScope?.root?.() ?? null;
  }

  function queryAll(selector) {
    return contentScope?.queryAll?.(selector) ?? [];
  }

  function queryOne(selector) {
    return queryAll(selector)[0] ?? null;
  }

  function isExempt(element) {
    return Boolean(contentScope?.isExempt?.(element));
  }

  function getAccessibleName(element) {
    return readLabelledBy(document, element)
      || text(element?.getAttribute?.('aria-label'))
      || readAssociatedLabel(document, element)
      || text(element?.textContent);
  }

  function focusTarget(target) {
    if (!target || typeof target.focus !== 'function') return () => {};
    const hadTabindex = Boolean(target.hasAttribute?.('tabindex'));
    const originalTabindex = target.getAttribute?.('tabindex');
    if (!hadTabindex) target.setAttribute?.('tabindex', '-1');
    let active = true;
    const restore = () => {
      if (!active) return;
      active = false;
      target.removeEventListener?.('blur', restore);
      if (hadTabindex) target.setAttribute?.('tabindex', originalTabindex);
      else target.removeAttribute?.('tabindex');
      cleanups.delete(restore);
    };
    cleanups.add(restore);
    target.addEventListener?.('blur', restore, { once: true });
    target.focus({ preventScroll: true });
    target.scrollIntoView?.({ block: 'center', inline: 'nearest' });
    return restore;
  }

  function createElement(tagName, options = {}) {
    if (typeof document?.createElement !== 'function') {
      throw new Error('A DOM document is required to create group UI.');
    }
    const element = document.createElement(tagName);
    element.id = options.id || uniqueId(options.idSuffix || tagName);
    if (options.className) element.className = options.className;
    if (options.text) element.textContent = options.text;
    Object.entries(options.attributes ?? {}).forEach(([name, value]) => {
      if (value !== undefined && value !== null) element.setAttribute(name, String(value));
    });
    return element;
  }

  function createCard(options = {}) {
    return createElement('section', {
      idSuffix: 'card',
      className: 'a11y-feature-card',
      ...options,
    });
  }

  function createButton(options = {}) {
    return createElement('button', {
      idSuffix: 'button',
      ...options,
      attributes: { type: 'button', ...(options.attributes ?? {}) },
    });
  }

  function createLiveRegion(options = {}) {
    return createElement('div', {
      idSuffix: 'status',
      className: 'a11y-sr-only',
      ...options,
      attributes: { role: 'status', 'aria-live': 'polite', 'aria-atomic': 'true', ...(options.attributes ?? {}) },
    });
  }

  function cleanup() {
    if (cleaned) return;
    cleaned = true;
    cleanups.forEach((restore) => restore());
    cleanups.clear();
  }

  return Object.freeze({
    getRawFeature,
    getFeatureSetting,
    root,
    queryAll,
    queryOne,
    isExempt,
    getAccessibleName,
    focusTarget,
    createCard,
    createButton,
    createLiveRegion,
    uniqueId,
    cleanup,
  });
}

export default createGroupToolkit;
