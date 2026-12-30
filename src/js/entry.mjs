import { PreferenceStore } from './core/preference-store.mjs';
import { ContentScope } from './core/content-scope.mjs';
import { ModuleRegistry } from './core/module-registry.mjs';
import { readRuntimeConfig, createRuntimeI18n } from './runtime/config.mjs';
import { createRuntimeUiState } from './runtime/ui-state.mjs';
import { loadRuntimeStyles } from './runtime/style-loader.mjs';
import { createPublicApiRuntime } from './runtime/public-api.mjs';
import { installRuntimePreload, selectRuntimePreloadGroups } from './runtime/preload-policy.mjs';
import { getOrCreateRuntimeContext } from './runtime/runtime-context.mjs';
import {
  createRuntimeStorageAdapter,
  getSafeLocalStorage,
} from './runtime/storage-adapter.mjs';
import { createFeatureSearchModel } from './runtime/feature-catalog.mjs';
import { createFeatureController } from './runtime/feature-controller.mjs';
import { initializeCoreFeatures } from './runtime/core-features.mjs';
import { createUserState } from './runtime/user-state.mjs';
import { initializeShell } from './runtime/shell.mjs';
import { createSystemPreferenceService } from './runtime/system-preferences.mjs';
import { createScopeRules } from './runtime/scope-rules.mjs';

const configElement = document.querySelector('[data-role="a11y-runtime-config"]');
const config = readRuntimeConfig(configElement);
const root = document.getElementById('a11y-widget-root');
const launcher = document.getElementById('a11y-launcher');
const panel = document.getElementById('a11y-panel');
const status = root?.querySelector('[data-role="runtime-status"]') ?? null;
const storageKeys = Array.isArray(config.storageKeys) ? config.storageKeys : [];
const resetStorageKeys = Array.isArray(config.resetStorageKeys) ? config.resetStorageKeys : [];
const preferences = new PreferenceStore(storageKeys);
const storage = createRuntimeStorageAdapter({
  preferences,
  nativeStorage: getSafeLocalStorage(window),
});
const contentScope = new ContentScope({ document, selector: config.contentSelector, strict: config.contentSelectorStrict === true });
const contentRoot = contentScope.root();
const modules = new ModuleRegistry();
const i18n = createRuntimeI18n(config);
const featureDataElement = document.querySelector('[data-role="feature-data"]');
let sections = [];
try {
  const parsedSections = JSON.parse(featureDataElement?.textContent || '[]');
  sections = Array.isArray(parsedSections) ? parsedSections : [];
} catch {
  sections = [];
}
const searchModel = createFeatureSearchModel(Array.isArray(sections) ? sections : []);
const uiState = createRuntimeUiState({ root, panel, launcher, status });
const context = getOrCreateRuntimeContext({
  window,
  document,
  preferences,
  storage,
  contentScope,
  i18n,
  modules,
  searchModel,
  resetStorageKeys,
  refs: Object.freeze({ root, launcher, panel, status }),
});
const scopeRules = createScopeRules({ window, contentScope });
contentRoot?.setAttribute('data-a11y-content-root', '');
if (Array.isArray(config.exemptionSelectors)) {
  config.exemptionSelectors.forEach(selector => {
    if (typeof selector === 'string' && selector) {
      scopeRules.register(selector, element => scopeRules.exempt(element));
    }
  });
}
scopeRules.start();
const systemPreferences = createSystemPreferenceService({ window, document, context });

function importRuntimeModule(url) {
  return import(url);
}

function groupStyles(name) {
  return Array.isArray(config.styles?.[name]) ? config.styles[name] : config.styles;
}

async function initializeLoadedGroup(name, loaded, scope) {
  const initializer = loaded?.initialize ?? loaded?.default;
  if (typeof initializer !== 'function') {
    throw new TypeError(`Module group has no initializer: ${name}`);
  }
  await loadRuntimeStyles(document, groupStyles(name));
  return initializer(scope);
}

if (config.modules && typeof config.modules === 'object') {
  Object.entries(config.modules).forEach(([name, url]) => {
    if (typeof url === 'string' && url) {
      modules.register(name, async () => {
        const loaded = await importRuntimeModule(url);
        return Object.freeze({
          ...loaded,
          initialize: (scope) => initializeLoadedGroup(name, loaded, scope),
        });
      });
    }
  });
}
systemPreferences.start();

const publicRuntime = createPublicApiRuntime({
  context,
});

if (!window.A11yWidget) {
  window.A11yWidget = publicRuntime.api;
}

export const userState = createUserState({ document, context, storage });
export const featureController = createFeatureController({ document, context, sections, userState });
export const coreFeatures = initializeCoreFeatures({ document, context, systemPreferences, profileController: featureController });
export const shell = initializeShell({
  window,
  document,
  context,
  featureController,
  initialSectionId: sections[0]?.id || sections[0]?.slug || '',
});
context.setShellCallbacks({ open: shell.open, close: shell.close, renderSearch: shell.renderSearch });
let activeGroupLoads = 0;
context.setShellCallbacks({
  groupLoading(statusKey, isBusy) {
    activeGroupLoads = Math.max(0, activeGroupLoads + (isBusy ? 1 : -1));
    uiState.setBusy(activeGroupLoads > 0);
    uiState.setStatus(i18n.t(statusKey));
  },
});

void featureController.restoreStoredFeatures();

installRuntimePreload({
  window,
  navigator,
  launcher,
  preload: () => modules.preload(selectRuntimePreloadGroups(
    Object.keys(config.modules ?? {}),
    systemPreferences.detect(),
  )),
});

window.A11yWidgetRuntime = Object.freeze({
  context,
  preferences,
  storage,
  contentScope,
  modules,
  i18n,
  scopeRules,
  systemPreferences,
});
