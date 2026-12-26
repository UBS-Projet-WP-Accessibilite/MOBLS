import { createGroupToolkit } from './group-toolkit.mjs';
import { filterAutomaticFeatureState } from './language-policy.mjs';

const contextsByWindow = new WeakMap();

function featureDatasetName(key) {
  return `a11y${String(key)
    .split('-')
    .map((part) => `${part.charAt(0).toUpperCase()}${part.slice(1)}`)
    .join('')}`;
}

function readStoredState(preferences, storageKey) {
  try {
    const raw = preferences.get(storageKey);
    if (!raw) {
      return {};
    }
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed)
      ? parsed
      : {};
  } catch {
    return {};
  }
}

/**
 * Shared contract consumed by the legacy adapter and future group initializers.
 * A group initializer receives an isolated scope through initializeGroup(); every
 * subscription and cleanup registered on that scope is released together.
 */
export function createRuntimeContext({
  window,
  document,
  preferences,
  storage,
  contentScope,
  i18n,
  modules,
  searchModel,
  refs = {},
  featureStorageKey = 'a11y-widget-prefs:v1',
  resetStorageKeys = [],
}) {
  const state = filterAutomaticFeatureState(readStoredState(preferences, featureStorageKey), document);
  const handlers = new Map();
  const groupScopes = new Map();
  const groupInitializations = new Map();
  const groupInitializers = new Map();
  const featureFactories = new Map();
  let shellCallbacks = Object.freeze({});
  let uiOwner = null;
  let sectionActivator = null;
  let legacySetter = null;
  let cleaned = false;

  function registerFeature(key, handler) {
    if (typeof handler !== 'function') {
      throw new TypeError('Feature handler must be a function.');
    }
    if (!handlers.has(key)) {
      handlers.set(key, new Set());
    }
    const keyHandlers = handlers.get(key);
    keyHandlers.add(handler);
    let active = true;
    return () => {
      if (!active) {
        return;
      }
      active = false;
      keyHandlers.delete(handler);
      if (!keyHandlers.size) {
        handlers.delete(key);
      }
    };
  }

  function dispatch(key, on, options = {}) {
    const event = new window.CustomEvent('a11y:toggle', {
      detail: { key, on, source: options.source ?? 'runtime' },
    });
    window.dispatchEvent(event);
    notifyHandlers(key, on);
  }

  function notifyHandlers(key, on) {
    const keyHandlers = handlers.get(key);
    if (keyHandlers) {
      keyHandlers.forEach((handler) => {
        try {
          handler(on, key);
        } catch {
          // A third-party handler must not block the remaining integrations.
        }
      });
    }
  }

  function replayFeature(key, value = undefined) {
    const on = value === undefined ? Boolean(state[key] || get(key)) : Boolean(value);
    const datasetName = featureDatasetName(key);
    if (on) {
      document.documentElement.dataset[datasetName] = 'on';
    } else {
      delete document.documentElement.dataset[datasetName];
    }
    notifyHandlers(key, on);
    return on;
  }

  function commit(key, value, options = {}) {
    const on = Boolean(value);
    const datasetName = featureDatasetName(key);
    if (on) {
      document.documentElement.dataset[datasetName] = 'on';
    } else {
      delete document.documentElement.dataset[datasetName];
    }

    dispatch(key, on, options);

    if (on) {
      state[key] = true;
    } else {
      delete state[key];
    }

    if (options.persist) {
      persist();
    }
    return on;
  }

  function get(key) {
    return document.documentElement.dataset[featureDatasetName(key)] === 'on';
  }

  function set(key, value, options = {}) {
    if (legacySetter) {
      legacySetter(key, Boolean(value), options);
      return;
    }
    commit(key, value, { ...options, persist: true, source: options.source ?? 'user' });
  }

  function persist() {
    try {
      preferences.set(featureStorageKey, JSON.stringify(state));
      return true;
    } catch {
      return false;
    }
  }

  function reloadPreferences() {
    const storedState = filterAutomaticFeatureState(readStoredState(preferences, featureStorageKey), document);
    Object.keys(state).forEach((key) => delete state[key]);
    Object.assign(state, storedState);
    return state;
  }

  function applyStoredState(applyFeature) {
    if (typeof applyFeature !== 'function') {
      throw new TypeError('Stored-state applicator must be a function.');
    }
    Object.keys(state).forEach((key) => applyFeature(key, Boolean(state[key])));
  }

  function reset(options = {}) {
    Object.keys(state).forEach((key) => delete state[key]);
    if (options.persist !== false) {
      try {
        preferences.remove(featureStorageKey);
      } catch {
        // A direct-script configuration may not have declared the core key.
      }
      if (options.clearPreferences === true) {
        resetStorageKeys.forEach((storageKey) => {
          if (storageKey === featureStorageKey) return;
          try {
            preferences.remove(storageKey);
          } catch {
            // Preference stores may reject undeclared keys in direct-script use.
          }
        });
      }
    }
  }

  function setLegacySetter(setter) {
    legacySetter = typeof setter === 'function' ? setter : null;
    return () => {
      if (legacySetter === setter) {
        legacySetter = null;
      }
    };
  }

  function createGroupScope(name) {
    if (groupScopes.has(name)) {
      return groupScopes.get(name);
    }
    const cleanups = new Set();
    let scopeCleaned = false;
    const toolkit = createGroupToolkit({
      document,
      contentScope,
      featureCatalog: searchModel,
      idPrefix: `a11y-${name}`,
    });
    cleanups.add(() => toolkit.cleanup());
    const scope = Object.freeze({
      name,
      window,
      document,
      state,
      refs,
      toolkit,
      preferences,
      storage,
      contentScope,
      i18n,
      searchModel,
      get,
      set(...args) {
        return scopeCleaned ? false : set(...args);
      },
      commit(...args) {
        return scopeCleaned ? false : commit(...args);
      },
      dispatch(...args) {
        return scopeCleaned ? false : dispatch(...args);
      },
      runShellCallback(...args) {
        return scopeCleaned ? undefined : runShellCallback(...args);
      },
      registerFeatureFactory(template, factory) {
        const unregister = registerFeatureFactory(template, factory);
        if (scopeCleaned) {
          unregister();
          return () => {};
        }
        cleanups.add(unregister);
        return () => {
          cleanups.delete(unregister);
          unregister();
        };
      },
      registerFeature(key, handler) {
        const unsubscribe = registerFeature(key, handler);
        if (scopeCleaned) {
          unsubscribe();
          return () => {};
        }
        cleanups.add(unsubscribe);
        return () => {
          cleanups.delete(unsubscribe);
          unsubscribe();
        };
      },
      onCleanup(callback) {
        if (typeof callback !== 'function') {
          throw new TypeError('Cleanup callback must be a function.');
        }
        if (scopeCleaned) {
          callback();
          return () => {};
        }
        cleanups.add(callback);
        return () => cleanups.delete(callback);
      },
      cleanup() {
        if (scopeCleaned) {
          return;
        }
        scopeCleaned = true;
        cleanups.forEach((callback) => callback());
        cleanups.clear();
      },
    });
    groupScopes.set(name, scope);
    return scope;
  }

  function initializeGroup(name, initializer) {
    if (cleaned) return Promise.reject(new Error('Runtime context is cleaned.'));
    if (groupInitializations.has(name)) {
      return groupInitializations.get(name);
    }
    if (typeof initializer !== 'function') {
      return Promise.reject(new TypeError('Group initializer must be a function.'));
    }
    const scope = createGroupScope(name);
    let initialization;
    initialization = Promise.resolve()
      .then(() => {
        if (cleaned || groupScopes.get(name) !== scope) throw new Error(`Stale group initialization: ${name}`);
        return initializer(scope);
      })
      .then((service) => {
        if (cleaned || groupScopes.get(name) !== scope || groupInitializations.get(name) !== initialization) {
          scope.cleanup();
          throw new Error(`Stale group initialization: ${name}`);
        }
        return service;
      })
      .catch((error) => {
        if (groupInitializations.get(name) === initialization) groupInitializations.delete(name);
        if (groupScopes.get(name) === scope) groupScopes.delete(name);
        scope.cleanup();
        throw error;
      });
    groupInitializations.set(name, initialization);
    return initialization;
  }

  function cleanupGroup(name) {
    groupScopes.get(name)?.cleanup();
    groupScopes.delete(name);
    groupInitializations.delete(name);
  }

  function registerGroupInitializer(group, initializer) {
    if (typeof initializer !== 'function') {
      throw new TypeError('Group initializer must be a function.');
    }
    if (!groupInitializers.has(group)) groupInitializers.set(group, initializer);
    return () => {
      if (groupInitializers.get(group) === initializer) groupInitializers.delete(group);
    };
  }

  function ensureGroup(group) {
    return initializeGroup(group, async (scope) => {
      runShellCallback('groupLoading', 'loading', true);
      try {
        let initializer = groupInitializers.get(group);
        if (modules?.has(group)) {
          const loaded = await modules.load(group);
          initializer = loaded?.initialize ?? loaded?.default ?? initializer;
        }
        if (typeof initializer !== 'function') {
          throw new Error(`No initializer registered for group: ${group}`);
        }
        const service = await initializer(scope);
        searchModel?.all?.()
          .filter((result) => result.group === group && Boolean(state[result.key]))
          .forEach((result) => replayFeature(result.key, true));
        runShellCallback('groupLoading', 'ready', false);
        return service;
      } catch (error) {
        runShellCallback('groupLoading', 'error', false);
        throw error;
      }
    });
  }

  function registerSectionActivator(activator) {
    if (typeof activator !== 'function') {
      throw new TypeError('Section activator must be a function.');
    }
    if (sectionActivator && sectionActivator !== activator) {
      throw new Error('A section activator is already registered.');
    }
    sectionActivator = activator;
    let active = true;
    return () => {
      if (active && sectionActivator === activator) {
        sectionActivator = null;
      }
      active = false;
    };
  }

  function registerFeatureFactory(template, factory) {
    if (typeof template !== 'string' || !template || typeof factory !== 'function') {
      throw new TypeError('Feature factory requires a template and a function.');
    }
    const existing = featureFactories.get(template);
    if (existing && existing !== factory) {
      throw new Error(`A feature factory is already registered for: ${template}`);
    }
    featureFactories.set(template, factory);
    return () => {
      if (featureFactories.get(template) === factory) featureFactories.delete(template);
    };
  }

  function createFeature(template, feature) {
    const factory = featureFactories.get(template);
    return typeof factory === 'function' ? factory(feature) : null;
  }

  function activateSection(sectionId, options = {}) {
    if (!sectionActivator) {
      return Promise.reject(new Error('No section activator is registered.'));
    }
    return Promise.resolve(sectionActivator(sectionId, options));
  }

  async function activateResult(result) {
    if (!result?.group) {
      throw new TypeError('Search result group is required.');
    }
    const service = await ensureGroup(result.group);
    if (typeof service?.activateResult !== 'function') {
      throw new Error(`Group cannot activate search results: ${result.group}`);
    }
    const activation = await service.activateResult(result);
    if (result.sectionId && activation?.skipSectionActivation !== true) {
      await activateSection(result.sectionId, { result, service });
    }
    return activation;
  }

  function setShellCallbacks(callbacks = {}) {
    shellCallbacks = Object.freeze({ ...shellCallbacks, ...callbacks });
  }

  function runShellCallback(name, ...args) {
    return typeof shellCallbacks[name] === 'function'
      ? shellCallbacks[name](...args)
      : undefined;
  }

  function claimUiOwnership(owner) {
    if (uiOwner && uiOwner !== owner) return false;
    uiOwner = owner;
    return true;
  }

  function hasUiOwnership(owner = undefined) {
    return owner === undefined ? Boolean(uiOwner) : uiOwner === owner;
  }

  function releaseUiOwnership(owner) {
    if (uiOwner === owner) uiOwner = null;
  }

  function cleanup() {
    if (cleaned) {
      return;
    }
    cleaned = true;
    groupScopes.forEach((scope) => scope.cleanup());
    groupScopes.clear();
    groupInitializations.clear();
    groupInitializers.clear();
    featureFactories.clear();
    handlers.clear();
    sectionActivator = null;
    legacySetter = null;
  }

  const api = Object.freeze({ registerFeature, get, set });

  return Object.freeze({
    api,
    state,
    refs,
    preferences,
    storage,
    contentScope,
    i18n,
    modules,
    searchModel,
    registerFeature,
    get,
    set,
    commit,
    dispatch,
    replayFeature,
    persist,
    reloadPreferences,
    applyStoredState,
    reset,
    setLegacySetter,
    createGroupScope,
    initializeGroup,
    cleanupGroup,
    registerGroupInitializer,
    ensureGroup,
    registerSectionActivator,
    activateSection,
    registerFeatureFactory,
    createFeature,
    activateResult,
    setShellCallbacks,
    runShellCallback,
    claimUiOwnership,
    hasUiOwnership,
    releaseUiOwnership,
    cleanup,
  });
}

export function getOrCreateRuntimeContext(options) {
  const existing = contextsByWindow.get(options.window);
  if (existing) {
    return existing;
  }
  const context = createRuntimeContext(options);
  contextsByWindow.set(options.window, context);
  return context;
}
