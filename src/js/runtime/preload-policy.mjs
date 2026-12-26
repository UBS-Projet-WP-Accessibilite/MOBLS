const installationsByWindow = new WeakMap();

export function connectionAllowsPreload(navigatorObject = {}) {
  const connection = navigatorObject.connection
    || navigatorObject.mozConnection
    || navigatorObject.webkitConnection;

  return !connection?.saveData && !['slow-2g', '2g'].includes(connection?.effectiveType);
}

export function selectRuntimePreloadGroups(groups = [], preferences = {}) {
  const names = Array.from(groups ?? []).filter(name => typeof name === 'string' && name);
  return preferences.forcedColors === true
    ? names.filter(name => name !== 'vision')
    : names;
}

export function installRuntimePreload({
  window,
  navigator,
  launcher,
  preload = () => Promise.resolve(),
}) {
  const existingInstallation = installationsByWindow.get(window);
  if (existingInstallation) {
    return existingInstallation;
  }

  function preloadRuntime() {
    if (!connectionAllowsPreload(navigator)) return;
    Promise.resolve(preload()).catch(() => {
      // A failed speculative import is retried when the group is requested.
    });
  }


  let initialTimeout = null;
  let deferredTimeout = null;
  let idleCallback = null;

  launcher?.addEventListener('pointerenter', preloadRuntime, { once: true, passive: true });
  launcher?.addEventListener('focus', preloadRuntime, { once: true });

  if (connectionAllowsPreload(navigator)) {
    const scheduleIdlePreload = () => {
      if ('requestIdleCallback' in window) {
        idleCallback = window.requestIdleCallback(preloadRuntime, { timeout: 30000 });
      } else {
        deferredTimeout = window.setTimeout(preloadRuntime, 30000);
      }
    };

    initialTimeout = window.setTimeout(scheduleIdlePreload, 10000);
  }

  const installation = Object.freeze({
    cleanup() {
      launcher?.removeEventListener('pointerenter', preloadRuntime);
      launcher?.removeEventListener('focus', preloadRuntime);
      if (initialTimeout !== null) {
        window.clearTimeout(initialTimeout);
      }
      if (deferredTimeout !== null) {
        window.clearTimeout(deferredTimeout);
      }
      if (idleCallback !== null && 'cancelIdleCallback' in window) {
        window.cancelIdleCallback(idleCallback);
      }
      installationsByWindow.delete(window);
    },
  });
  installationsByWindow.set(window, installation);
  return installation;
}
