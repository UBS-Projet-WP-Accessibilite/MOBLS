/* global document, window */
import { initializeReaderView } from '../../src/js/groups/reader-view.mjs';

const handlers = new Map();
const factories = new Map();
const cleanups = [];
const root = document.querySelector('[data-a11y-content-root]');

const scope = {
  window,
  document,
  toolkit: {
    root: () => root,
    isExempt: (node) => Boolean(node?.closest?.('[data-a11y-exempt], #a11y-widget-root')),
  },
  set(key, on) {
    const datasetName = `a11y${key.replace(/-([a-z])/g, (match, char) => char.toUpperCase()).replace(/^./, char => char.toUpperCase())}`;
    if (on) document.documentElement.dataset[datasetName] = 'on';
    else delete document.documentElement.dataset[datasetName];
    handlers.get(key)?.(on);
  },
  registerFeatureFactory(name, factory) {
    factories.set(name, factory);
  },
  registerFeature(name, handler) {
    handlers.set(name, handler);
  },
  onCleanup(callback) {
    cleanups.push(callback);
  },
};

const service = initializeReaderView(scope);
const settings = {
  reveal_label: 'Show hidden visual: {label}',
  hide_label: 'Hide visual again: {label}',
  hidden_summary: 'A visual is hidden in this reading view.',
  unknown_media_label: 'visual content',
};
[
  ['lecture-texte-seul', 'Text only mode'],
  ['lecture-masquer-images', 'Hide images'],
  ['cognitif-reduire-distractions', 'Reduce distractions'],
].forEach(([slug, label]) => {
  document.querySelector('#a11y-widget-root').appendChild(factories.get('reader-view-toggle')({
    slug,
    label,
    aria_label: label,
    hint: `${label} fixture`,
    settings,
  }));
});

const field = document.querySelector('#fixture-field');
field.focus();
field.setSelectionRange(2, 7);

globalThis.__a11yReaderViewTest = {
  handlers,
  service,
  set: scope.set,
  cleanup() {
    cleanups.forEach((callback) => callback());
  },
};
