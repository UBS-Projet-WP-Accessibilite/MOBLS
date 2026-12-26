function getDefaultStorage() {
  try {
    return globalThis.localStorage ?? null;
  } catch {
    return null;
  }
}

function normalizeOptions(keysOrOptions, storage) {
  if (
    keysOrOptions &&
    !Array.isArray(keysOrOptions) &&
    typeof keysOrOptions === 'object' &&
    Object.hasOwn(keysOrOptions, 'keys')
  ) {
    return {
      keys: keysOrOptions.keys,
      storage: Object.hasOwn(keysOrOptions, 'storage')
        ? keysOrOptions.storage
        : getDefaultStorage(),
    };
  }

  return {
    keys: keysOrOptions,
    storage: storage === undefined ? getDefaultStorage() : storage,
  };
}

/**
 * A small Web Storage-compatible preference store restricted to known keys.
 * Values intentionally remain strings so existing v1 storage formats are not
 * rewritten or double-encoded by this infrastructure layer.
 */
export class PreferenceStore {
  #keys;

  #storage;

  #memory = new Map();

  constructor(keysOrOptions = [], storage = undefined) {
    const options = normalizeOptions(keysOrOptions, storage);
    const keys = Array.from(options.keys ?? []);

    keys.forEach((key) => {
      if (typeof key !== 'string' || key.length === 0) {
        throw new TypeError('Preference keys must be non-empty strings.');
      }
    });

    this.#keys = new Set(keys);
    this.#storage = options.storage ?? null;
  }

  get(key) {
    this.#assertKnownKey(key);

    if (this.#storage) {
      try {
        const value = this.#storage.getItem(key);

        if (value === null) {
          this.#memory.delete(key);
          return null;
        }

        const stringValue = String(value);
        this.#memory.set(key, stringValue);
        return stringValue;
      } catch {
        this.#storage = null;
      }
    }

    return this.#memory.get(key) ?? null;
  }

  set(key, value) {
    this.#assertKnownKey(key);

    const stringValue = String(value);
    this.#memory.set(key, stringValue);

    if (this.#storage) {
      try {
        this.#storage.setItem(key, stringValue);
      } catch {
        this.#storage = null;
      }
    }

    return stringValue;
  }

  remove(key) {
    this.#assertKnownKey(key);
    this.#memory.delete(key);

    if (this.#storage) {
      try {
        this.#storage.removeItem(key);
      } catch {
        this.#storage = null;
      }
    }
  }

  clear() {
    this.#memory.clear();

    if (!this.#storage) {
      return;
    }

    for (const key of this.#keys) {
      try {
        this.#storage.removeItem(key);
      } catch {
        this.#storage = null;
        return;
      }
    }
  }

  #assertKnownKey(key) {
    if (!this.#keys.has(key)) {
      throw new RangeError(`Unknown preference key: ${String(key)}`);
    }
  }
}

export default PreferenceStore;
