import { initialize, TTS_HIGHLIGHT_NAME } from '../../src/js/groups/audio.mjs';

const listeners = new Map();
const voices = [];
const spoken = [];
const synthesis = {
  paused: false,
  cancelCount: 0,
  pauseCount: 0,
  resumeCount: 0,
  getVoices: () => voices,
  speak(utterance) { spoken.push(utterance); },
  cancel() { this.cancelCount += 1; },
  pause() { this.paused = true; this.pauseCount += 1; },
  resume() { this.paused = false; this.resumeCount += 1; },
  addEventListener(type, handler) {
    if (!listeners.has(type)) listeners.set(type, new Set());
    listeners.get(type).add(handler);
  },
  removeEventListener(type, handler) { listeners.get(type)?.delete(handler); },
  dispatch(type) { for (const handler of listeners.get(type) ?? []) handler(); },
};

class ControlledUtterance {
  constructor(text) { this.text = text; }
}

const audioWindow = {
  speechSynthesis: synthesis,
  SpeechSynthesisUtterance: ControlledUtterance,
  MutationObserver: globalThis.MutationObserver,
  navigator: globalThis.navigator,
  NodeFilter: globalThis.NodeFilter,
  CSS: globalThis.CSS,
  Highlight: globalThis.Highlight,
  getComputedStyle: globalThis.getComputedStyle.bind(globalThis),
  getSelection: globalThis.getSelection.bind(globalThis),
  setTimeout: globalThis.setTimeout.bind(globalThis),
  clearTimeout: globalThis.clearTimeout.bind(globalThis),
};
const document = globalThis.document;
const contentRoot = document.querySelector('[data-a11y-content-root]');
const widgetRoot = document.querySelector('#a11y-widget-root');
const handlers = new Map();
const factories = new Map();
const cleanups = [];
const service = initialize({
  window: audioWindow,
  document,
  storage: globalThis.localStorage,
  refs: { root: widgetRoot },
  toolkit: {
    root: () => contentRoot,
    queryAll: selector => Array.from(contentRoot.querySelectorAll(selector)),
    isExempt: node => Boolean(node?.closest?.('[data-a11y-exempt], #a11y-widget-root')),
  },
  set() {},
  registerFeatureFactory(name, factory) { factories.set(name, factory); },
  registerFeature(name, handler) { handlers.set(name, handler); },
  onCleanup(callback) { cleanups.push(callback); },
});

const card = factories.get('text-to-speech')({
  slug: 'audition-text-to-speech',
  label: 'Reading aloud',
  hint: 'Comfort reading: does not replace a screen reader.',
  aria_label: 'Enable comfort reading aloud',
  settings: {
    intro: 'Comfort reading for selected text or the main page content.',
    mode_label: 'Reading mode',
    mode_hint: 'Choose a source before reading.',
    mode_selection: 'Selection',
    mode_page: 'Full page',
    controls_label: 'Controls',
    play_label: 'Read',
    pause_label: 'Pause',
    resume_label: 'Resume',
    stop_label: 'Stop',
    status_ready: 'Ready to read',
    status_selection: 'Select text then press Read.',
    status_page: 'Ready to read the whole page.',
    status_playing: 'Now reading…',
    status_paused: 'Playback paused',
    status_stopped: 'Playback stopped',
    status_finished: 'Reading finished',
    status_error: 'Reading error',
    error_no_text: 'No text to read.',
    error_not_allowed: 'The browser or system blocked speech playback.',
    error_audio: 'Audio output is unavailable or busy.',
    error_network: 'The voice service could not be reached.',
    error_voice: 'The selected voice is no longer available.',
    error_language: 'No voice is available for this language.',
    error_text_too_long: 'The text is too long for this voice.',
    unsupported: 'Text-to-speech is unavailable.',
    volume_label: 'Volume',
    volume_decrease: 'Decrease volume',
    volume_increase: 'Increase volume',
    rate_label: 'Reading speed',
    rate_normal: 'Normal (1×)',
    rate_hint: 'Choose a comfortable speed.',
    voice_label: 'Voice',
    voice_hint: 'A remote voice may send text to an external speech service.',
    voice_default: 'Browser voice (automatic)',
    voice_auto: 'Browser voice (automatic)',
    voice_local_label: 'local voice',
    voice_remote_label: 'remote voice',
    tracking_hint: 'The current word is highlighted when timing is available; otherwise the current phrase is shown.',
    tracking_unavailable: 'Visual tracking is not available in this browser.',
    compact_label: 'Audio playback controls',
  },
});
widgetRoot.appendChild(card);
handlers.get('audition-text-to-speech')(true);
card.querySelector('details').open = true;

globalThis.__a11yAudioPlaybackTest = Object.freeze({
  service,
  synthesis,
  spoken,
  voices,
  card,
  contentRoot,
  handlers,
  cleanups,
  highlightName: TTS_HIGHLIGHT_NAME,
  fire(index, type, event = {}) {
    spoken[index]?.[`on${type}`]?.(event);
  },
  setVoices(next) {
    voices.splice(0, voices.length, ...next);
    synthesis.dispatch('voiceschanged');
  },
});
