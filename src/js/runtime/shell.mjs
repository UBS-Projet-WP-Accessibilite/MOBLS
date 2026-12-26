import { createShellControllers } from './shell-controllers.mjs';

const shellsByWindow = new WeakMap();
const FOCUSABLE = 'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';

export function initializeShell({ window, document, context, featureController = null, initialSectionId = '' }) {
  if (shellsByWindow.has(window)) return shellsByWindow.get(window);
  const { root, launcher, panel } = context.refs;
  const overlay = document.getElementById('a11y-overlay');
  const closeButtons = ['a11y-close', 'a11y-close2'].map(id => document.getElementById(id)).filter(Boolean);
  const searchInput = document.getElementById('a11y-search');
  const searchResults = document.querySelector('[data-role="search-results"]');
  const searchList = searchResults?.querySelector('[data-role="search-list"]') ?? null;
  const searchEmpty = searchResults?.querySelector('[data-role="search-empty"]') ?? null;
  const searchCount = searchResults?.querySelector('[data-role="search-count"]') ?? null;
  const searchBack = searchResults?.querySelector('[data-role="search-back"]') ?? null;
  const accordion = document.querySelector('[data-role="section-accordion"]');
  const structureToggle = document.getElementById('a11y-structure-toggle');
  const activeResetButton = document.getElementById('a11y-active-reset');
  const allPreferencesResetButton = document.getElementById('a11y-reset');
  const modal = root?.dataset?.backgroundMode !== 'interactive';
  const isolation = new Map();
  const cleanupCallbacks = new Set();
  let lastFocused = null;
  let previousOverflow = null;
  let cleaned = false;
  let resetBusy = false;
  let lastSearchQuery = '';
  let lastSearchResults = [];

  function listen(target, type, handler, options) {
    if (!target?.addEventListener) return;
    target.addEventListener(type, handler, options);
    cleanupCallbacks.add(() => target.removeEventListener?.(type, handler, options));
  }

  function isActuallyVisible(element) {
    for (let current = element; current; current = current.parentElement) {
      if (current.hidden || current.getAttribute?.('aria-hidden') === 'true' || current.hasAttribute?.('inert')) return false;
      const style = window.getComputedStyle?.(current);
      if (style?.display === 'none' || style?.visibility === 'hidden') return false;
      if (current === panel) break;
    }
    return true;
  }
  function focusables() {
    return panel ? Array.from(panel.querySelectorAll(FOCUSABLE)).filter(isActuallyVisible) : [];
  }
  function focusSafely(element) {
    if (!element?.focus) return;
    try { element.focus({ preventScroll: true }); } catch { element.focus(); }
  }
  function isolate() {
    if (!modal || !document.body) return;
    Array.from(document.body.children).forEach(element => {
      if (element === root || element.contains?.(root) || root?.contains(element)) return;
      isolation.set(element, { inert: element.hasAttribute('inert'), aria: element.getAttribute('aria-hidden') });
      element.setAttribute('inert', '');
      element.setAttribute('aria-hidden', 'true');
    });
  }
  function restoreIsolation() {
    isolation.forEach((state, element) => {
      if (!state.inert) element.removeAttribute('inert');
      if (state.aria === null) element.removeAttribute('aria-hidden');
      else element.setAttribute('aria-hidden', state.aria);
    });
    isolation.clear();
  }
  function open() {
    if (cleaned || !panel || root?.classList.contains('is-open')) return;
    lastFocused = document.activeElement;
    panel.hidden = false;
    panel.setAttribute('aria-hidden', 'false');
    root?.classList.add('is-open');
    launcher?.setAttribute('aria-expanded', 'true');
    if (modal) {
      overlay?.setAttribute('aria-hidden', 'false');
      previousOverflow = document.body?.style.overflow ?? '';
      if (document.body) document.body.style.overflow = 'hidden';
      isolate();
    }
    context.runShellCallback('syncUi');
    if (initialSectionId) featureController?.openSection?.(initialSectionId).catch(() => {});
    focusSafely(focusables()[0] ?? panel);
  }
  function close({ restoreFocus = true } = {}) {
    if (!panel) return;
    shellControllers.closeAll({ restoreFocus: false });
    context.runShellCallback('closeSubdialogs');
    panel.hidden = true;
    panel.setAttribute('aria-hidden', 'true');
    root?.classList.remove('is-open');
    launcher?.setAttribute('aria-expanded', 'false');
    overlay?.setAttribute('aria-hidden', 'true');
    featureController?.clearUndo?.();
    restoreIsolation();
    if (document.body && previousOverflow !== null) document.body.style.overflow = previousOverflow;
    previousOverflow = null;
    if (restoreFocus && lastFocused && document.contains(lastFocused)) focusSafely(lastFocused);
    lastFocused = null;
  }
  function onKeydown(event) {
    if (shellControllers.handlePanelKeydown(event)) return;
    if (event.key === 'Escape') { event.preventDefault(); close(); return; }
    if (!modal || event.key !== 'Tab') return;
    const items = focusables();
    if (!items.length) { event.preventDefault(); focusSafely(panel); return; }
    const first = items[0]; const last = items.at(-1);
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); focusSafely(last); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); focusSafely(first); }
  }
  function formatSearchCount(count) {
    if (!searchResults?.dataset) return String(count);
    if (count <= 0) return searchResults.dataset.countNone || 'No results';
    if (count === 1) return searchResults.dataset.countOne || '1 result';
    return String(searchResults.dataset.countMany || '{count} results').replace('{count}', String(count));
  }

  function updateSearchMeta(results, { showBack = false } = {}) {
    if (searchCount) {
      const hasQuery = Boolean((searchInput?.value ?? '').trim()) || showBack;
      searchCount.hidden = !hasQuery;
      searchCount.textContent = hasQuery ? formatSearchCount(results.length) : '';
    }
    if (searchBack) {
      searchBack.hidden = !showBack;
      if (searchResults?.dataset?.backLabel) searchBack.textContent = searchResults.dataset.backLabel;
    }
  }

  function renderSearchResults(results, { showBack = false } = {}) {
    if (!searchList) return;
    searchList.innerHTML = '';
    results.forEach((result) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'a11y-card a11y-search-result';
      button.dataset.featureKey = result.key || '';

      const label = document.createElement('span');
      label.className = 'a11y-search-result__label';
      label.textContent = result.label;
      button.appendChild(label);

      if (result.sectionLabel) {
        const category = document.createElement('span');
        category.className = 'a11y-search-result__category';
        category.textContent = result.sectionLabel;
        button.appendChild(category);
      }

      const active = Boolean(context.get?.(result.key));
      const state = document.createElement('span');
      state.className = `a11y-search-result__state${active ? '' : ' is-inactive'}`;
      state.textContent = active
        ? (searchResults?.dataset?.activeLabel || 'Active')
        : (searchResults?.dataset?.inactiveLabel || 'Inactive');
      button.appendChild(state);

      const effect = result.rawFeature?.hint || result.rawFeature?.settings?.intro || '';
      if (effect) {
        const hint = document.createElement('span');
        hint.className = 'a11y-search-result__hint';
        hint.textContent = effect;
        button.appendChild(hint);
      }

      button.addEventListener('click', () => { activateSearchResult(result); });
      searchList.appendChild(button);
    });
    updateSearchMeta(results, { showBack });
    if (searchEmpty) searchEmpty.hidden = results.length > 0;
  }

  function renderSearch() {
    if (!searchList || !context.searchModel) return;
    const query = searchInput?.value ?? '';
    const searching = Boolean(query.trim());
    const results = searching ? context.searchModel.search(query) : [];
    if (searching) {
      lastSearchQuery = query;
      lastSearchResults = results.slice();
    } else {
      lastSearchQuery = '';
      lastSearchResults = [];
    }
    renderSearchResults(results, { showBack: false });
    panel?.classList.toggle('is-searching', searching);
    if (searchResults) {
      searchResults.hidden = !searching;
      searchResults.setAttribute('aria-hidden', searching ? 'false' : 'true');
    }
    if (accordion) accordion.hidden = searching;
  }

  function leaveSearch({ clearQuery = true } = {}) {
    if (clearQuery && searchInput) searchInput.value = '';
    renderSearch();
  }

  function restoreLastSearch() {
    if (!lastSearchQuery) {
      leaveSearch({ clearQuery: true });
      return;
    }
    if (searchInput) searchInput.value = lastSearchQuery;
    renderSearchResults(lastSearchResults, { showBack: false });
    panel?.classList.toggle('is-searching', true);
    if (searchResults) {
      searchResults.hidden = false;
      searchResults.setAttribute('aria-hidden', 'false');
    }
    if (accordion) accordion.hidden = true;
    focusSafely(searchBack?.hidden === false ? searchBack : (searchInput ?? panel));
  }

  function announceError() {
    const message = context.i18n?.t?.('error') ?? '';
    if (context.refs?.status) context.refs.status.textContent = message;
  }

  async function activateSearchResult(result) {
    // Keep the query so the user can return to the same result set.
    renderSearchResults(lastSearchResults.length ? lastSearchResults : [result], { showBack: true });
    panel?.classList.toggle('is-searching', true);
    if (searchResults) {
      searchResults.hidden = false;
      searchResults.setAttribute('aria-hidden', 'false');
    }
    if (accordion) accordion.hidden = true;
    try {
      await featureController?.activateResult?.(result);
      // Refresh active/inactive badges after activation.
      renderSearchResults(lastSearchResults.length ? lastSearchResults : [result], { showBack: true });
    } catch {
      announceError();
    }
  }

  const shellControllers = createShellControllers({ window, document, context, featureController });

  function hasStoredPreferences() {
    try {
      if (window.localStorage?.getItem?.('a11y-widget-favorites:v1')) return true;
      if (window.localStorage?.getItem?.('a11y-widget-active-history:v1')) return true;
      if (window.localStorage?.getItem?.('a11y-widget-profile-preset:v1')) return true;
    } catch {
      // Storage may be blocked; fall back to active features only.
    }
    return false;
  }

  function syncResetButtons() {
    const hasActiveFeatures = Object.values(context.state ?? {}).some(Boolean);
    if (activeResetButton) {
      activeResetButton.disabled = resetBusy || !hasActiveFeatures;
      activeResetButton.setAttribute?.('aria-disabled', activeResetButton.disabled ? 'true' : 'false');
      if (resetBusy) activeResetButton.setAttribute?.('aria-busy', 'true');
      else activeResetButton.removeAttribute?.('aria-busy');
    }
    if (allPreferencesResetButton) {
      const canWipe = hasActiveFeatures || hasStoredPreferences();
      allPreferencesResetButton.disabled = resetBusy || !canWipe;
      allPreferencesResetButton.setAttribute?.('aria-disabled', allPreferencesResetButton.disabled ? 'true' : 'false');
      if (resetBusy) allPreferencesResetButton.setAttribute?.('aria-busy', 'true');
      else allPreferencesResetButton.removeAttribute?.('aria-busy');
    }
  }

  async function runReset(action) {
    if (resetBusy || typeof action !== 'function') return;
    resetBusy = true;
    syncResetButtons();
    try {
      await action();
    } catch {
      announceError();
    } finally {
      resetBusy = false;
      syncResetButtons();
    }
  }

  async function resetActiveFeatures() {
    const action = featureController?.resetActiveFeatures ?? featureController?.resetFeatures;
    await runReset(action?.bind(featureController));
  }

  async function resetAllPreferences() {
    const message = allPreferencesResetButton?.dataset?.confirmMessage
      || context.i18n?.t?.('reset_all_confirm')
      || 'Erase all widget preferences, including favorites and history?';
    if (typeof window.confirm === 'function' && !window.confirm(message)) return;
    const action = featureController?.resetAllPreferences ?? featureController?.resetFeatures;
    await runReset(action?.bind(featureController));
  }

  context.claimUiOwnership('esm-shell');
  listen(launcher, 'click', open);
  listen(launcher, 'keydown', event => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      open();
    }
  });
  listen(panel, 'keydown', onKeydown, true);
  listen(overlay, 'click', event => { if (event.target === overlay) close(); });
  closeButtons.forEach(button => listen(button, 'click', close));
  if (activeResetButton) listen(activeResetButton, 'click', resetActiveFeatures);
  if (allPreferencesResetButton) listen(allPreferencesResetButton, 'click', resetAllPreferences);
  const resetDescriptors = context.searchModel?.all?.() ?? [];
  const resetFeatureKeys = new Set(resetDescriptors.map(result => result?.key).filter(Boolean));
  resetFeatureKeys.forEach((key) => {
    const unsubscribe = context.registerFeature?.(key, syncResetButtons);
    if (typeof unsubscribe === 'function') cleanupCallbacks.add(unsubscribe);
  });
  syncResetButtons();
  listen(searchInput, 'input', renderSearch);
  listen(searchInput, 'search', renderSearch);
  if (searchBack) listen(searchBack, 'click', restoreLastSearch);
  listen(structureToggle, 'click', () => {
    shellControllers.closeAll({ restoreFocus: false });
    context.ensureGroup('structure-glossary')
      .then(service => service?.openStructure?.())
      .catch(() => { announceError(); });
  });
  function cleanup() {
    if (cleaned) return;
    cleaned = true;
    close({ restoreFocus: false });
    shellControllers.cleanup();
    cleanupCallbacks.forEach(callback => callback());
    cleanupCallbacks.clear();
    context.releaseUiOwnership?.('esm-shell');
    if (shellsByWindow.get(window) === shell) shellsByWindow.delete(window);
  }
  const shell = Object.freeze({ open, close, renderSearch, cleanup, controllers: shellControllers });
  shellsByWindow.set(window, shell);
  return shell;
}
