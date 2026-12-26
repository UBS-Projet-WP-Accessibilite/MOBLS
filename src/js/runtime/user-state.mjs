export const FAVORITES_KEY = 'a11y-widget-favorites:v1';
export const ACTIVE_HISTORY_KEY = 'a11y-widget-active-history:v1';
export const PROFILE_PRESET_KEY = 'a11y-widget-profile-preset:v1';
export const FAVORITES_LIMIT = 5;
export const ACTIVE_HISTORY_LIMIT = 6;

function parseArray(storage, key) {
  try {
    const value = storage?.getItem?.(key);
    if (!value) return [];
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function persist(storage, key, value) {
  try { storage?.setItem?.(key, JSON.stringify(value)); } catch { /* blocked storage */ }
}

function remove(storage, key) {
  try { storage?.removeItem?.(key); } catch { /* blocked storage */ }
}

function replace(template, values = {}) {
  return Object.entries(values).reduce(
    (text, [key, value]) => String(text).split(`{${key}}`).join(String(value)),
    String(template ?? ''),
  );
}

export function createUserState({ document, context, storage }) {
  const searchModel = context?.searchModel ?? null;
  const i18n = context?.i18n ?? null;
  const cards = new Map();
  const profileCollections = new Set();
  const removers = new Set();
  const insertedNodes = new Set();
  let cleaned = false;
  let favorites = normalizeFavorites(parseArray(storage, FAVORITES_KEY));
  let history = normalizeHistory(parseArray(storage, ACTIVE_HISTORY_KEY));
  let undoAction = null;
  let transactionUndo = null;

  const nodes = {
    summary: document?.querySelector?.('[data-role="active-summary"]') ?? null,
    summaryCount: document?.querySelector?.('[data-role="active-summary-count"]') ?? null,
    summaryLabel: document?.querySelector?.('[data-role="active-summary-label"]') ?? null,
    reset: document?.getElementById?.('a11y-active-reset') ?? null,
    undo: document?.getElementById?.('a11y-active-undo') ?? null,
    history: document?.querySelector?.('[data-role="active-history"]') ?? null,
    historyList: document?.querySelector?.('[data-role="active-history-list"]') ?? null,
    historyEmpty: document?.querySelector?.('[data-role="active-history-empty"]') ?? null,
    favorites: document?.querySelector?.('[data-role="favorites-panel"]') ?? null,
    favoritesList: document?.querySelector?.('[data-role="favorites-list"]') ?? null,
    favoritesEmpty: document?.querySelector?.('[data-role="favorites-empty"]') ?? null,
    favoritesCount: document?.querySelector?.('[data-role="favorites-count"]') ?? null,
  };

  function text(key, fallback = '', values = {}) {
    const translated = i18n?.t?.(key, fallback) ?? fallback;
    return replace(translated, values);
  }

  function feature(key) {
    return searchModel?.getRawFeature?.(key)
      ?? searchModel?.get?.(key)?.rawFeature
      ?? searchModel?.get?.(key)?.feature
      ?? null;
  }

  function validKey(value) {
    const key = typeof value === 'string' ? value.trim() : '';
    if (!key) return '';
    return searchModel && !feature(key) ? '' : key;
  }

  function normalizeFavorites(values) {
    const result = [];
    values.forEach((value) => {
      const key = validKey(value);
      if (key && !result.includes(key)) result.push(key);
    });
    return result.slice(0, FAVORITES_LIMIT);
  }

  function normalizeHistory(values) {
    return values.map((item) => {
      const key = validKey(item?.key);
      if (!key) return null;
      const at = Number.isFinite(item?.at) ? Math.max(0, item.at) : Date.now();
      return { key, on: Boolean(item?.on), at };
    }).filter(Boolean).slice(0, ACTIVE_HISTORY_LIMIT);
  }

  function labelFor(key) {
    const raw = feature(key);
    return typeof raw?.label === 'string' && raw.label ? raw.label : key;
  }

  function activeKeys() {
    if (context?.state && typeof context.state === 'object') {
      return Object.keys(context.state).filter((key) => Boolean(context.state[key]));
    }
    return searchModel?.all?.().map((item) => item.key).filter((key) => context?.get?.(key)) ?? [];
  }

  function listen(target, type, handler) {
    if (!target?.addEventListener) return;
    target.addEventListener(type, handler);
    const removeListener = () => target.removeEventListener?.(type, handler);
    removers.add(removeListener);
  }

  function makeButton(role, content, handler) {
    const button = document.createElement('button');
    button.type = 'button';
    button.setAttribute('data-role', role);
    button.textContent = content;
    listen(button, 'click', handler);
    return button;
  }

  function profilePreset() {
    try { return String(storage?.getItem?.(PROFILE_PRESET_KEY) || ''); } catch { return ''; }
  }

  function setProfilePreset(value) {
    const key = typeof value === 'string' ? value.trim() : '';
    if (!key) { remove(storage, PROFILE_PRESET_KEY); return true; }
    try { storage?.setItem?.(PROFILE_PRESET_KEY, key); return true; } catch { return false; }
  }

  function clearTransactionUndo() {
    transactionUndo = null;
  }

  function updateFavoriteToggle(button, key) {
    const selected = favorites.includes(key);
    const unavailable = !selected && favorites.length >= FAVORITES_LIMIT;
    button.classList?.toggle?.('is-active', selected);
    button.setAttribute?.('aria-pressed', selected ? 'true' : 'false');
    button.disabled = unavailable;
    button.setAttribute?.('aria-disabled', unavailable ? 'true' : 'false');
    button.setAttribute?.('aria-label', text(
      selected ? 'favorite_remove' : unavailable ? 'favorite_limit' : 'favorite_add',
      button.getAttribute?.('aria-label') ?? '',
      { label: labelFor(key), limit: FAVORITES_LIMIT },
    ));
  }

  function renderFavorites() {
    const list = nodes.favoritesList;
    if (nodes.favoritesCount) nodes.favoritesCount.textContent = `${favorites.length}/${FAVORITES_LIMIT}`;
    if (nodes.favorites) nodes.favorites.hidden = favorites.length === 0;
    if (nodes.favoritesEmpty) nodes.favoritesEmpty.hidden = favorites.length > 0;
    if (!list) return;
    list.replaceChildren?.();
    if (!list.replaceChildren) list.innerHTML = '';
    favorites.forEach((key, index) => {
      const row = document.createElement('div');
      row.setAttribute('data-role', 'favorite-item');
      row.className = 'a11y-favorite-item';
      row.dataset.favoriteKey = key;
      const label = labelFor(key);
      const active = Boolean(context?.get?.(key));
      const primary = makeButton('favorite-activate', label, () => {
        const previous = Boolean(context?.get?.(key));
        const next = !previous;
        clearTransactionUndo();
        context?.set?.(key, next);
        if (!undoAction || undoAction.key !== key || undoAction.previous !== previous || undoAction.next !== next) {
          recordChange(key, previous, next);
        } else {
          sync();
        }
      });
      primary.className = 'a11y-favorite-item__primary';
      primary.setAttribute('aria-pressed', active ? 'true' : 'false');
      primary.setAttribute('aria-label', text(active ? 'favorite_disable_feature' : 'favorite_enable_feature', '', { label }));
      const removeButton = makeButton('favorite-remove', text('favorite_remove_action', 'Remove'), () => toggleFavorite(key));
      removeButton.className = 'a11y-favorite-item__remove';
      removeButton.setAttribute('aria-label', text('favorite_remove', '', { label }));
      const reorder = document.createElement('span');
      reorder.className = 'a11y-favorite-reorder';
      const up = makeButton('favorite-move-up', '↑', () => moveFavorite(key, -1));
      const down = makeButton('favorite-move-down', '↓', () => moveFavorite(key, 1));
      up.className = 'a11y-favorite-move'; down.className = 'a11y-favorite-move';
      up.setAttribute('aria-label', text('favorite_move_up', '', { label }));
      down.setAttribute('aria-label', text('favorite_move_down', '', { label }));
      up.disabled = index === 0;
      down.disabled = index === favorites.length - 1;
      reorder.appendChild(up); reorder.appendChild(down);
      row.appendChild(primary);
      row.appendChild(removeButton);
      row.appendChild(reorder);
      list.appendChild(row);
    });
  }

  function renderHistory() {
    if (nodes.history) nodes.history.hidden = history.length === 0;
    if (nodes.historyEmpty) nodes.historyEmpty.hidden = history.length > 0;
    const list = nodes.historyList;
    if (!list) return;
    list.replaceChildren?.();
    if (!list.replaceChildren) list.innerHTML = '';
    history.forEach((item) => {
      const row = document.createElement('li');
      row.className = 'a11y-active-history__item';
      const state = document.createElement('span');
      state.className = `a11y-active-history__state a11y-active-history__state--${item.on ? 'on' : 'off'}`;
      state.textContent = text(item.on ? 'history_enabled' : 'history_disabled');
      const label = document.createElement('span');
      label.className = 'a11y-active-history__label';
      label.textContent = labelFor(item.key);
      row.appendChild(state);
      row.appendChild(label);
      list.appendChild(row);
    });
  }

  function profileSetting(rawFeature, key, fallback) {
    const value = rawFeature?.settings?.[key];
    return typeof value === 'string' && value.trim() ? value : fallback;
  }

  function profileNeedsPriority(button) {
    return button?.getAttribute?.('aria-pressed') === 'true'
      || button?.classList?.contains?.('is-active')
      || button?.classList?.contains?.('is-partial')
      || ['active', 'partial'].includes(button?.dataset?.profileState)
      || document?.activeElement === button;
  }

  function syncProfileCollection(collection) {
    const buttons = Array.from(collection.list?.querySelectorAll?.('.a11y-profile-option') ?? []);
    buttons.forEach((button, index) => {
      button.hidden = !collection.expanded && index >= 3 && !profileNeedsPriority(button);
    });
    collection.toggle.hidden = buttons.length <= 3;
    collection.toggle.setAttribute('aria-expanded', collection.expanded ? 'true' : 'false');
    collection.toggle.textContent = collection.expanded ? collection.showLess : collection.showAll;
  }

  function decorateProfiles(card, rawFeature) {
    const list = card.querySelector?.('.a11y-profile-list');
    if (!list || card.querySelector?.('[data-role="profile-list-toggle"]')) return;
    if (!list.id) list.id = `a11y-profile-list-${validKey(rawFeature?.slug) || 'profiles'}`;
    const toggle = makeButton('profile-list-toggle', '', () => {
      collection.expanded = !collection.expanded;
      syncProfileCollection(collection);
    });
    toggle.classList?.toggle?.('a11y-profile-list__toggle', true);
    toggle.setAttribute('aria-controls', list.id);
    const collection = {
      list,
      toggle,
      expanded: false,
      showAll: profileSetting(rawFeature, 'show_all_label', 'View all profiles'),
      showLess: profileSetting(rawFeature, 'show_less_label', 'Show fewer profiles'),
      observer: null,
    };
    list.parentNode?.insertBefore?.(toggle, list.nextSibling ?? null);
    insertedNodes.add(toggle);
    profileCollections.add(collection);
    Array.from(list.querySelectorAll?.('.a11y-profile-option') ?? []).forEach((button) => {
      listen(button, 'blur', () => syncProfileCollection(collection));
    });
    const MutationObserverConstructor = document?.defaultView?.MutationObserver;
    if (typeof MutationObserverConstructor === 'function') {
      collection.observer = new MutationObserverConstructor(() => syncProfileCollection(collection));
      collection.observer.observe(list, { subtree: true, attributes: true, attributeFilter: ['aria-pressed', 'class', 'data-profile-state'] });
    }
    syncProfileCollection(collection);
  }

  function sync() {
    if (cleaned) return;
    favorites = normalizeFavorites(favorites);
    history = normalizeHistory(history);
    const active = activeKeys();
    const count = active.length;
    const summaryVisible = count > 0 || Boolean(undoAction) || Boolean(transactionUndo);
    if (nodes.summary) {
      nodes.summary.hidden = !summaryVisible;
      nodes.summary.setAttribute?.('aria-hidden', summaryVisible ? 'false' : 'true');
    }
    if (nodes.summaryCount) nodes.summaryCount.textContent = String(count);
    if (nodes.summaryLabel) {
      const key = count === 0 ? 'active_summary_none' : count === 1 ? 'active_summary_one' : 'active_summary_many';
      nodes.summaryLabel.textContent = text(key, nodes.summaryLabel.dataset?.[key] ?? '', { count });
    }
    nodes.summary?.classList?.toggle?.('has-active', count > 0);
    if (nodes.reset) {
      nodes.reset.disabled = count === 0;
      nodes.reset.setAttribute?.('aria-disabled', count === 0 ? 'true' : 'false');
    }
    if (nodes.undo) {
      const availableUndo = transactionUndo || undoAction;
      nodes.undo.disabled = !availableUndo;
      nodes.undo.setAttribute?.('aria-disabled', availableUndo ? 'false' : 'true');
      nodes.undo.setAttribute?.('aria-label', text(
        availableUndo ? 'undo_last_change' : 'undo_empty',
        nodes.undo.getAttribute?.('aria-label') ?? '',
        { label: undoAction ? labelFor(undoAction.key) : '' },
      ));
    }
    cards.forEach((entries, key) => entries.forEach(({ card, button }) => {
      card.classList?.toggle?.('is-active', Boolean(context?.get?.(key)));
      updateFavoriteToggle(button, key);
    }));
    profileCollections.forEach(syncProfileCollection);
    renderFavorites();
    renderHistory();
  }

  function decorateCard(card, rawFeature) {
    const key = validKey(rawFeature?.slug);
    if (cleaned || !card || !key) return card;
    if (rawFeature?.template === 'profile-presets') decorateProfiles(card, rawFeature);
    const existing = card.querySelector?.('[data-role="favorite-toggle"]');
    const button = existing ?? makeButton('favorite-toggle', '★', (event) => {
      event?.preventDefault?.();
      event?.stopPropagation?.();
      toggleFavorite(key);
    });
    button.dataset.favoriteKey = key;
    button.classList?.toggle?.('a11y-favorite-toggle', true);
    const target = card.querySelector?.('[data-role="feature-meta"]') ?? card;
    target.classList?.toggle?.('a11y-feature-meta--favorite', true);
    if (!existing) {
      target.appendChild?.(button);
      insertedNodes.add(button);
    }
    if (!cards.has(key)) cards.set(key, new Set());
    cards.get(key).add({ card, button });
    updateFavoriteToggle(button, key);
    return card;
  }

  function toggleFavorite(value) {
    const key = validKey(value);
    if (!key) return false;
    clearTransactionUndo();
    if (favorites.includes(key)) favorites = favorites.filter((item) => item !== key);
    else if (favorites.length < FAVORITES_LIMIT) favorites = [...favorites, key];
    else return false;
    persist(storage, FAVORITES_KEY, favorites);
    sync();
    return true;
  }

  function moveFavorite(value, direction) {
    const key = validKey(value);
    const from = favorites.indexOf(key);
    const to = from + (Number(direction) < 0 ? -1 : 1);
    if (from < 0 || to < 0 || to >= favorites.length) return false;
    clearTransactionUndo();
    const reordered = favorites.slice();
    reordered.splice(to, 0, reordered.splice(from, 1)[0]);
    favorites = reordered;
    persist(storage, FAVORITES_KEY, favorites);
    sync();
    return true;
  }

  function recordChange(keyValue, previous, next) {
    const key = validKey(keyValue);
    if (!key || Boolean(previous) === Boolean(next)) return false;
    clearTransactionUndo();
    undoAction = { key, previous: Boolean(previous), next: Boolean(next) };
    history = [{ key, on: Boolean(next), at: Date.now() }, ...history].slice(0, ACTIVE_HISTORY_LIMIT);
    persist(storage, ACTIVE_HISTORY_KEY, history);
    sync();
    return true;
  }

  function undo() {
    if (transactionUndo) {
      const transaction = transactionUndo;
      transactionUndo = null;
      const result = Promise.resolve(transaction.restore(transaction.snapshot)).then(() => {
        sync();
        return true;
      }).catch(() => {
        transactionUndo = transaction;
        sync();
        return false;
      });
      sync();
      return result;
    }
    if (!undoAction) return false;
    const action = undoAction;
    undoAction = null;
    context?.set?.(action.key, action.previous);
    history = [{ key: action.key, on: action.previous, at: Date.now() }, ...history].slice(0, ACTIVE_HISTORY_LIMIT);
    persist(storage, ACTIVE_HISTORY_KEY, history);
    sync();
    return true;
  }

  function captureSnapshot() {
    const keys = new Set([
      ...Object.keys(context?.state ?? {}),
      ...(searchModel?.all?.().map(item => item.key).filter(Boolean) ?? []),
    ]);
    return {
      features: Object.fromEntries([...keys].map(key => [key, Boolean(context?.get?.(key) ?? context?.state?.[key])])),
      profilePreset: profilePreset(),
      favorites: favorites.slice(),
      history: history.map(item => ({ ...item })),
      undoAction: undoAction ? { ...undoAction } : null,
    };
  }

  function restoreSnapshotData(snapshot) {
    favorites = normalizeFavorites(Array.isArray(snapshot?.favorites) ? snapshot.favorites : []);
    history = normalizeHistory(Array.isArray(snapshot?.history) ? snapshot.history : []);
    undoAction = snapshot?.undoAction ? { ...snapshot.undoAction } : null;
    setProfilePreset(snapshot?.profilePreset || '');
    if (favorites.length) persist(storage, FAVORITES_KEY, favorites); else remove(storage, FAVORITES_KEY);
    if (history.length) persist(storage, ACTIVE_HISTORY_KEY, history); else remove(storage, ACTIVE_HISTORY_KEY);
    transactionUndo = null;
    sync();
  }

  function setTransactionUndo(snapshot, restore) {
    if (!snapshot || typeof restore !== 'function') return false;
    undoAction = null;
    transactionUndo = { snapshot, restore };
    sync();
    return true;
  }

  function clearUndo() {
    undoAction = null;
    transactionUndo = null;
    sync();
  }

  function reset(options = {}) {
    const preserveFavorites = options.preserveFavorites === true;
    const preserveHistory = options.preserveHistory === true;
    const preserveProfilePreset = options.preserveProfilePreset === true;

    if (!preserveFavorites) {
      favorites = [];
      remove(storage, FAVORITES_KEY);
    }
    if (!preserveHistory) {
      history = [];
      remove(storage, ACTIVE_HISTORY_KEY);
    }
    if (!preserveProfilePreset) {
      remove(storage, PROFILE_PRESET_KEY);
    }
    if (options.preserveUndo !== true) {
      undoAction = null;
      transactionUndo = null;
    }
    sync();
  }

  function cleanup() {
    if (cleaned) return;
    cleaned = true;
    removers.forEach((dispose) => dispose());
    removers.clear();
    profileCollections.forEach(collection => collection.observer?.disconnect?.());
    profileCollections.clear();
    insertedNodes.forEach((node) => node.remove?.());
    insertedNodes.clear();
    cards.clear();
  }

  listen(nodes.undo, 'click', undo);
  sync();

  return Object.freeze({
    decorateCard,
    recordChange,
    sync,
    reset,
    cleanup,
    toggleFavorite,
    moveFavorite,
    undo,
    captureSnapshot,
    restoreSnapshotData,
    setTransactionUndo,
    clearUndo,
    getProfilePreset: profilePreset,
    setProfilePreset,
    getFavorites: () => favorites.slice(),
    getHistory: () => history.map((item) => ({ ...item })),
  });
}

export default createUserState;
