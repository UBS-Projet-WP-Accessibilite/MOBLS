export function createPublicApiRuntime({
  context,
}) {
  if (!context || typeof context.set !== 'function') {
    throw new TypeError('The runtime context is required.');
  }

  const api = Object.freeze({
    registerFeature(key, handler) {
      return context.registerFeature(key, handler);
    },
    get(key) {
      return context.get(key);
    },
    set(key, value) {
      context.set(key, Boolean(value));
      const result = context.searchModel?.get?.(key);
      if (result?.group) {
        context.ensureGroup(result.group).catch(() => {
          // The committed preference remains available for a later retry.
        });
      }
    },
  });

  return Object.freeze({ api });
}
