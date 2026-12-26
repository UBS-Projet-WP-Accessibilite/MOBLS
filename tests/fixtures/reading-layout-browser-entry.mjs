import { initialize } from '../../src/js/groups/reading.mjs';

const { document } = globalThis;
const handlers = new Map();
const factories = new Map();
const cleanups = [];
const contentRoot = document.querySelector('[data-a11y-content-root]');
const widgetRoot = document.querySelector('#a11y-widget-root');

const scope = {
  window: globalThis,
  document: globalThis.document,
  storage: globalThis.localStorage,
  refs: { root: widgetRoot },
  toolkit: {
    root: () => contentRoot,
    queryAll: selector => Array.from(document.querySelectorAll(selector)),
    isExempt: node => Boolean(node?.closest?.('[data-a11y-exempt], #a11y-widget-root')),
  },
  set() {},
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

const formInput = document.querySelector('#form-value');
formInput.setSelectionRange(2, 6);
const snapshots = {
  formValue: formInput.value,
  table: document.querySelector('#data-table').innerHTML,
  code: document.querySelector('#code-sample').innerHTML,
  editable: document.querySelector('#editable-sample').innerHTML,
};

const service = initialize(scope);
const card = factories.get('dyslexie-highlighter')({
  slug: 'cognitif-dyslexie',
  advanced_options_label: 'Show reading options',
  hide_advanced_options_label: 'Hide reading options',
  settings: {
    label: 'Reading layout and highlighting',
    hint: 'Editable reading preferences',
    aria_label: 'Configure reading layout and highlighting',
    preset_label: 'Quick settings',
    preset_hint: 'Editable starting points',
    preset_soft_label: 'Soft airy',
    preset_strong_label: 'Strong airy',
    preset_calm_label: 'Calm contrast',
    preset_spacing_label: 'Text spacing reference',
    layout_label: 'Reading layout',
    layout_hint: 'Edit each value directly or use the slider.',
    font_label: 'Text font',
    font_option_default: 'Site font',
    font_option_arial: 'Arial',
    font_option_verdana: 'Verdana',
    font_option_trebuchet: 'Trebuchet MS',
    font_option_comic: 'Comic Sans MS',
    font_option_open: 'OpenDyslexic',
    font_option_dyslexic: 'OpenDyslexic Alta',
    font_option_luciole: 'Luciole',
    font_option_atkinson: 'Atkinson Hyperlegible',
    font_option_inconstant: 'Inconstant',
    font_option_accessible_dfa: 'Accessible DfA',
    size_label: 'Text size',
    line_label: 'Line spacing',
    letter_spacing_label: 'Letters',
    word_spacing_label: 'Words',
    paragraph_spacing_label: 'Paragraphs',
    line_length_label: 'Line length',
    align_left_label: 'Align text to the left',
    remove_patterns_label: 'Remove visual patterns',
    style_semantics_hint: 'Display preferences preserve source semantics.',
    disable_italic_label: 'Display italic text upright',
    disable_bold_label: 'Display bold text at regular weight',
    pattern_label: 'Highlight patterns',
    pattern_hint: 'Code and editable content are excluded.',
    pattern_none_label: 'None',
    pattern_graphemes_label: 'Graphemes',
    pattern_confusions_label: 'Confusions',
    pattern_morphemes_label: 'Morphemes',
    letter_label: 'Characters to highlight',
    letter_placeholder: 'Up to four characters',
    color_label: 'Highlight color',
    accent_label: 'Take accents into account',
    reset_label: 'Reset text settings',
  },
});
widgetRoot.appendChild(card);
handlers.get('cognitif-dyslexie')(true);
service.applyDyslexiaLayoutPreset('spacing');
service.setDyslexia({ letter: 'b' });

globalThis.__a11yReadingLayoutTest = Object.freeze({
  service,
  handlers,
  factories,
  card,
  cleanups,
  snapshots,
});
