function featureKey(feature) {
  return typeof feature?.slug === 'string' ? feature.slug : '';
}

function featureTemplate(feature) {
  if (feature?.slug === 'vision-daltonisme') return 'vision-colorblind';
  return typeof feature?.template === 'string' ? feature.template : '';
}

const CORE_TEMPLATES = new Set([
  'profile-presets',
  'user-feedback',
  'accessibility-statement',
  'project-credits',
]);

function queryAll(root, selector) {
  return root?.querySelectorAll ? Array.from(root.querySelectorAll(selector)) : [];
}

function escapeSelector(windowObject, value) {
  if (windowObject?.CSS?.escape) return windowObject.CSS.escape(value);
  return String(value).replace(/[^a-zA-Z0-9_-]/g, (character) => `\\${character}`);
}

function staleRuntimeError(message) {
  const error = new Error(message);
  error.name = 'AbortError';
  return error;
}

export function createFeatureController({ document, context, sections = [], userState = null } = {}) {
  if (!document || !context) throw new TypeError('Feature controller requires document and context.');

  const sectionList = Array.isArray(sections) ? sections : [];
  const sectionById = new Map();
  const featureByKey = new Map();
  const descriptorByKey = new Map((context.searchModel?.all?.() ?? []).map((descriptor) => [descriptor.key, descriptor]));
  const groupFeatures = new Map();
  const controls = new Map();
  const controlSubscriptions = new Map();
  const boundControls = new WeakSet();
  const rendered = new Set();
  const renderedNodes = new Map();
  const rendering = new Map();
  const groupPromises = new Map();
  const initializedGroups = new Set();
  const cleanupCallbacks = new Set();
  let cleaned = false;
  let transactionDepth = 0;
  let generation = 0;
  let resetPromise = null;
  let profileTransactionPromise = null;

  function groupFor(feature, section) {
    if (CORE_TEMPLATES.has(featureTemplate(feature))) return '';
    const key = featureKey(feature);
    return descriptorByKey.get(key)?.group
      || (Array.isArray(feature?.children)
        ? feature.children.map(child => descriptorByKey.get(featureKey(child))?.group).find(Boolean)
        : '')
      || feature?.group
      || section?.group
      || '';
  }

  sectionList.forEach((section) => {
    const id = String(section?.id || section?.slug || '');
    if (!id) return;
    const toggle = document.querySelector?.(`[data-role="section-toggle"][data-section-id="${escapeSelector(document.defaultView, id)}"]`)
      || document.querySelector?.(`[data-section-id="${escapeSelector(document.defaultView, id)}"][aria-controls]`)
      || null;
    const panel = document.querySelector?.(`[data-role="section-panel"][data-section-id="${escapeSelector(document.defaultView, id)}"]`)
      || document.getElementById?.(toggle?.getAttribute?.('aria-controls'))
      || null;
    const grid = panel?.querySelector?.('[data-role="feature-grid"]') || panel;
    const empty = panel?.querySelector?.('[data-role="feature-empty"]') || null;
    const loading = panel?.querySelector?.('[data-role="feature-loading"]') || null;
    const error = panel?.querySelector?.('[data-role="feature-error"]') || null;
    const retry = panel?.querySelector?.('[data-role="feature-retry"]') || null;
    const record = {
      id, section, toggle, panel, grid, empty, loading, error, retry,
      original: {
        panelHidden: panel?.hidden,
        panelAriaHidden: panel?.getAttribute?.('aria-hidden'),
        toggleExpanded: toggle?.getAttribute?.('aria-expanded'),
      },
    };
    sectionById.set(id, record);
    (Array.isArray(section?.features) ? section.features : []).forEach((feature) => {
      const key = featureKey(feature);
      if (key) featureByKey.set(key, { feature, section, sectionId: id });
      const group = groupFor(feature, section);
      if (group) {
        if (!groupFeatures.has(group)) groupFeatures.set(group, new Set());
        if (key) groupFeatures.get(group).add(key);
      }
      (Array.isArray(feature?.children) ? feature.children : []).forEach((child) => {
        const childKey = featureKey(child);
        if (childKey) featureByKey.set(childKey, { feature: child, parent: feature, section, sectionId: id });
        if (group && childKey) groupFeatures.get(group).add(childKey);
      });
    });
  });

  function listen(target, type, handler) {
    if (!target?.addEventListener) return;
    target.addEventListener(type, handler);
    cleanupCallbacks.add(() => target.removeEventListener?.(type, handler));
  }

  function registerControl(key, control, owned = false) {
    if (!key || !control) return;
    if (!controls.has(key)) controls.set(key, new Set());
    controls.get(key).add(control);
    if (!controlSubscriptions.has(key) && typeof context.registerFeature === 'function') {
      const unsubscribe = context.registerFeature(key, (on) => {
        const previous = Boolean(context.state?.[key]);
        syncControl(key, on);
        if (transactionDepth === 0) userState?.recordChange?.(key, previous, Boolean(on));
      });
      controlSubscriptions.set(key, unsubscribe);
      cleanupCallbacks.add(unsubscribe);
    }
    control.checked = Boolean(context.get?.(key));
    if (owned && !boundControls.has(control)) {
      boundControls.add(control);
      listen(control, 'change', () => context.set?.(key, Boolean(control.checked)));
    }
  }

  function registerControls(root, owned = false) {
    const candidates = [];
    if (root?.matches?.('[data-role="feature-input"], [data-role="feature-toggle-button"]')) candidates.push(root);
    candidates.push(...queryAll(root, '[data-role="feature-input"], [data-role="feature-toggle-button"]'));
    candidates.forEach((control) => registerControl(control.dataset?.feature || control.getAttribute?.('data-feature'), control, owned || control.dataset?.featureControllerOwned === 'true'));
  }

  function syncControl(key, on) {
    controls.get(key)?.forEach((control) => {
      if ('checked' in control) control.checked = Boolean(on);
      if (control.getAttribute?.('role') === 'switch' || control.hasAttribute?.('aria-pressed')) {
        control.setAttribute?.('aria-pressed', on ? 'true' : 'false');
      }
    });
  }

  function genericSwitch(feature, sectionId) {
    const key = featureKey(feature);
    if (!key) return null;
    const article = document.createElement('article');
    article.className = 'a11y-card a11y-card--standard-toggle';
    article.setAttribute('data-role', 'feature-card');
    article.dataset.featureKey = key;
    article.dataset.sectionId = sectionId;
    const meta = document.createElement('div');
    meta.className = 'meta';
    meta.setAttribute('data-role', 'feature-meta');
    const labelText = document.createElement('span');
    labelText.className = 'label';
    labelText.textContent = feature.label || '';
    meta.appendChild(labelText);
    article.appendChild(meta);
    const label = document.createElement('label');
    label.className = 'a11y-switch';
    label.setAttribute('data-role', 'feature-switch');
    const input = document.createElement('input');
    input.type = 'checkbox';
    input.dataset.feature = key;
    input.dataset.featureControllerOwned = 'true';
    input.setAttribute('data-role', 'feature-input');
    input.setAttribute('aria-label', feature.aria_label || feature.label || '');
    label.appendChild(input);
    label.appendChild(document.createElement('span')).className = 'track';
    label.appendChild(document.createElement('span')).className = 'thumb';
    article.appendChild(label);
    registerControl(key, input, true);
    return article;
  }

  function genericGroup(feature, sectionId) {
    const article = document.createElement('article');
    article.className = 'a11y-card has-children';
    article.setAttribute('data-role', 'feature-card');
    if (featureKey(feature)) article.dataset.featureKey = featureKey(feature);
    article.dataset.sectionId = sectionId;
    const meta = document.createElement('div');
    meta.className = 'meta';
    meta.setAttribute('data-role', 'feature-meta');
    const label = document.createElement('span');
    label.className = 'label';
    label.textContent = feature.label || '';
    meta.appendChild(label);
    article.appendChild(meta);
    const list = document.createElement('div');
    list.className = 'a11y-subfeatures';
    (feature.children || []).forEach((child) => {
      const childCard = genericSwitch(child, sectionId);
      if (childCard) list.appendChild(childCard);
    });
    article.appendChild(list);
    return article;
  }

  async function ensureGroup(group) {
    if (!group) return null;
    const existing = groupPromises.get(group);
    if (existing?.generation === generation) return existing.promise;
    const loadGeneration = generation;
    const promise = Promise.resolve(context.ensureGroup(group)).then((service) => {
      if (cleaned || loadGeneration !== generation) {
        context.cleanupGroup?.(group);
        throw staleRuntimeError(`Stale feature group load: ${group}`);
      }
      initializedGroups.add(group);
      (groupFeatures.get(group) ?? new Set()).forEach((key) => {
        if (Object.hasOwn(context.state ?? {}, key)) syncControl(key, Boolean(context.state[key]));
      });
      return service;
    }).catch((error) => {
      if (groupPromises.get(group)?.promise === promise) groupPromises.delete(group);
      throw error;
    });
    groupPromises.set(group, { generation: loadGeneration, promise });
    return promise;
  }

  async function renderFeature(feature, section, sectionId, renderGeneration = generation, groupsReady = false) {
    const group = groupFor(feature, section);
    if (group && !groupsReady) await ensureGroup(group);
    if (cleaned || renderGeneration !== generation) throw staleRuntimeError('Stale feature render.');
    const template = featureTemplate(feature);
    let instance = template ? context.createFeature?.(template, feature) : null;
    if (!instance) instance = Array.isArray(feature?.children) && feature.children.length
      ? genericGroup(feature, sectionId)
      : genericSwitch(feature, sectionId);
    if (!instance) return null;
    const card = instance.nodeType === 11
      ? instance.querySelector?.('[data-role="feature-card"]')
      : instance;
    const key = featureKey(feature);
    if (card?.dataset) {
      if (key) card.dataset.featureKey = key;
      card.dataset.sectionId = sectionId;
    }
    userState?.decorateCard?.(card, feature);
    registerControls(instance, false);
    return instance;
  }

  function renderSection(sectionId) {
    if (cleaned) return Promise.reject(new Error('Feature controller is cleaned.'));
    if (resetPromise) return resetPromise.then(() => renderSection(sectionId));
    const record = sectionById.get(sectionId);
    if (!record) return Promise.reject(new Error(`Unknown section: ${sectionId}`));
    if (rendered.has(sectionId)) return Promise.resolve(record.grid);
    if (rendering.has(sectionId)) return rendering.get(sectionId);
    record.error && (record.error.hidden = true);
    if (record.loading) record.loading.hidden = false;
    record.panel?.setAttribute?.('aria-busy', 'true');
    const promise = (async () => {
      const features = Array.isArray(record.section.features) ? record.section.features : [];
      const renderGeneration = generation;
      const groups = new Set(features.map(feature => groupFor(feature, record.section)).filter(Boolean));
      await Promise.all([...groups].map(group => ensureGroup(group)));
      if (cleaned || renderGeneration !== generation) throw staleRuntimeError('Stale feature render.');
      const nodes = await Promise.all(features.map((feature) => renderFeature(feature, record.section, sectionId, renderGeneration, true)));
      if (cleaned || renderGeneration !== generation) {
        nodes.filter(Boolean).forEach(node => node.remove?.());
        throw staleRuntimeError('Stale feature render.');
      }
      const insertedNodes = [];
      nodes.filter(Boolean).forEach((node) => {
        const inserted = node.nodeType === 11
          ? Array.from(node.childNodes ?? node.children ?? [])
          : [node];
        record.grid?.appendChild?.(node);
        insertedNodes.push(...inserted);
      });
      renderedNodes.set(sectionId, insertedNodes);
      if (record.empty) record.empty.hidden = nodes.some(Boolean);
      if (record.loading) record.loading.hidden = true;
      record.panel?.setAttribute?.('aria-busy', 'false');
      rendered.add(sectionId);
      rendering.delete(sectionId);
      return record.grid;
    })().catch((error) => {
      if (record.loading) record.loading.hidden = true;
      if (record.error && error?.name !== 'AbortError' && !cleaned) record.error.hidden = false;
      record.panel?.setAttribute?.('aria-busy', 'false');
      rendering.delete(sectionId);
      throw error;
    });
    rendering.set(sectionId, promise);
    return promise;
  }

  async function openSection(sectionId) {
    const record = sectionById.get(sectionId);
    if (!record) return false;
    sectionById.forEach((candidate, id) => {
      const active = id === sectionId;
      if (candidate.panel) {
        candidate.panel.hidden = !active;
        candidate.panel.setAttribute?.('aria-hidden', active ? 'false' : 'true');
      }
      candidate.toggle?.setAttribute?.('aria-expanded', active ? 'true' : 'false');
    });
    await renderSection(sectionId);
    return true;
  }

  async function activateResult(result) {
    const key = result?.key || result?.action?.key || '';
    const located = featureByKey.get(key);
    const sectionId = result?.sectionId || located?.sectionId || '';
    if (!sectionId) return { ...result, activated: false };
    await openSection(sectionId);
    const record = sectionById.get(sectionId);
    const selector = key ? `[data-feature-key="${escapeSelector(document.defaultView, key)}"]` : '[data-role="feature-card"]';
    const card = record?.grid?.querySelector?.(selector) || null;
    // The main control first: the favorite button comes earlier in the card.
    const target = card?.querySelector?.('[data-role="feature-input"], [data-role="feature-toggle-button"]')
      || card?.querySelector?.('button, input, select, textarea') || card;
    if (target && typeof target.focus === 'function') {
      if (target === card && !card.hasAttribute?.('tabindex')) card.setAttribute?.('tabindex', '-1');
      target.focus({ preventScroll: true });
      target.scrollIntoView?.({ block: 'center', inline: 'nearest' });
    }
    return { ...result, activated: Boolean(card), card };
  }

  function profileKeys(profile) {
    return Array.isArray(profile?.features)
      ? profile.features.filter(key => typeof key === 'string' && key)
      : [];
  }

  function groupForKey(key) {
    return descriptorByKey.get(key)?.group || '';
  }

  async function ensureFeatureGroups(keys, commands = []) {
    const groups = new Set(keys.map(groupForKey).filter(Boolean));
    commands.forEach(command => { if (command?.group) groups.add(command.group); });
    return new Map(await Promise.all([...groups].map(async group => [group, await ensureGroup(group)])));
  }

  /**
   * Apply the settings saved on a previous page. Loading a group replays its saved features.
   * Features that the site no longer offers are ignored: the visitor could not turn them off.
   */
  async function restoreStoredFeatures() {
    const keys = Object.keys(context.state ?? {}).filter(key => context.state[key] && descriptorByKey.has(key));
    keys.filter(key => !groupForKey(key)).forEach(key => context.replayFeature?.(key, true));
    const groups = [...new Set(keys.map(groupForKey).filter(Boolean))];
    // One broken group must not block the other saved settings.
    await Promise.allSettled(groups.map(group => ensureGroup(group)));
    return keys;
  }

  async function runProfileTransaction(callback) {
    if (profileTransactionPromise) throw new Error('A profile transaction is already in progress.');
    const pending = Promise.resolve().then(callback);
    profileTransactionPromise = pending;
    try {
      return await pending;
    } finally {
      if (profileTransactionPromise === pending) profileTransactionPromise = null;
    }
  }

  async function restoreTransactionSnapshot(snapshot) {
    const featureState = snapshot?.features && typeof snapshot.features === 'object' ? snapshot.features : {};
    const keys = new Set([...Object.keys(context.state ?? {}), ...Object.keys(featureState)]);
    await ensureFeatureGroups([...keys]);
    transactionDepth += 1;
    try {
      keys.forEach(key => {
        const on = Boolean(featureState[key]);
        context.set?.(key, on);
        syncControl(key, on);
      });
      userState?.restoreSnapshotData?.(snapshot);
    } finally {
      transactionDepth = Math.max(0, transactionDepth - 1);
    }
    return true;
  }

  function applyProfile(profile, profiles = []) {
    return runProfileTransaction(async () => {
      if (cleaned) throw new Error('Feature controller is cleaned.');
      const snapshot = userState?.captureSnapshot?.();
      if (!snapshot) throw new Error('Profile transaction requires user state.');
      const key = String(profile?.key || '').trim();
      const keys = profileKeys(profile);
      const commands = Array.isArray(profile?.commands) ? profile.commands : [];
      const previous = (Array.isArray(profiles) ? profiles : []).find(candidate => String(candidate?.key || '') === snapshot.profilePreset);
      const exclusive = profileKeys(previous).filter(previousKey => !keys.includes(previousKey));
      const services = await ensureFeatureGroups([...new Set([...exclusive, ...keys])], commands);
      transactionDepth += 1;
      try {
        exclusive.forEach(previousKey => { context.set?.(previousKey, false); syncControl(previousKey, false); });
        keys.forEach(profileKey => { context.set?.(profileKey, true); syncControl(profileKey, true); });
        for (const command of commands) {
          const service = services.get(command?.group);
          const method = typeof command?.method === 'string' ? command.method : '';
          if (!service || !method || typeof service[method] !== 'function') throw new Error(`Profile command unavailable: ${method}`);
          const args = Array.isArray(command.args) ? command.args : [command.value];
          await service[method](...args);
        }
        userState.setProfilePreset?.(key);
      } catch (error) {
        transactionDepth = Math.max(0, transactionDepth - 1);
        await restoreTransactionSnapshot(snapshot);
        throw error;
      }
      transactionDepth = Math.max(0, transactionDepth - 1);
      userState.setTransactionUndo?.(snapshot, restoreTransactionSnapshot);
      return { keys, exclusive, services };
    });
  }

  function deactivateProfile(profile) {
    return runProfileTransaction(async () => {
      if (cleaned) throw new Error('Feature controller is cleaned.');
      const snapshot = userState?.captureSnapshot?.();
      if (!snapshot) throw new Error('Profile transaction requires user state.');
      const keys = profileKeys(profile);
      await ensureFeatureGroups(keys);
      transactionDepth += 1;
      try {
        keys.forEach(key => { context.set?.(key, false); syncControl(key, false); });
        userState.setProfilePreset?.('');
      } catch (error) {
        transactionDepth = Math.max(0, transactionDepth - 1);
        await restoreTransactionSnapshot(snapshot);
        throw error;
      }
      transactionDepth = Math.max(0, transactionDepth - 1);
      userState.setTransactionUndo?.(snapshot, restoreTransactionSnapshot);
      return { keys };
    });
  }

  function runResetTransaction({ clearPreferences = true } = {}) {
    if (resetPromise) return resetPromise;
    const pending = (async () => {
      const snapshot = userState?.captureSnapshot?.();
      if (!snapshot) throw new Error('Reset transaction requires user state.');
      const keys = new Set([...featureByKey.keys(), ...Object.keys(context.state ?? {})]);
      generation += 1;
      transactionDepth += 1;
      try {
        keys.forEach((key) => {
          context.set?.(key, false, { source: 'reset' });
          syncControl(key, false);
        });
        context.reset?.({ clearPreferences });
        userState?.reset?.({
          preserveUndo: true,
          preserveFavorites: !clearPreferences,
          preserveHistory: !clearPreferences,
          preserveProfilePreset: false,
        });
      } catch (error) {
        transactionDepth = Math.max(0, transactionDepth - 1);
        await restoreTransactionSnapshot(snapshot);
        throw error;
      }
      transactionDepth = Math.max(0, transactionDepth - 1);
      await Promise.allSettled([...rendering.values()]);
      const groups = new Set([...groupFeatures.keys(), ...initializedGroups]);
      groups.forEach((group) => context.cleanupGroup?.(group));
      initializedGroups.clear();
      groupPromises.clear();
      renderedNodes.forEach((nodes) => nodes.forEach((node) => node.remove?.()));
      renderedNodes.clear();
      rendered.clear();
      rendering.clear();
      controls.clear();
      userState.setTransactionUndo?.(snapshot, restoreTransactionSnapshot);
    })();
    resetPromise = pending;
    pending.then(
      () => { if (resetPromise === pending) resetPromise = null; },
      () => { if (resetPromise === pending) resetPromise = null; },
    );
    return pending;
  }

  function resetActiveFeatures() {
    return runResetTransaction({ clearPreferences: false });
  }

  function resetAllPreferences() {
    return runResetTransaction({ clearPreferences: true });
  }

  // Legacy alias kept for existing call sites and release notes continuity.
  function resetFeatures() {
    return resetAllPreferences();
  }

  function clearUndo() { userState?.clearUndo?.(); }

  const unregisterActivator = context.registerSectionActivator?.((sectionId) => openSection(sectionId));
  if (typeof unregisterActivator === 'function') cleanupCallbacks.add(unregisterActivator);
  sectionById.forEach((record) => {
    if (record.toggle) listen(record.toggle, 'click', () => openSection(record.id));
    if (record.retry) listen(record.retry, 'click', () => renderSection(record.id).catch(() => {}));
  });

  function cleanup() {
    if (cleaned) return;
    cleaned = true;
    generation += 1;
    cleanupCallbacks.forEach((callback) => callback());
    cleanupCallbacks.clear();
    initializedGroups.forEach((group) => context.cleanupGroup?.(group));
    initializedGroups.clear();
    groupPromises.clear();
    sectionById.forEach((record) => {
      if (record.panel) {
        record.panel.hidden = record.original.panelHidden;
        if (record.original.panelAriaHidden === null) record.panel.removeAttribute?.('aria-hidden');
        else record.panel.setAttribute?.('aria-hidden', record.original.panelAriaHidden);
      }
      if (record.toggle) {
        if (record.original.toggleExpanded === null) record.toggle.removeAttribute?.('aria-expanded');
        else record.toggle.setAttribute?.('aria-expanded', record.original.toggleExpanded);
      }
    });
    controls.clear();
    controlSubscriptions.clear();
    userState?.cleanup?.();
    rendering.clear();
    renderedNodes.clear();
  }

  return Object.freeze({ renderSection, openSection, activateResult, applyProfile, deactivateProfile, resetActiveFeatures, resetAllPreferences, resetFeatures, restoreStoredFeatures, restoreTransactionSnapshot, clearUndo, syncControl, cleanup });
}

export default createFeatureController;
