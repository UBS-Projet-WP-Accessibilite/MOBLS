export function getSafeLocalStorage(windowObject) {
  try {
    return windowObject.localStorage ?? null;
  } catch {
    return null;
  }
}

/**
 * Web Storage facade for legacy modules. Declared v1 keys go through
 * PreferenceStore; extension keys retain a native/memory compatibility path.
 */
export function createRuntimeStorageAdapter({ preferences, nativeStorage = null }) {
  const memory = new Map();
  let storage = nativeStorage;

  return Object.freeze({
    getItem(key) {
      try {
        return preferences.get(key);
      } catch {
        // Unknown extension keys continue through the compatibility storage.
      }
      if (storage) {
        try {
          const value = storage.getItem(key);
          if (value !== null) {
            memory.set(key, String(value));
          }
          return value;
        } catch {
          storage = null;
        }
      }
      return memory.get(key) ?? null;
    },
    setItem(key, value) {
      const normalized = String(value);
      memory.set(key, normalized);
      try {
        preferences.set(key, normalized);
        return;
      } catch {
        // Unknown extension keys continue through the compatibility storage.
      }
      if (storage) {
        try {
          storage.setItem(key, normalized);
        } catch {
          storage = null;
        }
      }
    },
    removeItem(key) {
      memory.delete(key);
      try {
        preferences.remove(key);
        return;
      } catch {
        // Unknown extension keys continue through the compatibility storage.
      }
      if (storage) {
        try {
          storage.removeItem(key);
        } catch {
          storage = null;
        }
      }
    },
  });
}
