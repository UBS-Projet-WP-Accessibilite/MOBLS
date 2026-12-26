/**
 * Registers lazy module importers and deduplicates concurrent or repeated loads.
 */
export class ModuleRegistry {
  #importers = new Map();

  #loads = new Map();

  has(name) {
    return this.#importers.has(name);
  }

  register(name, importer) {
    if (typeof name !== 'string' || name.length === 0) {
      throw new TypeError('Module name must be a non-empty string.');
    }

    if (typeof importer !== 'function') {
      throw new TypeError(`Importer for "${name}" must be a function.`);
    }

    if (this.#importers.has(name)) {
      throw new Error(`Module already registered: ${name}`);
    }

    this.#importers.set(name, importer);
    return this;
  }

  load(name) {
    if (this.#loads.has(name)) {
      return this.#loads.get(name);
    }

    const importer = this.#importers.get(name);

    if (!importer) {
      return Promise.reject(new Error(`Unknown module: ${String(name)}`));
    }

    const load = Promise.resolve().then(() => importer());
    this.#loads.set(name, load);

    load.catch(() => {
      if (this.#loads.get(name) === load) {
        this.#loads.delete(name);
      }
    });

    return load;
  }

  preload(names = undefined) {
    const selectedNames = names === undefined
      ? Array.from(this.#importers.keys())
      : typeof names === 'string'
        ? [names]
        : Array.from(names);

    return Promise.all(selectedNames.map((name) => this.load(name)));
  }
}

export default ModuleRegistry;
