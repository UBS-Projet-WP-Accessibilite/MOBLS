import assert from 'node:assert/strict';
import { readFile, stat } from 'node:fs/promises';
import test from 'node:test';
import {
  initialize,
  prepareTtsChunks,
  prepareTtsSegments,
  resolveTtsTrackingRange,
  TTS_MAX_CHUNK_SIZE,
  TTS_PLAYBACK_STATES,
  TTS_STORAGE_KEY,
  transitionTtsPlaybackState,
} from '../src/js/groups/audio.mjs';

function eventTarget() {
  const listeners = new Map();
  return {
    listeners,
    addEventListener(type, handler) {
      if (!listeners.has(type)) listeners.set(type, new Set());
      listeners.get(type).add(handler);
    },
    removeEventListener(type, handler) { listeners.get(type)?.delete(handler); },
    dispatch(type, event = {}) { for (const handler of listeners.get(type) ?? []) handler(event); },
  };
}

function element(tag = 'div') {
  const attrs = new Map();
  return Object.assign(eventTarget(), { nodeType: 1, tagName: tag.toUpperCase(), children: [], dataset: {}, textContent: '', style: {}, isConnected: true,
    appendChild(child) { this.children.push(child); child.parentNode = this; return child; },
    replaceChildren(...children) { this.children = children; },
    setAttribute(key, value) { attrs.set(key, String(value)); }, getAttribute(key) { return attrs.get(key) ?? null; },
    remove() { this.isConnected = false; }, closest() { return null; }, classList: { toggle() {}, add() {}, remove() {} },
  });
}

function renderedText(node) { return [node.textContent, ...(node.children || []).flatMap(renderedText)].filter(Boolean); }
function descendants(node) { return [node, ...(node.children || []).flatMap(descendants)]; }

function fixture(storage = new Map(), options = {}) {
  const documentTarget = eventTarget();
  const synthTarget = eventTarget();
  const spoken = [];
  const voices = options.voices ?? [];
  Object.assign(synthTarget, {
    paused: false,
    cancelCount: 0,
    pauseCount: 0,
    resumeCount: 0,
    getVoices: () => voices,
    cancel() { this.cancelCount += 1; },
    speak(utterance) {
      if (options.speakError) throw options.speakError;
      spoken.push(utterance);
    },
    pause() { this.paused = true; this.pauseCount += 1; },
    resume() { this.paused = false; this.resumeCount += 1; },
  });
  const cleanups = [];
  const factories = new Map();
  const handlers = new Map();
  const root = element('main');
  root.textContent = options.pageText ?? 'Page text for speech';
  root.setAttribute('lang', options.rootLanguage ?? '');
  root.cloneNode = () => ({ innerText: root.textContent, querySelectorAll: () => [] });
  const html = element('html');
  html.setAttribute('lang', options.documentLanguage ?? 'fr-FR');
  const selectionState = options.selectionState ?? { text: '', node: null };
  const observerRef = { current: null };
  const document = Object.assign(documentTarget, {
    body: element('body'),
    documentElement: html,
    getElementById: () => null,
    createElement: element,
  });
  class MockMutationObserver {
    constructor(callback) { this.callback = callback; this.disconnected = false; observerRef.current = this; }
    observe() {}
    disconnect() { this.disconnected = true; }
  }
  const window = {
    speechSynthesis: synthTarget,
    SpeechSynthesisUtterance: class { constructor(text) { this.text = text; } },
    MutationObserver: options.observeLanguages ? MockMutationObserver : undefined,
    navigator: { language: options.navigatorLanguage ?? 'en-US' },
    getSelection: () => ({
      rangeCount: selectionState.node ? 1 : 0,
      getRangeAt: () => ({ commonAncestorContainer: selectionState.node }),
      toString: () => selectionState.text,
    }),
    setTimeout,
  };
  const adapter = storage instanceof Map ? {
    getItem: (key) => storage.get(key) ?? null,
    setItem: (key, value) => storage.set(key, value),
    removeItem: (key) => storage.delete(key),
  } : storage;
  const scope = {
    window, document, storage: adapter, refs: {}, toolkit: { root: () => root },
    set() {},
    onCleanup(callback) { cleanups.push(callback); return () => {}; },
    registerFeatureFactory(name, factory) { factories.set(name, factory); cleanups.push(() => factories.delete(name)); },
    registerFeature(name, handler) { handlers.set(name, handler); cleanups.push(() => handlers.delete(name)); },
  };
  return { scope, cleanups, factories, handlers, documentTarget, synthTarget, storage, spoken, voices, root, html, selectionState, observerRef };
}

test('audio chunking keeps bounded recoverable chunks', () => {
  const result = prepareTtsChunks(Array.from({ length: 300 }, (_, index) => `Phrase ${index}.`).join(' '));
  assert.ok(result.chunks.length > 1);
  assert.equal(result.chunks.length, result.offsets.length);
  result.chunks.forEach((chunk, index) => {
    assert.ok(chunk.length <= TTS_MAX_CHUNK_SIZE);
    assert.equal(result.text.slice(result.offsets[index], result.offsets[index] + chunk.length), chunk);
  });
  assert.equal(prepareTtsChunks('a'.repeat(120000)).text.length, 60000);
});

test('tracking segments keep sentence-sized fallbacks and exact source offsets', () => {
  const result = prepareTtsSegments('Première phrase. Deuxième phrase ! Une fin sans ponctuation', 'fr-FR');
  assert.deepEqual(result.chunks, ['Première phrase.', 'Deuxième phrase !', 'Une fin sans ponctuation']);
  result.chunks.forEach((chunk, index) => {
    assert.ok(chunk.length <= TTS_MAX_CHUNK_SIZE);
    assert.equal(result.text.slice(result.offsets[index], result.offsets[index] + chunk.length), chunk);
  });
  assert.ok(prepareTtsSegments('a'.repeat(3000)).chunks.every(chunk => chunk.length <= TTS_MAX_CHUNK_SIZE));
});

test('tracking ranges distinguish reliable words from the phrase fallback', () => {
  const text = 'Bonjour bateau stable.';
  assert.deepEqual(
    resolveTtsTrackingRange(text),
    { start: 0, end: text.length, mode: 'phrase', reliable: false },
  );
  assert.deepEqual(
    resolveTtsTrackingRange(text, { charIndex: 8, name: 'word' }, { boundaryEvent: true, language: 'fr-FR' }),
    { start: 8, end: 14, mode: 'word', reliable: true },
  );
  assert.deepEqual(
    resolveTtsTrackingRange(text, { charIndex: 8, charLength: 6, name: 'word' }, { boundaryEvent: true }),
    { start: 8, end: 14, mode: 'word', reliable: true },
  );
  assert.deepEqual(
    resolveTtsTrackingRange('Une phrase. Une autre.', { charIndex: 12, charLength: 10, name: 'sentence' }, { boundaryEvent: true }),
    { start: 12, end: 22, mode: 'phrase', reliable: true },
  );
});

test('playback state machine accepts only explicit transitions', () => {
  assert.deepEqual(TTS_PLAYBACK_STATES, ['idle', 'queued', 'playing', 'paused', 'stopped', 'finished', 'error', 'unsupported']);
  assert.deepEqual(transitionTtsPlaybackState('idle', 'PAUSE'), { state: 'idle', accepted: false });
  assert.deepEqual(transitionTtsPlaybackState('idle', 'PLAY'), { state: 'queued', accepted: true });
  assert.deepEqual(transitionTtsPlaybackState('queued', 'START'), { state: 'playing', accepted: true });
  assert.deepEqual(transitionTtsPlaybackState('playing', 'PAUSE'), { state: 'paused', accepted: true });
  assert.deepEqual(transitionTtsPlaybackState('paused', 'RESUME'), { state: 'playing', accepted: true });
  assert.deepEqual(transitionTtsPlaybackState('playing', 'END'), { state: 'finished', accepted: true });
  assert.deepEqual(transitionTtsPlaybackState('finished', 'START'), { state: 'finished', accepted: false });
});

test('pause, resume and rate change restart at a reliable boundary while stale events are ignored', () => {
  const item = fixture();
  const service = initialize(item.scope);
  item.handlers.get('audition-text-to-speech')(true);
  assert.equal(service.play({ text: 'Bonjour bateau stable.', language: 'fr-FR' }), true);
  const first = item.spoken[0];
  assert.equal(service.getPlaybackState().state, 'queued');
  first.onstart();
  first.onboundary({ charIndex: 7, name: 'word' });
  assert.deepEqual(
    { state: service.getPlaybackState().state, boundary: service.getPlaybackState().boundary, reliable: service.getPlaybackState().boundaryReliable },
    { state: 'playing', boundary: 7, reliable: true },
  );
  assert.equal(service.pause(), true);
  assert.equal(service.getPlaybackState().state, 'paused');
  service.updateSettings({ rate: 1.25 });
  const restarted = item.spoken[1];
  assert.equal(restarted.text, 'bateau stable.');
  assert.equal(restarted.rate, 1.25);
  assert.equal(restarted.lang, 'fr-FR');
  assert.equal(service.getPlaybackState().state, 'paused');
  first.onend();
  first.onerror({ error: 'canceled' });
  assert.equal(service.getPlaybackState().state, 'paused');
  assert.equal(service.play(), true);
  assert.equal(service.getPlaybackState().state, 'playing');
  restarted.onstart();
  restarted.onend();
  assert.equal(service.getPlaybackState().state, 'finished');
});

test('missing boundary events replay only the current bounded chunk on restart', () => {
  const item = fixture();
  const service = initialize(item.scope);
  item.handlers.get('audition-text-to-speech')(true);
  service.play({ text: 'Current chunk without a boundary.' });
  const first = item.spoken[0];
  first.onstart();
  service.updateSettings({ rate: 1.75 });
  assert.equal(item.spoken[1].text, first.text);
  assert.equal(service.getPlaybackState().boundaryReliable, false);
});

test('chunks are spoken one at a time and finish only after the last event', () => {
  const item = fixture();
  const service = initialize(item.scope);
  item.handlers.get('audition-text-to-speech')(true);
  service.play({ text: Array.from({ length: 300 }, (_, index) => `Phrase ${index}.`).join(' ') });
  const chunkCount = service.getPlaybackState().chunkCount;
  assert.equal(item.spoken.length, 1);
  const first = item.spoken[0];
  first.onstart();
  first.onend();
  assert.equal(item.spoken.length, 2);
  assert.equal(service.getPlaybackState().state, 'queued');
  item.spoken[1].onstart();
  let cursor = 1;
  while (service.getPlaybackState().state !== 'finished') {
    item.spoken[cursor].onend();
    cursor += 1;
    item.spoken[cursor]?.onstart();
  }
  assert.equal(item.spoken.length, chunkCount);
  assert.equal(service.getPlaybackState().state, 'finished');
});

test('browser errors are classified and a later play starts a fresh run', () => {
  const item = fixture();
  const service = initialize(item.scope);
  item.handlers.get('audition-text-to-speech')(true);
  service.play({ text: 'Network voice.' });
  item.spoken[0].onstart();
  item.spoken[0].onerror({ error: 'network' });
  assert.deepEqual(
    { state: service.getPlaybackState().state, error: service.getPlaybackState().error },
    { state: 'error', error: 'network' },
  );
  assert.equal(service.pause(), false);
  assert.equal(service.play({ text: 'Fresh run.' }), true);
  assert.equal(service.getPlaybackState().state, 'queued');
});

test('selection language is captured and changing source mode stops the previous snapshot', () => {
  const selectedNode = element('span');
  selectedNode.setAttribute('lang', 'es-ES');
  selectedNode.closest = selector => selector === '[lang]' ? selectedNode : null;
  const item = fixture(new Map(), { selectionState: { text: 'Texto seleccionado', node: selectedNode }, pageText: 'Page snapshot' });
  const service = initialize(item.scope);
  item.handlers.get('audition-text-to-speech')(true);
  service.play();
  assert.equal(item.spoken[0].text, 'Texto seleccionado');
  assert.equal(item.spoken[0].lang, 'es-ES');
  item.spoken[0].onstart();
  service.updateSettings({ mode: 'page' });
  assert.equal(service.getPlaybackState().state, 'idle');
  assert.equal(item.synthTarget.cancelCount, 1);
  service.play();
  assert.equal(item.spoken[1].text, 'Page snapshot');
});

test('synchronous synthesis failures and unsupported browsers expose terminal states', () => {
  const failing = fixture(new Map(), { speakError: new Error('engine failure') });
  const service = initialize(failing.scope);
  failing.handlers.get('audition-text-to-speech')(true);
  assert.equal(service.play({ text: 'Failure' }), false);
  assert.deepEqual(
    { state: service.getPlaybackState().state, error: service.getPlaybackState().error },
    { state: 'error', error: 'synthesis-failed' },
  );
  const unsupported = fixture();
  unsupported.scope.window.speechSynthesis = null;
  unsupported.scope.window.SpeechSynthesisUtterance = null;
  const unavailable = initialize(unsupported.scope);
  unsupported.handlers.get('audition-text-to-speech')(true);
  assert.equal(unavailable.isSupported(), false);
  assert.equal(unavailable.play({ text: 'No engine' }), false);
  assert.equal(unavailable.getPlaybackState().state, 'unsupported');
  assert.equal(service.isTrackingSupported(), false);
  assert.equal(service.getPlaybackState().tracking, 'none');
});

test('late voices and document language changes restart from the deterministic fallback', async () => {
  const item = fixture(new Map([[TTS_STORAGE_KEY, JSON.stringify({ mode: 'page', voice: 'Remote voice' })]]), { observeLanguages: true, pageText: 'Stable page snapshot', documentLanguage: 'fr-FR' });
  const service = initialize(item.scope);
  item.handlers.get('audition-text-to-speech')(true);
  service.play();
  const first = item.spoken[0];
  first.onstart();
  assert.equal(first.lang, 'fr-FR');
  assert.equal(first.voice, undefined);
  item.voices.push({ name: 'Remote voice', lang: 'fr-FR', localService: false });
  item.synthTarget.dispatch('voiceschanged');
  const voiceRestart = item.spoken[1];
  assert.equal(voiceRestart.voice.name, 'Remote voice');
  voiceRestart.onstart();
  item.html.setAttribute('lang', 'en-GB');
  item.observerRef.current.callback();
  await new Promise(resolve => setTimeout(resolve, 0));
  const languageRestart = item.spoken[2];
  assert.equal(languageRestart.lang, 'en-GB');
  item.root.isConnected = false;
  languageRestart.onstart();
  languageRestart.onend();
  assert.equal(service.getPlaybackState().state, 'finished');
});

test('blocked storage is tolerated and defaults remain usable', () => {
  const blocked = { getItem() { throw new Error('blocked'); }, setItem() { throw new Error('blocked'); }, removeItem() { throw new Error('blocked'); } };
  const item = fixture(blocked);
  const service = initialize(item.scope);
  assert.deepEqual(service.updateSettings({ mode: 'page', rate: 1.25 }), { mode: 'page', volume: 1, rate: 1.25, voice: '' });
  assert.deepEqual(service.reset({ persist: false }), { mode: 'selection', volume: 1, rate: 1, voice: '' });
});

test('initialization owns one listener per event and cleanup is idempotent', () => {
  const item = fixture();
  const service = initialize(item.scope);
  assert.equal(item.factories.get('text-to-speech') instanceof Function, true);
  assert.equal(item.handlers.get('audition-text-to-speech') instanceof Function, true);
  assert.equal(item.documentTarget.listeners.get('selectionchange').size, 1);
  assert.equal(item.documentTarget.listeners.get('keydown').size, 1);
  assert.equal(item.synthTarget.listeners.get('voiceschanged').size, 1);
  item.cleanups.forEach((cleanup) => cleanup());
  item.cleanups.forEach((cleanup) => cleanup());
  assert.equal(item.documentTarget.listeners.get('selectionchange').size, 0);
  assert.equal(item.synthTarget.listeners.get('voiceschanged').size, 0);
  assert.equal(service.stop(), false);
});

test('reset removes v1 storage when persistence is disabled', () => {
  const storage = new Map([[TTS_STORAGE_KEY, JSON.stringify({ mode: 'page', rate: 2 })]]);
  const item = fixture(storage);
  const service = initialize(item.scope);
  assert.equal(service.getSettings().mode, 'page');
  service.reset({ persist: false });
  assert.equal(storage.has(TTS_STORAGE_KEY), false);
});

test('audio source and distributed chunk exclude unrelated groups', async () => {
  const forbidden = ['BRAILLE_SETTINGS_KEY', 'COLORBLIND_FILTER_PRESETS', 'DYSLEXIA_SETTINGS_KEY'];
  const source = await readFile(new URL('../src/js/groups/audio.mjs', import.meta.url), 'utf8');
  forbidden.forEach((symbol) => assert.equal(source.includes(symbol), false));
  try {
    const distributed = await readFile(new URL('../build/a11y-widget/assets/modules/audio.js', import.meta.url), 'utf8');
    forbidden.forEach((symbol) => assert.equal(distributed.includes(symbol), false));
    ['TTS_STORAGE_KEY', 'speechSynthesis', 'createTtsCard', 'prepareTtsChunks', 'prepareTtsSegments', 'TTS_HIGHLIGHT_NAME'].forEach((symbol) => {
      assert.equal(distributed.includes(symbol), true, `${symbol} must be owned by the audio chunk.`);
    });
    const widget = await readFile(new URL('../build/a11y-widget/assets/widget.js', import.meta.url), 'utf8');
    ['TTS_STORAGE_KEY', 'speechSynthesis', 'createTtsCard', 'prepareTtsChunks', 'prepareTtsSegments', 'TTS_HIGHLIGHT_NAME'].forEach((symbol) => {
      assert.equal(widget.includes(symbol), false, `${symbol} must be stripped from distributed widget.js.`);
    });
    assert.ok((await stat(new URL('../build/a11y-widget/assets/modules/audio.js', import.meta.url))).size > 0);
  } catch (error) {
    if (error?.code !== 'ENOENT') throw error;
  }
});

test('audio module carries the compact and detailed control parity surface', async () => {
  const source = await readFile(new URL('../src/js/groups/audio.mjs', import.meta.url), 'utf8');
  [
    'a11y-mobile-compact--tts',
    'a11y-mobile-compact__state',
    'a11y-tts__slider-btn',
    'volumeMinus',
    'volumePlus',
    'a11y-tts__rate-option',
    'onboundary',
    'voiceschanged',
    'CSS?.highlights',
    'tracking_unavailable',
  ].forEach((symbol) => assert.equal(source.includes(symbol), true, `${symbol} parity is required.`));
});

test('audio renders supplied settings and never embeds audited fallback copy', async () => {
  const item = fixture(); initialize(item.scope);
  const card = item.factories.get('text-to-speech')({ slug: 'technical-audio-id', label: 'Audio label', aria_label: 'Audio aria', settings: {
    mode_label: 'MODE SETTING', mode_selection: 'SELECTION SETTING', mode_page: 'PAGE SETTING', compact_label: 'COMPACT SETTING', controls_label: 'CONTROLS SETTING', play_label: 'PLAY SETTING', pause_label: 'PAUSE SETTING', resume_label: 'RESUME SETTING', stop_label: 'STOP SETTING',
    rate_normal: 'NORMAL SETTING', rate_label: 'RATE SETTING', voice_default: 'VOICE SETTING', voice_label: 'VOICE LABEL', volume_label: 'VOLUME SETTING', volume_decrease: 'VOLUME DOWN', volume_increase: 'VOLUME UP',
    tracking_hint: 'TRACKING HINT SETTING', tracking_unavailable: 'TRACKING UNAVAILABLE SETTING',
  } });
  const values = renderedText(card);
  ['MODE SETTING', 'SELECTION SETTING', 'PAGE SETTING', 'COMPACT SETTING', 'NORMAL SETTING', 'VOICE SETTING', 'TRACKING HINT SETTING', 'TRACKING UNAVAILABLE SETTING'].forEach(value => assert.ok(values.includes(value), value));
  assert.equal(values.includes('technical-audio-id'), false);
  assert.equal(descendants(card).find(node => node.className === 'a11y-tts__info a11y-tts__tracking-unavailable')?.hidden, false);
  const controls=descendants(card).filter(node=>['BUTTON','INPUT','SELECT'].includes(node.tagName));assert.equal(controls.some(node=>node.getAttribute('aria-label')===''),false);assert.equal(controls.some(node=>node.tagName==='BUTTON'&&node.textContent===''&&!node.getAttribute('aria-label')),false);
  const source = await readFile(new URL('../src/js/groups/audio.mjs', import.meta.url), 'utf8');
  ['Mode de lecture', 'Sélectionnez du texte', 'Normale (1x)', 'voix auto', 'Lecture audio', 'Commandes audio'].forEach(value => assert.equal(source.includes(value), false, value));
});
