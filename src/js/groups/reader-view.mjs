export const READER_VIEW_SLUGS = Object.freeze({
  textOnly: 'lecture-texte-seul',
  hideMedia: 'lecture-masquer-images',
  reduceDistractions: 'cognitif-reduire-distractions',
});

const MEDIA_SELECTOR = 'img, picture, video, svg';
const INTERACTIVE_SELECTOR = [
  'a[href]',
  'button',
  'label',
  'input',
  'select',
  'textarea',
  '[contenteditable]:not([contenteditable="false"])',
  '[role="button"]',
  '[role="link"]',
  '[role="menuitem"]',
  '[role="switch"]',
  '[role="checkbox"]',
  '[role="radio"]',
  '[role="tab"]',
  '[tabindex]:not([tabindex="-1"])',
  '[usemap]',
].join(',');

export function normalizeReaderViewState(value = {}) {
  return Object.freeze({
    textOnly: Boolean(value.textOnly),
    hideMedia: Boolean(value.hideMedia),
    reduceDistractions: Boolean(value.reduceDistractions),
  });
}

function append(document, parent, tag, className = '', text = '') {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  parent.appendChild(node);
  return node;
}

function insertAfter(node, sibling) {
  const parent = node?.parentNode;
  if (!parent) return false;
  parent.insertBefore(sibling, node.nextSibling || null);
  return true;
}

function format(template, values) {
  return String(template || '').replace(/\{(\w+)\}/g, (match, key) => values[key] ?? match);
}

export function initializeReaderView(scope) {
  const { document, window, toolkit } = scope;
  const records = new Map();
  const cleanups = new Set();
  let state = normalizeReaderViewState();
  let observer = null;
  let restoreFrame = null;
  let cleaned = false;
  let copy = {
    reveal: 'Show hidden visual: {label}',
    hide: 'Hide visual again: {label}',
    hidden: 'A visual is hidden in this reading view.',
    unknown: 'visual content',
  };

  function contentRoot() {
    return toolkit?.root?.() || scope.contentScope?.root?.() || null;
  }

  function isExempt(node) {
    return Boolean(
      toolkit?.isExempt?.(node)
      || node?.closest?.('[data-a11y-exempt], #a11y-widget-root, #wpadminbar'),
    );
  }

  function mediaTarget(node) {
    if (!node) return null;
    return node.matches?.('img') && node.closest?.('picture') ? node.closest('picture') : node;
  }

  function isInteractiveMedia(node) {
    const active = document.activeElement;
    return Boolean(
      node?.matches?.(INTERACTIVE_SELECTOR)
      || node?.closest?.(INTERACTIVE_SELECTOR)
      || node?.querySelector?.(INTERACTIVE_SELECTOR)
      || node === active
      || node?.contains?.(active),
    );
  }

  function mediaLabel(node) {
    const image = node.matches?.('img') ? node : node.querySelector?.('img');
    const figure = node.closest?.('figure');
    const caption = figure?.querySelector?.('figcaption')?.textContent?.trim();
    return (
      image?.getAttribute?.('alt')?.trim()
      || node.getAttribute?.('aria-label')?.trim()
      || node.getAttribute?.('title')?.trim()
      || caption
      || copy.unknown
    );
  }

  function setRecordVisibility(record, revealed) {
    record.revealed = Boolean(revealed);
    record.node.classList?.toggle?.('a11y-reader-media-hidden', !record.revealed);
    const label = mediaLabel(record.node);
    record.button.textContent = record.revealed
      ? format(copy.hide, { label })
      : format(copy.reveal, { label });
    record.button.setAttribute?.('aria-pressed', record.revealed ? 'true' : 'false');
    record.summary.textContent = copy.hidden;
    record.summary.hidden = record.revealed;
    record.placeholder.classList?.toggle?.('is-revealed', record.revealed);
  }

  function createRecord(node) {
    if (!node || records.has(node) || isExempt(node) || isInteractiveMedia(node)) return null;
    const placeholder = document.createElement('div');
    placeholder.className = 'a11y-reader-media-placeholder';
    placeholder.setAttribute('data-a11y-reader-owned', 'media-placeholder');
    const summary = append(document, placeholder, 'p', 'a11y-reader-media-placeholder__summary', copy.hidden);
    const button = append(document, placeholder, 'button', 'a11y-reader-media-placeholder__toggle');
    button.type = 'button';
    const record = {
      node,
      placeholder,
      summary,
      button,
      revealed: false,
      addedClass: !node.classList?.contains?.('a11y-reader-media-hidden'),
    };
    const toggle = () => setRecordVisibility(record, !record.revealed);
    button.addEventListener?.('click', toggle);
    record.cleanup = () => button.removeEventListener?.('click', toggle);
    if (!insertAfter(node, placeholder)) {
      record.cleanup();
      return null;
    }
    records.set(node, record);
    setRecordVisibility(record, false);
    return record;
  }

  function restoreRecord(record) {
    record.cleanup?.();
    if (record.addedClass) record.node.classList?.remove?.('a11y-reader-media-hidden');
    record.placeholder.remove?.();
    records.delete(record.node);
  }

  function restoreAllMedia() {
    [...records.values()].forEach(restoreRecord);
  }

  function discoverMedia(root = contentRoot()) {
    if (!root || (!state.textOnly && !state.hideMedia)) return;
    const candidates = [];
    if (root.matches?.(MEDIA_SELECTOR)) candidates.push(root);
    candidates.push(...Array.from(root.querySelectorAll?.(MEDIA_SELECTOR) || []));
    const seen = new Set();
    candidates.forEach((candidate) => {
      const target = mediaTarget(candidate);
      if (!target || seen.has(target)) return;
      seen.add(target);
      createRecord(target);
    });
  }

  function topAnchor(root) {
    const candidates = Array.from(root?.querySelectorAll?.(
      'h1, h2, h3, h4, h5, h6, p, li, form, table, [role="status"], [aria-live]',
    ) || []);
    return candidates.find((node) => {
      const rect = node.getBoundingClientRect?.();
      return rect && rect.bottom >= 0;
    }) || null;
  }

  function preservePosition(mutator) {
    const root = contentRoot();
    const anchor = topAnchor(root);
    const beforeTop = anchor?.getBoundingClientRect?.().top;
    const x = Number(window.scrollX || 0);
    const y = Number(window.scrollY || 0);
    mutator();
    if (restoreFrame !== null) window.cancelAnimationFrame?.(restoreFrame);
    const restore = () => {
      restoreFrame = null;
      if (anchor?.isConnected && Number.isFinite(beforeTop)) {
        const afterTop = anchor.getBoundingClientRect?.().top;
        if (Number.isFinite(afterTop)) {
          window.scrollBy?.(0, afterTop - beforeTop);
          return;
        }
      }
      window.scrollTo?.(x, y);
    };
    if (typeof window.requestAnimationFrame === 'function') {
      restoreFrame = window.requestAnimationFrame(restore);
    } else {
      restore();
    }
  }

  function syncObserver() {
    const root = contentRoot();
    const Observer = window.MutationObserver;
    if ((!state.textOnly && !state.hideMedia) || !root || !Observer) {
      observer?.disconnect?.();
      observer = null;
      return;
    }
    if (observer) return;
    observer = new Observer((mutations) => {
      [...records.values()].forEach((record) => {
        if (!record.node?.isConnected || isExempt(record.node) || isInteractiveMedia(record.node)) {
          restoreRecord(record);
        }
      });
      mutations.forEach((mutation) => {
        Array.from(mutation.addedNodes || []).forEach((node) => {
          if (node?.nodeType === 1) discoverMedia(node);
        });
      });
    });
    observer.observe?.(root, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['href', 'role', 'tabindex', 'contenteditable', 'data-a11y-exempt', 'usemap'],
    });
  }

  function apply() {
    preservePosition(() => {
      if (state.textOnly || state.hideMedia) discoverMedia();
      else restoreAllMedia();
      syncObserver();
    });
  }

  function setState(partial) {
    if (cleaned) return state;
    state = normalizeReaderViewState({ ...state, ...partial });
    apply();
    return state;
  }

  function updateCopy(settings) {
    if (!settings || typeof settings !== 'object') return;
    copy = {
      reveal: settings.reveal_label || copy.reveal,
      hide: settings.hide_label || copy.hide,
      hidden: settings.hidden_summary || copy.hidden,
      unknown: settings.unknown_media_label || copy.unknown,
    };
    records.forEach((record) => setRecordVisibility(record, record.revealed));
  }

  function createCard(feature) {
    if (cleaned || !feature?.slug) return null;
    updateCopy(feature.settings);
    const article = document.createElement('article');
    article.className = 'a11y-card a11y-card--reader-view';
    article.setAttribute('data-role', 'feature-card');
    const meta = append(document, article, 'div', 'meta');
    meta.setAttribute('data-role', 'feature-meta');
    append(document, meta, 'span', 'label', feature.label || '');
    if (feature.hint) append(document, meta, 'span', 'hint', feature.hint);
    const label = append(document, article, 'label', 'a11y-switch');
    label.setAttribute('data-role', 'feature-switch');
    const input = append(document, label, 'input');
    input.type = 'checkbox';
    input.dataset.feature = feature.slug;
    input.setAttribute('data-role', 'feature-input');
    input.setAttribute('aria-label', feature.aria_label || feature.label || '');
    append(document, label, 'span', 'track');
    append(document, label, 'span', 'thumb');
    const onChange = () => scope.set?.(feature.slug, input.checked);
    input.addEventListener?.('change', onChange);
    cleanups.add(() => input.removeEventListener?.('change', onChange));
    return article;
  }

  Object.values(READER_VIEW_SLUGS).forEach((slug) => {
    updateCopy(scope.searchModel?.getRawFeature?.(slug)?.settings);
  });
  scope.registerFeatureFactory?.('reader-view-toggle', createCard);
  scope.registerFeature?.(READER_VIEW_SLUGS.textOnly, (on) => setState({ textOnly: on }));
  scope.registerFeature?.(READER_VIEW_SLUGS.hideMedia, (on) => setState({ hideMedia: on }));
  scope.registerFeature?.(
    READER_VIEW_SLUGS.reduceDistractions,
    (on) => setState({ reduceDistractions: on }),
  );

  function cleanup() {
    if (cleaned) return;
    cleaned = true;
    observer?.disconnect?.();
    observer = null;
    if (restoreFrame !== null) window.cancelAnimationFrame?.(restoreFrame);
    restoreFrame = null;
    restoreAllMedia();
    cleanups.forEach((off) => off());
    cleanups.clear();
  }

  scope.onCleanup?.(cleanup);
  return Object.freeze({
    setState,
    refresh: apply,
    cleanup,
    getState: () => ({ ...state, hiddenMedia: records.size }),
  });
}

export default initializeReaderView;
