import { createSystemPreferenceService } from '../../src/js/runtime/system-preferences.mjs';

const writes = [];
const context = {
  state: {},
  storage: {
    getItem: key => globalThis.localStorage.getItem(key),
    setItem(key, value) {
      writes.push([key, value]);
      globalThis.localStorage.setItem(key, value);
    },
  },
  searchModel: {
    all: () => [],
    get: () => null,
  },
};

const service = createSystemPreferenceService({
  window: globalThis,
  document: globalThis.document,
  context,
});

service.start();
globalThis.__a11ySystemPreferenceTest = Object.freeze({ service, writes });
