export const SYSTEM_PREFERENCE_QUERIES = Object.freeze({
  reducedMotion: '(prefers-reduced-motion: reduce)',
  forcedColors: '(forced-colors: active)',
  contrastMore: '(prefers-contrast: more)',
  contrastLess: '(prefers-contrast: less)',
  contrastCustom: '(prefers-contrast: custom)',
  schemeLight: '(prefers-color-scheme: light)',
  schemeDark: '(prefers-color-scheme: dark)',
});

const MOTION_FEATURE_KEY = 'epilepsie-protection';
const MOTION_SETTINGS_KEY = 'a11y-widget-epilepsy-settings:v1';
const VISION_SETTINGS_KEYS = Object.freeze([
  'a11y-widget-brightness-settings:v1',
  'a11y-widget-migraine-settings:v1',
  'a11y-widget-colorblind-settings:v1',
]);
const SYSTEM_STYLE_ID = 'a11y-system-preferences-style';
const SYSTEM_ATTRIBUTES = Object.freeze({
  reducedMotion: 'data-a11y-system-reduced-motion',
  forcedColors: 'data-a11y-system-forced-colors',
  contrast: 'data-a11y-system-contrast',
  colorScheme: 'data-a11y-system-color-scheme',
});

function query(matchMedia, value) {
  try {
    const result = matchMedia?.(value);
    return { matches: Boolean(result?.matches), supported: Boolean(result && result.media !== 'not all') };
  } catch {
    return { matches: false, supported: false };
  }
}

export function detectSystemPreferences(matchMedia) {
  const values = Object.fromEntries(Object.entries(SYSTEM_PREFERENCE_QUERIES).map(([key, value]) => [key, query(matchMedia, value)]));
  const contrastSupported = values.contrastMore.supported || values.contrastLess.supported || values.contrastCustom.supported;
  const contrast = values.contrastMore.matches ? 'more'
    : values.contrastLess.matches ? 'less'
      : values.contrastCustom.matches ? 'custom'
        : contrastSupported ? 'no-preference' : 'unsupported';
  const schemeSupported = values.schemeLight.supported || values.schemeDark.supported;
  const colorScheme = values.schemeDark.matches ? 'dark'
    : values.schemeLight.matches ? 'light'
      : schemeSupported ? 'no-preference' : 'unsupported';
  return Object.freeze({
    reducedMotion: values.reducedMotion.matches,
    forcedColors: values.forcedColors.matches,
    contrast,
    colorScheme,
    moreContrast: contrast === 'more',
    darkScheme: colorScheme === 'dark',
  });
}

export function planSystemPreferences(preferences = {}, options = {}) {
  const contrast = preferences.contrast ?? (preferences.moreContrast ? 'more' : 'unsupported');
  const colorScheme = preferences.colorScheme ?? (preferences.darkScheme ? 'dark' : 'unsupported');
  const actions = [
    preferences.reducedMotion && options.hasExplicitMotion !== true && {
      type: 'reduce-motion',
      group: 'movement-engine',
      when: 'no-explicit-motion',
    },
    !preferences.forcedColors && contrast === 'more' && options.hasExplicitVision !== true && {
      type: 'increase-contrast',
      group: 'vision',
      when: 'no-explicit-vision',
    },
    !preferences.forcedColors && contrast === 'less' && options.hasExplicitVision !== true && {
      type: 'decrease-contrast',
      group: 'vision',
      when: 'no-explicit-vision',
    },
  ].filter(Boolean);
  const information = [
    preferences.forcedColors && { type: 'forced-colors', mode: 'information' },
    { type: 'color-scheme', value: colorScheme, mode: 'information' },
    contrast === 'custom' && { type: 'contrast', value: contrast, mode: 'information' },
  ].filter(Boolean);
  return Object.freeze({
    preferences: Object.freeze({ ...preferences, contrast, colorScheme }),
    actions: Object.freeze(actions.map(Object.freeze)),
    information: Object.freeze(information.map(Object.freeze)),
    suggestions: Object.freeze([]),
  });
}

export function previewSystemPreferences(matchMedia, options = {}) {
  return planSystemPreferences(detectSystemPreferences(matchMedia), options);
}

function storageHas(context, key) {
  if (typeof context.storage?.getItem !== 'function') return false;
  try {
    return context.storage.getItem(key) !== null;
  } catch {
    return false;
  }
}

function hasExplicitFeatureState(context, predicate) {
  return (context.searchModel?.all?.() ?? [])
    .filter(predicate)
    .some(item => Object.hasOwn(context.state ?? {}, item.key));
}

export function hasExplicitMotionState(context = {}) {
  return Object.hasOwn(context.state ?? {}, MOTION_FEATURE_KEY)
    || storageHas(context, MOTION_SETTINGS_KEY);
}

export function hasExplicitVisionState(context = {}) {
  return hasExplicitFeatureState(context, item => item.group === 'vision')
    || VISION_SETTINGS_KEYS.some(key => storageHas(context, key));
}

export function buildTransientSystemPreferenceCss(plan = {}) {
  const actionTypes = new Set((plan.actions ?? []).map(action => action?.type));
  const root = '[data-a11y-content-root]';
  const safe = `${root} > :not([data-a11y-exempt]):not(:has([data-a11y-exempt]))`;
  const descendants = `${safe},${safe} *:not([data-a11y-exempt]):not([data-a11y-exempt] *)`;
  const rules = [];
  if (actionTypes.has('reduce-motion')) {
    rules.push(`${descendants},${descendants}::before,${descendants}::after{animation-duration:.01ms!important;animation-iteration-count:1!important;transition-duration:.01ms!important;scroll-behavior:auto!important}:root{scroll-behavior:auto!important}`);
  }
  if (actionTypes.has('increase-contrast')) {
    rules.push(`@media (forced-colors: none){${safe}{filter:contrast(120%)!important}}`);
  }
  if (actionTypes.has('decrease-contrast')) {
    rules.push(`@media (forced-colors: none){${safe}{filter:contrast(85%)!important}}`);
  }
  return rules.join('\n');
}

function snapshotAttribute(root, name) {
  return Object.freeze({
    name,
    present: Boolean(root?.hasAttribute?.(name)),
    value: root?.getAttribute?.(name),
  });
}

function restoreAttribute(root, snapshot) {
  if (!root || !snapshot) return;
  if (snapshot.present) root.setAttribute?.(snapshot.name, snapshot.value ?? '');
  else root.removeAttribute?.(snapshot.name);
}

function setPreferenceAttributes(root, preferences = {}) {
  if (!root) return;
  const values = {
    [SYSTEM_ATTRIBUTES.reducedMotion]: preferences.reducedMotion ? 'reduce' : 'no-preference',
    [SYSTEM_ATTRIBUTES.forcedColors]: preferences.forcedColors ? 'active' : 'none',
    [SYSTEM_ATTRIBUTES.contrast]: preferences.contrast ?? 'unsupported',
    [SYSTEM_ATTRIBUTES.colorScheme]: preferences.colorScheme ?? 'unsupported',
  };
  Object.entries(values).forEach(([name, value]) => root.setAttribute?.(name, value));
}

export function applyTransientSystemPreferencePlan(plan, { document } = {}) {
  const root = document?.documentElement;
  const attributeSnapshots = Object.values(SYSTEM_ATTRIBUTES).map(name => snapshotAttribute(root, name));
  const existing = document?.getElementById?.(SYSTEM_STYLE_ID);
  const style = existing ?? document?.createElement?.('style');
  const styleSnapshot = existing
    ? Object.freeze({ owned: false, text: existing.textContent })
    : Object.freeze({ owned: true, text: '' });
  if (style && !existing) {
    style.id = SYSTEM_STYLE_ID;
    style.setAttribute?.('data-role', 'a11y-system-preferences');
    (document.head ?? root)?.appendChild?.(style);
  }
  if (style) style.textContent = buildTransientSystemPreferenceCss(plan);
  setPreferenceAttributes(root, plan?.preferences);
  let active = true;
  return Object.freeze({
    applied: true,
    persistent: false,
    rollback() {
      if (!active) return;
      active = false;
      attributeSnapshots.forEach(snapshot => restoreAttribute(root, snapshot));
      if (!style) return;
      if (styleSnapshot.owned) style.remove?.();
      else style.textContent = styleSnapshot.text;
    },
  });
}

export async function applySystemPreferencePlan(plan, context) {
  const rollbacks = [];
  const rollback = async () => {
    const restores = rollbacks.splice(0).reverse();
    for (const restore of restores) await restore();
  };
  try {
    const groups = [...new Set((plan?.actions ?? []).map(action => action?.group).filter(Boolean))];
    const services = new Map(await Promise.all(groups.map(async group => [group, await context.ensureGroup?.(group)])));
    for (const action of plan?.actions ?? []) {
      if (action.type === 'reduce-motion') {
        const previousOn = Boolean(context.get?.(MOTION_FEATURE_KEY));
        const service = services.get('movement-engine');
        const previousSettings = { ...(service?.getState?.().epilepsy ?? {}) };
        if (typeof service?.setEpilepsy !== 'function') throw new Error('Reduced-motion service is unavailable.');
        rollbacks.push(async () => {
          await service.setEpilepsy(previousSettings, true);
          context.commit?.(MOTION_FEATURE_KEY, previousOn, { persist: true, source: 'system-profile' });
        });
        await service.setEpilepsy({ ...previousSettings, reduceMotion: true }, true);
        context.commit?.(MOTION_FEATURE_KEY, true, { persist: true, source: 'system-profile' });
      }
      if (['increase-contrast', 'decrease-contrast'].includes(action.type) && !hasExplicitVisionState(context)) {
        const key = 'luminosite-reglages';
        const previousOn = Boolean(context.get?.(key));
        const service = services.get('vision');
        const previousSettings = { ...(service?.getState?.().brightness ?? {}) };
        if (typeof service?.setBrightness !== 'function') throw new Error('Vision contrast service is unavailable.');
        rollbacks.push(async () => {
          await service.setBrightness(previousSettings, true);
          context.commit?.(key, previousOn, { persist: true, source: 'system-profile' });
        });
        const mode = action.type === 'increase-contrast' ? 'high_contrast' : 'low_contrast';
        await service.setBrightness({ ...previousSettings, mode }, true);
        context.commit?.(key, true, { persist: true, source: 'system-profile' });
      }
    }
    return Object.freeze({ applied: true, persistent: true, rollback });
  } catch (error) {
    await rollback();
    throw error;
  }
}

function mediaQueryLists(windowObject) {
  const matchMedia = windowObject?.matchMedia?.bind(windowObject);
  return Object.values(SYSTEM_PREFERENCE_QUERIES).map(value => {
    try {
      return matchMedia?.(value) ?? null;
    } catch {
      return null;
    }
  }).filter(Boolean);
}

export function createSystemPreferenceService({ window, document = window?.document, context } = {}) {
  const cleanups = new Set();
  let transaction = null;
  let started = false;
  let cleaned = false;
  let reconcileQueued = false;
  let sessionExplicitMotion = false;
  let sessionExplicitVision = false;

  function explicitOptions() {
    return {
      hasExplicitMotion: sessionExplicitMotion || hasExplicitMotionState(context),
      hasExplicitVision: sessionExplicitVision || hasExplicitVisionState(context),
    };
  }

  function detect() {
    return detectSystemPreferences(window?.matchMedia?.bind(window));
  }

  function preview() {
    return planSystemPreferences(detect(), explicitOptions());
  }

  function reconcile() {
    if (cleaned) return null;
    transaction?.rollback?.();
    transaction = applyTransientSystemPreferencePlan(preview(), { document });
    return transaction;
  }

  function queueReconcile() {
    if (cleaned || reconcileQueued) return;
    reconcileQueued = true;
    Promise.resolve().then(() => {
      reconcileQueued = false;
      reconcile();
    });
  }

  function onFeatureToggle(event) {
    const key = event?.detail?.key;
    const source = event?.detail?.source;
    if (source === 'reset') {
      sessionExplicitMotion = false;
      sessionExplicitVision = false;
      queueReconcile();
      return;
    }
    if (key === MOTION_FEATURE_KEY) {
      sessionExplicitMotion = true;
      queueReconcile();
    }
    const descriptor = context.searchModel?.get?.(key)
      ?? (context.searchModel?.all?.() ?? []).find(item => item.key === key);
    if (descriptor?.group === 'vision') {
      sessionExplicitVision = true;
      queueReconcile();
    }
  }

  function listenMedia(queryList) {
    const handler = () => queueReconcile();
    if (typeof queryList.addEventListener === 'function') {
      queryList.addEventListener('change', handler);
      return () => queryList.removeEventListener?.('change', handler);
    }
    queryList.addListener?.(handler);
    return () => queryList.removeListener?.(handler);
  }

  function start() {
    if (started || cleaned) return transaction;
    started = true;
    transaction = applyTransientSystemPreferencePlan(preview(), { document });
    mediaQueryLists(window).forEach(queryList => cleanups.add(listenMedia(queryList)));
    window?.addEventListener?.('a11y:toggle', onFeatureToggle);
    cleanups.add(() => window?.removeEventListener?.('a11y:toggle', onFeatureToggle));
    const onPageHide = () => cleanup();
    window?.addEventListener?.('pagehide', onPageHide, { once: true });
    cleanups.add(() => window?.removeEventListener?.('pagehide', onPageHide));
    return transaction;
  }

  function cleanup() {
    if (cleaned) return;
    cleaned = true;
    reconcileQueued = false;
    cleanups.forEach(callback => callback());
    cleanups.clear();
    transaction?.rollback?.();
    transaction = null;
  }

  return Object.freeze({
    detect,
    preview,
    apply: plan => applySystemPreferencePlan(plan, context),
    start,
    reconcile,
    cleanup,
  });
}
