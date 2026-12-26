const FOCUSABLE = 'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';
const PANEL_SIDE_KEY = 'a11y-widget-panel-side:v1';
const SHORTCUT_KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0', ...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'];

function focusSafely(element) {
  if (!element?.focus) return;
  try { element.focus({ preventScroll: true }); } catch { element.focus(); }
}

function normalize(value) {
  const text = String(value ?? '');
  const normalized = typeof text.normalize === 'function' ? text.normalize('NFD') : text;
  return normalized.replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
}

function selectorEscape(windowObject, value) {
  if (windowObject?.CSS?.escape) return windowObject.CSS.escape(value);
  return String(value).replace(/[^a-zA-Z0-9_-]/g, character => `\\${character}`);
}

function isVisible(windowObject, element, boundary = null) {
  for (let current = element; current; current = current.parentElement) {
    if (current.hidden || current.getAttribute?.('aria-hidden') === 'true' || current.hasAttribute?.('inert')) return false;
    const style = windowObject.getComputedStyle?.(current);
    if (style?.display === 'none' || style?.visibility === 'hidden') return false;
    if (current === boundary) break;
  }
  return true;
}

function focusables(windowObject, container) {
  return container?.querySelectorAll
    ? Array.from(container.querySelectorAll(FOCUSABLE)).filter(element => isVisible(windowObject, element, container))
    : [];
}

function trapFocus(windowObject, document, container, event) {
  if (event.key !== 'Tab' || !container || container.hidden) return false;
  const items = focusables(windowObject, container);
  if (!items.length) {
    event.preventDefault();
    focusSafely(container);
    return true;
  }
  const first = items[0];
  const last = items.at(-1);
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    focusSafely(last);
    return true;
  }
  if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    focusSafely(first);
    return true;
  }
  return false;
}

function setTriggerState(trigger, open) {
  if (!trigger) return;
  trigger.setAttribute('aria-expanded', open ? 'true' : 'false');
  trigger.classList.toggle('is-active', open);
  const label = open ? trigger.dataset.closeLabel : trigger.dataset.openLabel;
  if (label) trigger.setAttribute('aria-label', label);
}

export function createShellControllers({ window, document, context, featureController = null } = {}) {
  const { root, panel, status } = context.refs;
  const listeners = new Set();
  const isolation = new Map();
  let cleaned = false;
  let openDialog = '';

  function listen(target, type, handler, options) {
    if (!target?.addEventListener) return;
    target.addEventListener(type, handler, options);
    listeners.add(() => target.removeEventListener?.(type, handler, options));
  }

  function announceError() {
    if (status) status.textContent = context.i18n?.t?.('error') ?? '';
  }

  const infoBackdrop = document.getElementById('a11y-info-backdrop');
  function showModalBackdrop() {
    root?.classList.add('is-info-dialog-open');
    if (infoBackdrop) {
      infoBackdrop.hidden = false;
      infoBackdrop.setAttribute('aria-hidden', 'false');
      infoBackdrop.classList.add('is-open');
    }
  }
  function hideModalBackdrop() {
    root?.classList.remove('is-info-dialog-open');
    if (infoBackdrop) {
      infoBackdrop.classList.remove('is-open');
      infoBackdrop.setAttribute('aria-hidden', 'true');
      infoBackdrop.hidden = true;
    }
  }
  function applyIsolation(dialog) {
    if (isolation.size || !panel) return;
    Array.from(panel.children ?? []).forEach(element => {
      if (element === dialog || element === infoBackdrop || element.nodeType !== 1) return;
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
    hideModalBackdrop();
  }

  const helpTrigger = document.getElementById('a11y-info-trigger');
  const helpDialog = document.getElementById('a11y-info-dialog');
  const helpClose = document.getElementById('a11y-info-close');
  const helpSearchForm = helpDialog?.querySelector('[data-role="info-search-form"]') ?? null;
  const helpSearch = helpDialog?.querySelector('[data-role="info-search-input"]') ?? null;
  const helpSearchStatus = helpDialog?.querySelector('[data-role="info-search-status"]') ?? null;
  const helpSearchEmpty = helpDialog?.querySelector('[data-role="info-search-empty"]') ?? null;
  const glossaryContent = helpDialog?.querySelector('[data-role="info-glossary-content"]') ?? null;
  const glossaryEmpty = helpDialog?.querySelector('[data-role="info-glossary-empty"]') ?? null;
  let glossaryNode = null;
  let glossaryLoading = null;

  function setDisclosure(toggle, expanded, closeSiblings = true) {
    if (!toggle) return;
    const next = typeof expanded === 'boolean' ? expanded : toggle.getAttribute('aria-expanded') !== 'true';
    if (next && closeSiblings && toggle.matches?.('[data-role="info-menu-toggle"]')) {
      helpDialog?.querySelectorAll('[data-role="info-menu-toggle"]').forEach(other => {
        if (other !== toggle) setDisclosure(other, false, false);
      });
    }
    const controlled = document.getElementById(toggle.getAttribute('aria-controls'));
    toggle.setAttribute('aria-expanded', next ? 'true' : 'false');
    if (controlled) {
      controlled.hidden = !next;
      controlled.setAttribute('aria-hidden', next ? 'false' : 'true');
      controlled.classList.toggle('is-open', next);
    }
    toggle.closest?.('.a11y-info-disclosure')?.classList.toggle('is-open', next);
  }

  const helpTopItems = () => helpDialog?.querySelectorAll
    ? Array.from(helpDialog.querySelectorAll('.a11y-info-menu__item'))
    : [];

  function resetHelpSearch({ keepInput = false } = {}) {
    helpDialog?.classList.remove('is-info-searching');
    if (!keepInput && helpSearch) helpSearch.value = '';
    if (helpSearchEmpty) helpSearchEmpty.hidden = true;
    if (helpSearchStatus) helpSearchStatus.textContent = '';
    helpTopItems().forEach((item, itemIndex) => {
      item.hidden = false;
      item.classList.remove('is-info-search-match');
      setDisclosure(item.querySelector('[data-role="info-menu-toggle"]'), itemIndex === 0, false);
      Array.from(item.querySelectorAll('.a11y-info-submenu')).forEach((submenu, submenuIndex) => {
        submenu.hidden = false;
        submenu.classList.remove('is-info-search-match');
        setDisclosure(submenu.querySelector('[data-role="info-submenu-toggle"]'), itemIndex === 0 && submenuIndex === 0, false);
      });
    });
  }

  function searchHelp() {
    const query = normalize(helpSearch?.value);
    if (!query) { resetHelpSearch({ keepInput: true }); return; }
    const visible = [];
    helpTopItems().forEach(item => {
      const submenus = Array.from(item.querySelectorAll('.a11y-info-submenu'));
      const ownText = normalize(item.querySelector('[data-role="info-menu-toggle"]')?.textContent);
      const ownMatch = ownText.includes(query);
      let matches = 0;
      submenus.forEach(submenu => {
        const match = ownMatch || normalize(submenu.textContent).includes(query);
        submenu.hidden = !match;
        submenu.classList.toggle('is-info-search-match', match);
        setDisclosure(submenu.querySelector('[data-role="info-submenu-toggle"]'), match, false);
        if (match) matches += 1;
      });
      const match = ownMatch || matches > 0;
      item.hidden = !match;
      item.classList.toggle('is-info-search-match', match);
      if (match) visible.push(item);
    });
    helpTopItems().forEach(item => setDisclosure(item.querySelector('[data-role="info-menu-toggle"]'), item === visible[0], false));
    helpDialog?.classList.add('is-info-searching');
    if (helpSearchEmpty) helpSearchEmpty.hidden = visible.length > 0;
    if (helpSearchStatus) {
      const form = helpSearchForm;
      const template = visible.length === 1 ? form?.dataset.resultSingular : form?.dataset.resultPlural;
      helpSearchStatus.textContent = visible.length
        ? String(template ?? '%d').replace('%d', String(visible.length))
        : (form?.dataset.emptyText ?? helpSearchEmpty?.textContent ?? '');
    }
  }

  async function populateGlossary() {
    if (!glossaryContent || glossaryNode || glossaryLoading) return glossaryLoading;
    const descriptor = context.searchModel?.all?.().find(item => item.rawFeature?.template === 'dictionary-glossary');
    if (!descriptor) { if (glossaryEmpty) glossaryEmpty.hidden = false; return null; }
    glossaryLoading = (async () => {
      await context.ensureGroup?.(descriptor.group);
      const card = context.createFeature?.('dictionary-glossary', descriptor.rawFeature);
      if (!card) throw new Error('Glossary factory unavailable.');
      glossaryContent.appendChild(card);
      glossaryNode = card;
      if (glossaryEmpty) glossaryEmpty.hidden = true;
      return card;
    })().catch(() => {
      if (glossaryEmpty) glossaryEmpty.hidden = false;
      announceError();
      return null;
    }).finally(() => { glossaryLoading = null; });
    return glossaryLoading;
  }

  function closeHelp({ restoreFocus = true } = {}) {
    if (openDialog !== 'help' || !helpDialog) return false;
    openDialog = '';
    helpDialog.setAttribute('aria-hidden', 'true');
    helpDialog.classList.remove('is-open');
    helpDialog.hidden = true;
    resetHelpSearch();
    restoreIsolation();
    setTriggerState(helpTrigger, false);
    if (restoreFocus) focusSafely(helpTrigger);
    return true;
  }
  function openHelp() {
    if (!helpDialog || openDialog === 'help') return;
    closeAll({ restoreFocus: false });
    openDialog = 'help';
    helpDialog.hidden = false;
    helpDialog.setAttribute('aria-hidden', 'false');
    helpDialog.classList.add('is-open');
    setTriggerState(helpTrigger, true);
    showModalBackdrop();
    applyIsolation(helpDialog);
    void populateGlossary();
    focusSafely(helpSearch || helpClose || helpDialog);
  }

  const shortcutsTrigger = document.getElementById('a11y-tutorial-toggle');
  const shortcutsDialog = document.getElementById('a11y-tutorial');
  const shortcutsClose = document.getElementById('a11y-tutorial-close');
  const shortcutsBackdrop = document.getElementById('a11y-shortcuts-backdrop');
  const shortcutsList = shortcutsDialog?.querySelector('[data-role="tutorial-list"]') ?? null;
  const shortcutsEmpty = shortcutsDialog?.querySelector('[data-role="tutorial-empty"]') ?? null;
  const shortcutEntries = new Map();

  function shortcutToken(index) {
    return SHORTCUT_KEYS[index] ?? `F${index - SHORTCUT_KEYS.length + 1}`;
  }
  function shortcutPattern(pattern, token) {
    return String(pattern ?? '%s').includes('%s') ? String(pattern ?? '%s').replace('%s', token) : `${pattern} ${token}`.trim();
  }
  function buildShortcuts() {
    if (!shortcutsList) return;
    shortcutsList.innerHTML = '';
    shortcutEntries.clear();
    const descriptors = (context.searchModel?.all?.() ?? []).filter(descriptor => !['dictionary-glossary', 'page-structure'].includes(descriptor.rawFeature?.template));
    descriptors.forEach((descriptor, index) => {
      const token = shortcutToken(index);
      const entry = { ...descriptor, token };
      shortcutEntries.set(token.toLowerCase(), entry);
      const item = document.createElement('li');
      item.className = 'a11y-tutorial__item';
      const feature = document.createElement('span');
      feature.className = 'a11y-tutorial__feature';
      feature.textContent = descriptor.label;
      const commands = document.createElement('span');
      commands.className = 'a11y-tutorial__commands';
      const platforms = [
        [shortcutsDialog.dataset.platformWinLabel || 'Windows / Linux', shortcutsDialog.dataset.shortcutWinPattern || 'Alt + %s'],
        [shortcutsDialog.dataset.platformMacLabel || 'macOS', shortcutsDialog.dataset.shortcutMacPattern || 'Ctrl + Option + %s'],
      ];
      platforms.forEach(([label, pattern]) => {
        const combo = document.createElement('span'); combo.className = 'a11y-tutorial__combo';
        const platform = document.createElement('span'); platform.className = 'a11y-tutorial__platform'; platform.textContent = `${label} :`;
        const keys = document.createElement('span'); keys.className = 'a11y-tutorial__keys'; keys.textContent = shortcutPattern(pattern, token);
        combo.appendChild(platform); combo.appendChild(keys); commands.appendChild(combo);
      });
      item.appendChild(feature); item.appendChild(commands); shortcutsList.appendChild(item);
    });
    if (shortcutsEmpty) shortcutsEmpty.hidden = descriptors.length > 0;
    if (shortcutsTrigger) {
      shortcutsTrigger.disabled = descriptors.length === 0;
      if (descriptors.length) shortcutsTrigger.removeAttribute('aria-disabled');
      else shortcutsTrigger.setAttribute('aria-disabled', 'true');
    }
  }

  function positionShortcuts() {
    if (!shortcutsDialog || shortcutsDialog.hidden || !panel?.getBoundingClientRect) return;
    const margin = 12; const gap = 12;
    const viewportWidth = window.innerWidth || document.documentElement?.clientWidth || 0;
    const viewportHeight = window.innerHeight || document.documentElement?.clientHeight || 0;
    const panelRect = panel.getBoundingClientRect();
    const dialogRect = shortcutsDialog.getBoundingClientRect();
    const width = dialogRect.width || Math.min(352, Math.max(0, viewportWidth - margin * 2));
    const height = dialogRect.height || 0;
    const anchorSide = placement.current() === 'left' ? 'right' : 'left';
    const preferred = anchorSide === 'right' ? panelRect.right + gap : panelRect.left - width - gap;
    const maximum = Math.max(margin, viewportWidth - width - margin);
    const fits = anchorSide === 'right' ? preferred + width <= viewportWidth - margin : preferred >= margin;
    shortcutsDialog.style.left = `${Math.round(fits ? preferred : Math.min(Math.max(panelRect.left, margin), maximum))}px`;
    shortcutsDialog.style.top = `${Math.round(Math.min(Math.max(panelRect.top, margin), Math.max(margin, viewportHeight - height - margin)))}px`;
    shortcutsDialog.style.right = 'auto';
    shortcutsDialog.dataset.anchorSide = anchorSide;
  }
  function closeShortcuts({ restoreFocus = true } = {}) {
    if (openDialog !== 'shortcuts' || !shortcutsDialog) return false;
    openDialog = '';
    shortcutsDialog.setAttribute('aria-hidden', 'true');
    shortcutsDialog.classList.remove('is-open');
    shortcutsDialog.hidden = true;
    if (shortcutsBackdrop) {
      shortcutsBackdrop.classList.remove('is-open'); shortcutsBackdrop.setAttribute('aria-hidden', 'true'); shortcutsBackdrop.hidden = true;
    }
    root?.classList.remove('is-shortcuts-dialog-open');
    setTriggerState(shortcutsTrigger, false);
    if (restoreFocus) focusSafely(shortcutsTrigger);
    return true;
  }
  function openShortcuts() {
    if (!shortcutsDialog || shortcutsTrigger?.disabled || openDialog === 'shortcuts') return;
    closeAll({ restoreFocus: false });
    openDialog = 'shortcuts';
    shortcutsDialog.hidden = false;
    shortcutsDialog.setAttribute('aria-hidden', 'false');
    shortcutsDialog.classList.add('is-open');
    if (shortcutsBackdrop) {
      shortcutsBackdrop.hidden = false; shortcutsBackdrop.setAttribute('aria-hidden', 'false'); shortcutsBackdrop.classList.add('is-open');
    }
    root?.classList.add('is-shortcuts-dialog-open');
    setTriggerState(shortcutsTrigger, true);
    positionShortcuts();
    window.requestAnimationFrame?.(positionShortcuts);
    focusSafely(shortcutsClose || shortcutsDialog);
  }

  function editableTarget(target) {
    const tag = target?.tagName;
    if (target?.isContentEditable || target?.closest?.('[contenteditable]')) return true;
    if (tag === 'TEXTAREA' || tag === 'SELECT') return true;
    if (tag !== 'INPUT') return false;
    return !['checkbox', 'radio', 'button', 'submit', 'reset', 'range', 'color', 'file', 'image', 'hidden'].includes(String(target.getAttribute?.('type') ?? '').toLowerCase());
  }
  async function onShortcutKeydown(event) {
    if (event.defaultPrevented || event.repeat || !root?.classList.contains('is-open') || editableTarget(event.target)) return;
    const token = String(event.key || event.code || '').replace(/^Digit|^Key/, '').toLowerCase();
    const entry = shortcutEntries.get(token);
    if (!entry) return;
    const mac = /Mac|iPhone|iPad|iPod/i.test(window.navigator?.platform || window.navigator?.userAgent || '');
    const combo = mac ? event.ctrlKey && event.altKey && !event.metaKey : event.altKey && !event.ctrlKey && !event.metaKey;
    if (!combo) return;
    event.preventDefault();
    try {
      if (entry.group) await context.ensureGroup?.(entry.group);
      const next = !context.get?.(entry.key);
      context.set?.(entry.key, next);
      featureController?.syncControl?.(entry.key, next);
    } catch { announceError(); }
  }

  const sideToggle = document.getElementById('a11y-side-toggle');
  const sideText = sideToggle?.querySelector('[data-role="side-toggle-text"]') ?? null;
  const sideStatus = document.querySelector('[data-role="panel-position-status"]');
  let panelSide = 'right';
  function storedSide() {
    try {
      const value = window.localStorage?.getItem(PANEL_SIDE_KEY);
      return value === 'left' || value === 'right' ? value : (panel?.classList.contains('is-left') ? 'left' : 'right');
    } catch { return panel?.classList.contains('is-left') ? 'left' : 'right'; }
  }
  function applySide(side, persist = false) {
    panelSide = side === 'left' ? 'left' : 'right';
    panel?.classList.toggle('is-left', panelSide === 'left');
    panel?.classList.toggle('is-right', panelSide === 'right');
    const target = panelSide === 'left' ? 'right' : 'left';
    const label = target === 'left' ? sideToggle?.dataset.labelLeft : sideToggle?.dataset.labelRight;
    if (label) sideToggle?.setAttribute('aria-label', label);
    if (sideToggle?.dataset) { sideToggle.dataset.panelSide = panelSide; sideToggle.dataset.panelTarget = target; }
    if (sideText) sideText.textContent = target === 'left' ? sideToggle.dataset.textLeft : sideToggle.dataset.textRight;
    if (sideStatus) sideStatus.textContent = panelSide === 'left' ? sideToggle?.dataset.statusLeft : sideToggle?.dataset.statusRight;
    if (persist) { try { window.localStorage?.setItem(PANEL_SIDE_KEY, panelSide); } catch { /* Storage may be blocked. */ } }
    if (openDialog === 'shortcuts') positionShortcuts();
  }
  const placement = Object.freeze({ current: () => panelSide, apply: applySide, toggle: () => applySide(panelSide === 'left' ? 'right' : 'left', true) });

  const footerTrigger = document.getElementById('a11y-footer-utility-toggle');
  const footerDialog = document.getElementById('a11y-footer-utility-dialog');
  const footerClose = document.getElementById('a11y-footer-utility-close');
  const footerContent = footerDialog?.querySelector('[data-role="footer-utility-dialog-content"]') ?? null;
  let footerRestore = null;
  let footerGeneration = 0;
  function closeFooter({ restoreFocus = true } = {}) {
    footerGeneration += 1;
    if (openDialog !== 'footer' || !footerDialog) return false;
    openDialog = '';
    footerDialog.setAttribute('aria-hidden', 'true');
    footerDialog.classList.remove('is-open');
    footerDialog.hidden = true;
    if (footerRestore) {
      const { sectionPanel, parent, nextSibling, hidden, aria } = footerRestore;
      parent?.insertBefore?.(sectionPanel, nextSibling?.parentNode === parent ? nextSibling : null);
      sectionPanel.hidden = hidden;
      if (aria === null) sectionPanel.removeAttribute('aria-hidden'); else sectionPanel.setAttribute('aria-hidden', aria);
      footerRestore = null;
    }
    restoreIsolation();
    setTriggerState(footerTrigger, false);
    if (restoreFocus) focusSafely(footerTrigger);
    return true;
  }
  async function openFooter() {
    if (!footerDialog || !footerContent || !footerTrigger || openDialog === 'footer') return;
    const sectionId = footerTrigger.dataset.sectionId;
    const sectionPanel = document.querySelector(`[data-role="section-panel"][data-section-id="${selectorEscape(window, sectionId)}"]`);
    if (!sectionId || !sectionPanel) return;
    closeAll({ restoreFocus: false });
    const generation = ++footerGeneration;
    try { await featureController?.renderSection?.(sectionId); } catch { announceError(); return; }
    if (cleaned || generation !== footerGeneration) return;
    footerRestore = {
      sectionPanel, parent: sectionPanel.parentNode, nextSibling: sectionPanel.nextSibling,
      hidden: sectionPanel.hidden, aria: sectionPanel.getAttribute('aria-hidden'),
    };
    footerContent.appendChild(sectionPanel);
    sectionPanel.hidden = false;
    sectionPanel.setAttribute('aria-hidden', 'false');
    openDialog = 'footer';
    footerDialog.hidden = false;
    footerDialog.setAttribute('aria-hidden', 'false');
    footerDialog.classList.add('is-open');
    setTriggerState(footerTrigger, true);
    showModalBackdrop();
    applyIsolation(footerDialog);
    focusSafely(footerDialog);
  }

  function closeAll(options = {}) {
    return closeHelp(options) || closeFooter(options) || closeShortcuts(options);
  }
  function closeTopmost(options = {}) { return closeAll(options); }
  function handlePanelKeydown(event) {
    if (!openDialog) return false;
    const dialog = openDialog === 'help' ? helpDialog : openDialog === 'footer' ? footerDialog : shortcutsDialog;
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation?.();
      closeTopmost({ restoreFocus: true });
      return true;
    }
    trapFocus(window, document, dialog, event);
    return false;
  }

  Array.from(helpDialog?.querySelectorAll?.('[data-role="info-menu-toggle"], [data-role="info-submenu-toggle"]') ?? []).forEach(toggle => {
    listen(toggle, 'click', event => { event.preventDefault(); setDisclosure(toggle); });
  });
  listen(helpSearchForm, 'submit', event => event.preventDefault());
  listen(helpSearch, 'input', searchHelp);
  listen(helpSearch, 'search', searchHelp);
  listen(helpTrigger, 'click', () => openDialog === 'help' ? closeHelp() : openHelp());
  listen(helpClose, 'click', () => closeHelp());
  listen(infoBackdrop, 'click', () => closeTopmost({ restoreFocus: true }));
  listen(shortcutsTrigger, 'click', () => openDialog === 'shortcuts' ? closeShortcuts() : openShortcuts());
  listen(shortcutsClose, 'click', () => closeShortcuts());
  listen(shortcutsBackdrop, 'click', () => closeShortcuts());
  listen(sideToggle, 'click', placement.toggle);
  listen(footerTrigger, 'click', () => openDialog === 'footer' ? closeFooter() : void openFooter());
  listen(footerClose, 'click', () => closeFooter());
  listen(document, 'keydown', onShortcutKeydown, true);
  listen(window, 'resize', () => { if (openDialog === 'shortcuts') positionShortcuts(); });

  buildShortcuts();
  applySide(storedSide());

  function cleanup() {
    if (cleaned) return;
    cleaned = true;
    closeAll({ restoreFocus: false });
    listeners.forEach(remove => remove());
    listeners.clear();
    glossaryNode?.remove?.();
    glossaryNode = null;
    restoreIsolation();
  }

  return Object.freeze({
    help: Object.freeze({ open: openHelp, close: closeHelp }),
    shortcuts: Object.freeze({ open: openShortcuts, close: closeShortcuts }),
    placement,
    footerUtility: Object.freeze({ open: openFooter, close: closeFooter }),
    closeTopmost,
    closeAll,
    handlePanelKeydown,
    cleanup,
  });
}

export default createShellControllers;
