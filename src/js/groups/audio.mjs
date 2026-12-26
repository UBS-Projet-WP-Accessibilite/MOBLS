export const TTS_STORAGE_KEY = 'a11y-widget-tts-settings:v1';
export const TTS_DEFAULTS = Object.freeze({ mode: 'selection', volume: 1, rate: 1, voice: '' });
export const TTS_RATE_PRESETS = Object.freeze([0.25, 0.5, 0.75, 1, 1.25, 1.75, 2]);
export const TTS_MAX_CHUNK_SIZE = 1024;
export const TTS_PLAYBACK_STATES = Object.freeze(['idle', 'queued', 'playing', 'paused', 'stopped', 'finished', 'error', 'unsupported']);
export const TTS_HIGHLIGHT_NAME = 'a11y-widget-tts-current';
const TTS_MIN_CHUNK_SIZE = 400;
const MAX_TEXT_SIZE = 60000;
const ACTIVE_PLAYBACK_STATES = new Set(['queued', 'playing', 'paused']);
const BLOCK_TEXT_TAGS = new Set([
  'ADDRESS', 'ARTICLE', 'ASIDE', 'BLOCKQUOTE', 'DD', 'DETAILS', 'DIALOG', 'DIV', 'DL', 'DT',
  'FIELDSET', 'FIGCAPTION', 'FIGURE', 'FOOTER', 'FORM', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6',
  'HEADER', 'HGROUP', 'HR', 'LI', 'MAIN', 'NAV', 'OL', 'P', 'PRE', 'SECTION', 'TABLE',
  'TBODY', 'TD', 'TFOOT', 'TH', 'THEAD', 'TR', 'UL',
]);
const TTS_STATE_TRANSITIONS = Object.freeze({
  idle: Object.freeze({ PLAY: 'queued' }),
  queued: Object.freeze({ START: 'playing', PAUSE: 'paused', STOP: 'stopped', CANCEL: 'stopped', ERROR: 'error' }),
  playing: Object.freeze({ PAUSE: 'paused', NEXT: 'queued', RESTART: 'queued', STOP: 'stopped', CANCEL: 'stopped', END: 'finished', ERROR: 'error' }),
  paused: Object.freeze({ RESUME: 'playing', RESTART: 'paused', STOP: 'stopped', CANCEL: 'stopped', ERROR: 'error' }),
  stopped: Object.freeze({ PLAY: 'queued', RESET: 'idle' }),
  finished: Object.freeze({ PLAY: 'queued', RESET: 'idle' }),
  error: Object.freeze({ PLAY: 'queued', RESET: 'idle' }),
  unsupported: Object.freeze({ RESET: 'unsupported' }),
});

export function transitionTtsPlaybackState(state, event) {
  const current = TTS_PLAYBACK_STATES.includes(state) ? state : 'idle';
  const next = TTS_STATE_TRANSITIONS[current]?.[event];
  return Object.freeze({ state: next ?? current, accepted: Boolean(next) });
}

export function prepareTtsChunks(input) {
  const normalized = (typeof input === 'string' ? input : '').replace(/\s+/g, ' ').trim().slice(0, MAX_TEXT_SIZE);
  if (!normalized) return { text: '', chunks: [], offsets: [] };
  const chunks = [];
  const offsets = [];
  let start = 0;
  while (start < normalized.length) {
    const hardLimit = Math.min(start + TTS_MAX_CHUNK_SIZE, normalized.length);
    let end = hardLimit;
    if (hardLimit < normalized.length) {
      const search = normalized.slice(start, hardLimit);
      const minimum = Math.min(TTS_MIN_CHUNK_SIZE, search.length);
      for (const separator of ['. ', '! ', '? ', '; ', ': ', ', ']) {
        const index = search.lastIndexOf(separator);
        if (index + separator.length >= minimum) {
          end = start + index + separator.length;
          break;
        }
      }
      if (end === hardLimit) {
        const space = search.lastIndexOf(' ');
        if (space >= minimum) end = start + space;
      }
    }
    const chunk = normalized.slice(start, end).trim();
    if (chunk) {
      offsets.push(start);
      chunks.push(chunk);
    }
    start = end;
    while (normalized[start] === ' ') start += 1;
  }
  return { text: normalized, chunks, offsets };
}

function boundedTtsSegments(text, start, end, segments, offsets) {
  const source = text.slice(start, end);
  if (!source) return;
  if (source.length <= TTS_MAX_CHUNK_SIZE) {
    offsets.push(start);
    segments.push(source);
    return;
  }
  const prepared = prepareTtsChunks(source);
  prepared.chunks.forEach((chunk, index) => {
    offsets.push(start + prepared.offsets[index]);
    segments.push(chunk);
  });
}

export function prepareTtsSegments(input, language = '') {
  const text = prepareTtsChunks(input).text;
  if (!text) return { text: '', chunks: [], offsets: [] };
  const chunks = [];
  const offsets = [];
  const Segmenter = globalThis.Intl?.Segmenter;
  if (Segmenter) {
    try {
      const segmenter = new Segmenter(language || undefined, { granularity: 'sentence' });
      for (const item of segmenter.segment(text)) {
        const rawStart = Number(item.index) || 0;
        const rawEnd = rawStart + String(item.segment ?? '').length;
        let start = rawStart;
        let end = rawEnd;
        while (start < end && /\s/u.test(text[start])) start += 1;
        while (end > start && /\s/u.test(text[end - 1])) end -= 1;
        boundedTtsSegments(text, start, end, chunks, offsets);
      }
    } catch { /* invalid locale or unavailable segmenter */ }
  }
  if (!chunks.length) {
    const boundary = /[.!?…]+(?:["'’”»)\]]+)?(?=\s|$)/gu;
    let start = 0;
    let match = boundary.exec(text);
    while (match) {
      const end = match.index + match[0].length;
      boundedTtsSegments(text, start, end, chunks, offsets);
      start = end;
      while (text[start] === ' ') start += 1;
      match = boundary.exec(text);
    }
    if (start < text.length) boundedTtsSegments(text, start, text.length, chunks, offsets);
  }
  return { text, chunks, offsets };
}

function wordRangeAt(text, index, language = '') {
  const Segmenter = globalThis.Intl?.Segmenter;
  if (Segmenter) {
    try {
      const segmenter = new Segmenter(language || undefined, { granularity: 'word' });
      let next = null;
      for (const item of segmenter.segment(text)) {
        if (!item.isWordLike) continue;
        const start = Number(item.index) || 0;
        const end = start + String(item.segment ?? '').length;
        if (start <= index && index < end) return { start, end };
        if (start >= index && !next) next = { start, end };
      }
      if (next) return next;
    } catch { /* invalid locale or unavailable segmenter */ }
  }
  const pattern = /[\p{L}\p{M}\p{N}]+(?:[-'’][\p{L}\p{M}\p{N}]+)*/gu;
  let next = null;
  let match = pattern.exec(text);
  while (match) {
    const start = match.index;
    const end = start + match[0].length;
    if (start <= index && index < end) return { start, end };
    if (start >= index && !next) next = { start, end };
    match = pattern.exec(text);
  }
  return next;
}

export function resolveTtsTrackingRange(input, event = {}, options = {}) {
  const text = typeof input === 'string' ? input : '';
  if (!text) return null;
  const index = Math.min(text.length, Math.max(0, Number(event?.charIndex) || 0));
  const length = Math.min(text.length - index, Math.max(0, Number(event?.charLength) || 0));
  const name = typeof event?.name === 'string' ? event.name.toLowerCase() : '';
  const language = typeof options.language === 'string' ? options.language : '';
  const reliable = Boolean(options.boundaryEvent || name === 'word' || name === 'sentence' || length > 0 || index > 0);
  if (!reliable) return Object.freeze({ start: 0, end: text.length, mode: 'phrase', reliable: false });
  if (name === 'word') {
    const word = length > 0 ? { start: index, end: index + length } : wordRangeAt(text, index, language);
    if (word && word.end > word.start) return Object.freeze({ ...word, mode: 'word', reliable: true });
  }
  if (name === 'sentence' && length > 0) {
    return Object.freeze({ start: index, end: index + length, mode: 'phrase', reliable: true });
  }
  const phrases = prepareTtsSegments(text, language);
  const phraseIndex = phrases.offsets.findIndex((start, position) => {
    const end = start + phrases.chunks[position].length;
    return start <= index && index < end;
  });
  const position = phraseIndex >= 0 ? phraseIndex : Math.max(0, phrases.offsets.length - 1);
  const start = phrases.offsets[position] ?? 0;
  const end = start + (phrases.chunks[position]?.length ?? text.length);
  return Object.freeze({ start, end, mode: 'phrase', reliable: true });
}

function clamp(value, minimum, maximum, fallback) {
  const number = typeof value === 'number' ? value : Number.parseFloat(value);
  return Number.isFinite(number) ? Math.min(maximum, Math.max(minimum, number)) : fallback;
}

function normalizeSettings(value = {}) {
  const rate = clamp(value.rate, 0.25, 2, 1);
  return {
    mode: value.mode === 'page' ? 'page' : 'selection',
    volume: clamp(value.volume, 0, 1, 1),
    rate: TTS_RATE_PRESETS.find((candidate) => Math.abs(candidate - rate) < 0.001) ?? 1,
    voice: typeof value.voice === 'string' ? value.voice : '',
  };
}

function append(document, parent, tag, className = '', text = '') {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  parent.appendChild(node);
  return node;
}

function createCompactDisclosure(document, label) {
  const details = document.createElement('details');
  details.className = 'a11y-mobile-compact a11y-mobile-compact--tts';
  details.setAttribute('data-role', 'mobile-compact');
  const summary = append(document, details, 'summary', 'a11y-mobile-compact__summary');
  const summaryText = append(document, summary, 'span', 'a11y-mobile-compact__summary-text');
  append(document, summaryText, 'span', 'a11y-mobile-compact__label', label);
  const state = append(document, summaryText, 'span', 'a11y-mobile-compact__state');
  state.setAttribute('data-role', 'mobile-compact-state');
  append(document, summary, 'span', 'a11y-mobile-compact__icon', '⌄').setAttribute('aria-hidden', 'true');
  const content = append(document, details, 'div', 'a11y-mobile-compact__content');
  return { details, content, state };
}

const AUDIO_TEXT_KEYS = Object.freeze([
  'mode_label', 'mode_selection', 'mode_page', 'controls_label', 'play_label', 'pause_label', 'resume_label',
  'stop_label', 'status_ready', 'status_selection', 'status_page', 'status_playing', 'status_paused',
  'status_stopped', 'status_finished', 'status_error', 'error_no_text', 'unsupported', 'volume_label',
  'rate_label', 'voice_label', 'volume_decrease', 'volume_increase', 'rate_hint', 'mode_hint', 'voice_default',
  'voice_hint', 'voice_loading', 'compact_label', 'info_tip', 'info_shortcuts', 'intro', 'rate_normal', 'voice_auto',
  'voice_local_label', 'voice_remote_label', 'error_not_allowed', 'error_audio', 'error_network',
  'error_voice', 'error_language', 'error_text_too_long', 'tracking_hint', 'tracking_unavailable',
]);

function translations(feature, i18n) {
  const settings = feature?.settings ?? {};
  return Object.fromEntries(AUDIO_TEXT_KEYS.map((key) => {
    const settingKey = key === 'voice_auto' ? 'voice_default' : key;
    if (typeof settings[key] === 'string') return [key, settings[key]];
    if (typeof settings[settingKey] === 'string') return [key, settings[settingKey]];
    const translated = i18n?.t?.(`audio_${key}`, '');
    return [key, typeof translated === 'string' ? translated : ''];
  }));
}

export function initialize(scope) {
  const { window, document, storage, toolkit } = scope;
  const synth = window?.speechSynthesis ?? null;
  const Utterance = window?.SpeechSynthesisUtterance ?? null;
  const supported = Boolean(synth && Utterance);
  const highlightRegistry = window?.CSS?.highlights ?? null;
  const HighlightConstructor = window?.Highlight ?? null;
  const trackingSupported = Boolean(highlightRegistry?.set && highlightRegistry?.delete && HighlightConstructor && document?.createRange);
  const instances = new Set();
  const removers = new Set();
  const timers = new Set();
  let cleaned = false;
  let active = false;
  let voices = [];
  let selection = '';
  let selectionLanguage = '';
  let selectionNode = null;
  let selectionPositions = null;
  let selectionSignatures = null;
  let current = null;
  let playback = null;
  let playbackState = supported ? 'idle' : 'unsupported';
  let runId = 0;
  let lastError = '';
  let languageObserver = null;
  let languageRefresh = null;
  let registeredHighlight = null;
  let tracking = { active: false, mode: 'none', start: -1, end: -1 };
  let status = { text: '', type: 'info' };
  let settings = loadSettings();

  function loadSettings() {
    try {
      const raw = storage?.getItem?.(TTS_STORAGE_KEY);
      return normalizeSettings(raw ? JSON.parse(raw) : TTS_DEFAULTS);
    } catch {
      return normalizeSettings(TTS_DEFAULTS);
    }
  }

  function persist() {
    try { storage?.setItem?.(TTS_STORAGE_KEY, JSON.stringify(settings)); } catch { /* blocked storage */ }
  }

  function listen(target, type, handler, options) {
    if (!target?.addEventListener) return () => {};
    target.addEventListener(type, handler, options);
    let attached = true;
    const remove = () => {
      if (!attached) return;
      attached = false;
      target.removeEventListener?.(type, handler, options);
      removers.delete(remove);
    };
    removers.add(remove);
    return remove;
  }

  function schedule(callback, delay) {
    const timer = window.setTimeout?.(() => {
      timers.delete(timer);
      if (!cleaned) callback();
    }, delay);
    if (timer !== undefined) timers.add(timer);
    return timer;
  }

  function setStatus(text, type = 'info') {
    status = { text, type };
    sync();
  }

  function currentTexts() {
    return [...instances][0]?.texts ?? translations(null, scope.i18n);
  }

  function transition(event) {
    const result = transitionTtsPlaybackState(playbackState, event);
    if (result.accepted) playbackState = result.state;
    return result.accepted;
  }

  function hasActivePlayback() {
    return ACTIVE_PLAYBACK_STATES.has(playbackState);
  }

  function idle() {
    if (hasActivePlayback()) return;
    const texts = currentTexts();
    if (!active) setStatus(texts.status_ready, 'info');
    else if (!supported) setStatus(texts.unsupported, 'error');
    else setStatus(settings.mode === 'page' ? texts.status_page : texts.status_selection, 'info');
  }

  function sourceLanguage(node) {
    const element = node?.nodeType === 1 ? node : node?.parentElement;
    const owner = element?.closest?.('[lang]') ?? null;
    const value = owner?.getAttribute?.('lang')
      || toolkit?.root?.()?.getAttribute?.('lang')
      || document?.documentElement?.getAttribute?.('lang')
      || document?.documentElement?.lang
      || window?.navigator?.language
      || '';
    return typeof value === 'string' ? value.trim() : '';
  }

  function blockTextOwner(node, root) {
    let currentNode = node?.parentElement ?? node?.parentNode ?? null;
    while (currentNode && currentNode !== root) {
      if (BLOCK_TEXT_TAGS.has(String(currentNode.tagName ?? currentNode.nodeName ?? '').toUpperCase())) return currentNode;
      currentNode = currentNode.parentElement ?? currentNode.parentNode ?? null;
    }
    return root;
  }

  function mappedTextSource(root, selectionRange = null) {
    const walker = root && document?.createTreeWalker?.(root, window?.NodeFilter?.SHOW_TEXT || 4);
    if (!walker) return null;
    const output = [];
    const positions = [];
    const signatures = new Map();
    let pendingSpace = false;
    let previousBlock = null;
    let node = walker.nextNode?.();
    while (node && output.length < MAX_TEXT_SIZE) {
      const parent = node.parentElement ?? node.parentNode;
      const excluded = parent?.closest?.(
        '#a11y-widget-root, [data-a11y-exempt], script, style, noscript, [aria-hidden="true"], [hidden], [inert], textarea, select, option',
      );
      let intersects = true;
      if (selectionRange?.intersectsNode) {
        try { intersects = selectionRange.intersectsNode(node); } catch { intersects = false; }
      }
      let hidden = false;
      try {
        const computed = window?.getComputedStyle?.(parent);
        hidden = computed?.display === 'none' || computed?.visibility === 'hidden';
      } catch { /* inaccessible style context */ }
      if (!excluded && !hidden && intersects && !toolkit?.isExempt?.(parent)) {
        const value = String(node.nodeValue ?? '');
        let start = node === selectionRange?.startContainer ? Number(selectionRange.startOffset) || 0 : 0;
        let end = node === selectionRange?.endContainer ? Number(selectionRange.endOffset) || 0 : value.length;
        start = Math.min(value.length, Math.max(0, start));
        end = Math.min(value.length, Math.max(start, end));
        const block = blockTextOwner(node, root);
        if (previousBlock && block !== previousBlock && output.length) pendingSpace = true;
        for (let offset = start; offset < end && output.length < MAX_TEXT_SIZE; offset += 1) {
          const character = value[offset];
          if (/\s/u.test(character)) {
            if (output.length) pendingSpace = true;
            continue;
          }
          if (pendingSpace && output.length) {
            output.push(' ');
            positions.push(null);
          }
          pendingSpace = false;
          output.push(character);
          positions.push({ node, start: offset, end: offset + 1 });
          signatures.set(node, value);
        }
        if (end > start) previousBlock = block;
      }
      node = walker.nextNode?.();
    }
    const text = output.join('').trim();
    if (!text) return null;
    const trim = output.join('').length - output.join('').trimEnd().length;
    if (trim > 0) positions.splice(positions.length - trim, trim);
    return { text, positions, signatures, node: root };
  }

  function rangeForTracking(positions, signatures, start, end) {
    if (!trackingSupported || !Array.isArray(positions) || end <= start) return null;
    let first = null;
    let last = null;
    for (let index = Math.max(0, start); index < Math.min(end, positions.length); index += 1) {
      const position = positions[index];
      if (!position?.node) continue;
      if (!first) first = position;
      last = position;
    }
    if (!first || !last || first.node?.isConnected === false || last.node?.isConnected === false) return null;
    for (const position of [first, last]) {
      if (signatures?.has?.(position.node) && String(position.node.nodeValue ?? '') !== signatures.get(position.node)) return null;
    }
    try {
      const range = document.createRange();
      range.setStart(first.node, first.start);
      range.setEnd(last.node, last.end);
      return range;
    } catch {
      return null;
    }
  }

  function clearTracking() {
    if (registeredHighlight && highlightRegistry?.get?.(TTS_HIGHLIGHT_NAME) === registeredHighlight) {
      try { highlightRegistry.delete(TTS_HIGHLIGHT_NAME); } catch { /* unavailable registry */ }
    }
    registeredHighlight = null;
    tracking = { active: false, mode: 'none', start: -1, end: -1 };
  }

  function updateTracking(event = {}, options = {}) {
    if (!playback || !current) {
      clearTracking();
      return false;
    }
    const resolved = resolveTtsTrackingRange(current.text, event, {
      boundaryEvent: Boolean(options.boundaryEvent),
      language: playback.language,
    });
    const chunkOffset = playback.prepared.offsets[playback.index] ?? 0;
    const start = chunkOffset + (resolved?.start ?? 0);
    const end = chunkOffset + (resolved?.end ?? 0);
    const range = rangeForTracking(playback.positions, playback.signatures, start, end);
    clearTracking();
    if (!resolved || !range) return false;
    try {
      registeredHighlight = new HighlightConstructor(range);
      highlightRegistry.set(TTS_HIGHLIGHT_NAME, registeredHighlight);
      tracking = { active: true, mode: resolved.mode, start, end };
      return true;
    } catch {
      clearTracking();
      return false;
    }
  }

  function selectedSource() {
    try {
      const chosen = window.getSelection?.();
      const range = chosen?.rangeCount ? chosen.getRangeAt(0) : null;
      const node = range?.commonAncestorContainer ?? null;
      if (node && document.getElementById?.('a11y-widget-root')?.contains?.(node)) return { text: '', node: null, language: '' };
      const root = toolkit?.root?.() ?? (node?.nodeType === 1 ? node : node?.parentElement);
      const mapped = mappedTextSource(root, range);
      if (mapped) return { ...mapped, language: sourceLanguage(node) };
      return {
        text: String(chosen ?? '').replace(/\s+/g, ' ').trim(),
        node,
        language: sourceLanguage(node),
      };
    } catch { return { text: '', node: null, language: '' }; }
  }

  function refreshSelection() {
    const selected = selectedSource();
    selection = selected.text;
    selectionLanguage = selected.language;
    selectionNode = selected.node;
    selectionPositions = selected.positions ?? null;
    selectionSignatures = selected.signatures ?? null;
    idle();
    sync();
  }

  function readablePageSource() {
    const contentRoot = toolkit?.root?.() ?? document?.body;
    if (!contentRoot) return { text: '', node: null, language: '' };
    const mapped = mappedTextSource(contentRoot);
    if (mapped) return { ...mapped, language: sourceLanguage(contentRoot) };
    const clone = contentRoot.cloneNode?.(true);
    clone?.querySelectorAll?.('#a11y-widget-root, script, style, noscript, [aria-hidden="true"]').forEach((node) => node.remove());
    return {
      text: String(clone?.innerText ?? clone?.textContent ?? contentRoot.innerText ?? contentRoot.textContent ?? '')
        .replace(/\s+/g, ' ').trim().slice(0, MAX_TEXT_SIZE),
      node: contentRoot,
      language: sourceLanguage(contentRoot),
    };
  }

  function voice() {
    return voices.find((candidate) => candidate?.name === settings.voice) ?? null;
  }

  function errorMessage(code, texts = currentTexts()) {
    if (code === 'not-allowed') return texts.error_not_allowed || texts.status_error;
    if (code === 'audio-busy' || code === 'audio-hardware') return texts.error_audio || texts.status_error;
    if (code === 'network') return texts.error_network || texts.status_error;
    if (code === 'voice-unavailable') return texts.error_voice || texts.status_error;
    if (code === 'language-unavailable') return texts.error_language || texts.status_error;
    if (code === 'text-too-long') return texts.error_text_too_long || texts.status_error;
    return texts.status_error;
  }

  function ownsUtterance(token, utterance) {
    return !cleaned && playback?.runId === token && current === utterance;
  }

  function captureBoundary(event, options = {}) {
    if (!playback || !Number.isFinite(event?.charIndex)) return false;
    const name = typeof event?.name === 'string' ? event.name.toLowerCase() : '';
    const reliable = Boolean(
      options.boundaryEvent
      || name === 'word'
      || name === 'sentence'
      || Number(event?.charLength) > 0
      || Number(event.charIndex) > 0
    );
    if (!reliable) return false;
    const length = String(current?.text ?? '').length;
    playback.boundary = Math.min(length, Math.max(0, Number(event.charIndex)));
    playback.boundaryReliable = true;
    return true;
  }

  function invalidateSpeech({ preservePause = false, cancel = true } = {}) {
    const wasPaused = playbackState === 'paused' || Boolean(synth?.paused);
    runId += 1;
    clearTracking();
    current = null;
    playback = null;
    if (cancel) {
      try { synth?.cancel?.(); } catch { /* browser failure */ }
    }
    if (!preservePause && wasPaused) {
      try { synth?.resume?.(); } catch { /* browser failure */ }
    }
  }

  function finish(event, text, type, error = '') {
    if (!transition(event)) return false;
    runId += 1;
    clearTracking();
    current = null;
    playback = null;
    lastError = error;
    setStatus(text, type);
    sync();
    return true;
  }

  function speakCurrent(token) {
    if (!playback || playback.runId !== token) return false;
    const chunk = playback.prepared.chunks[playback.index];
    if (!chunk) return finish('END', currentTexts().status_finished, 'success');
    const texts = currentTexts();
    const utterance = new Utterance(chunk);
    utterance.volume = settings.volume;
    utterance.rate = settings.rate;
    utterance.pitch = 1;
    utterance.lang = playback.language;
    const selectedVoice = voice();
    if (selectedVoice) utterance.voice = selectedVoice;
    playback.voiceName = selectedVoice?.name || '';
    playback.boundary = 0;
    playback.boundaryReliable = false;
    current = utterance;
    utterance.onstart = () => {
      if (!ownsUtterance(token, utterance)) return;
      if (playbackState === 'queued') transition('START');
      updateTracking();
      setStatus(texts.status_playing, 'playing');
    };
    utterance.onpause = (event) => {
      if (!ownsUtterance(token, utterance)) return;
      if (captureBoundary(event)) updateTracking(event);
      if (playbackState === 'playing' || playbackState === 'queued') transition('PAUSE');
      setStatus(texts.status_paused, 'paused');
    };
    utterance.onresume = (event) => {
      if (!ownsUtterance(token, utterance)) return;
      if (captureBoundary(event)) updateTracking(event);
      if (playbackState === 'paused') transition('RESUME');
      setStatus(texts.status_playing, 'playing');
    };
    utterance.onboundary = (event) => {
      if (!ownsUtterance(token, utterance)) return;
      captureBoundary(event, { boundaryEvent: true });
      updateTracking(event, { boundaryEvent: true });
      sync();
    };
    utterance.onerror = (event) => {
      if (!ownsUtterance(token, utterance)) return;
      const code = typeof event?.error === 'string' ? event.error : 'synthesis-failed';
      if (code === 'canceled' || code === 'interrupted') {
        finish('CANCEL', texts.status_stopped, 'stopped', code);
        return;
      }
      finish('ERROR', errorMessage(code, texts), 'error', code);
    };
    utterance.onend = () => {
      if (!ownsUtterance(token, utterance)) return;
      if (playback.index + 1 < playback.prepared.chunks.length) {
        if (!transition('NEXT')) return;
        playback.index += 1;
        clearTracking();
        current = null;
        speakCurrent(token);
        return;
      }
      finish('END', texts.status_finished, 'success');
    };
    try {
      synth.speak(utterance);
    } catch {
      finish('ERROR', texts.status_error, 'error', 'synthesis-failed');
      return false;
    }
    sync();
    return true;
  }

  function startSource(source, options = {}) {
    const texts = currentTexts();
    const language = source?.language || sourceLanguage(source?.node);
    const prepared = prepareTtsSegments(source?.text, language);
    if (!prepared.chunks.length) {
      setStatus(texts.error_no_text, 'error');
      return false;
    }
    const preservePause = Boolean(options.preservePause);
    const restarting = hasActivePlayback();
    if (restarting) transition('RESTART');
    else if (!transition('PLAY')) return false;
    invalidateSpeech({ preservePause, cancel: restarting });
    if (preservePause) playbackState = 'paused';
    else playbackState = 'queued';
    lastError = '';
    const token = runId;
    playback = {
      runId: token,
      prepared,
      index: 0,
      boundary: 0,
      boundaryReliable: false,
      language,
      sourceNode: source?.node ?? null,
      positions: Array.isArray(source?.positions) && source.positions.length === prepared.text.length
        ? source.positions
        : null,
      signatures: source?.signatures ?? null,
      voiceName: '',
    };
    setStatus(preservePause ? texts.status_paused : texts.status_playing, preservePause ? 'paused' : 'playing');
    return speakCurrent(token);
  }

  function remainingSource(overrides = {}) {
    if (!playback || !current) return null;
    const cursor = playback.boundaryReliable ? playback.boundary : 0;
    let absoluteCursor = (playback.prepared.offsets[playback.index] ?? 0) + cursor;
    while (playback.prepared.text[absoluteCursor] === ' ') absoluteCursor += 1;
    return {
      text: playback.prepared.text.slice(absoluteCursor),
      node: playback.sourceNode,
      language: overrides.language ?? playback.language,
      positions: playback.positions?.slice?.(absoluteCursor) ?? null,
      signatures: playback.signatures,
    };
  }

  function restartFromBoundary(overrides = {}) {
    const source = remainingSource(overrides);
    if (!source?.text) return false;
    return startSource(source, { preservePause: playbackState === 'paused' });
  }

  function stop(options = {}) {
    if (!hasActivePlayback()) {
      if (options.silent) idle();
      return false;
    }
    if (!transition('STOP')) return false;
    invalidateSpeech();
    lastError = '';
    if (options.silent) {
      playbackState = supported ? 'idle' : 'unsupported';
      idle();
    } else {
      setStatus(currentTexts().status_stopped, 'stopped');
    }
    sync();
    return true;
  }

  function play(options = {}) {
    if (!supported || !active) return false;
    if (playbackState === 'paused') {
      try { synth.resume(); } catch {
        finish('ERROR', currentTexts().status_error, 'error', 'synthesis-failed');
        return false;
      }
      transition('RESUME');
      setStatus(currentTexts().status_playing, 'playing');
      return true;
    }
    if (playbackState === 'playing' || playbackState === 'queued') return true;
    let source;
    if (typeof options.text === 'string') {
      const root = options.node?.nodeType === 1 ? options.node : options.node?.parentElement;
      const mapped = root ? mappedTextSource(root) : null;
      const normalized = prepareTtsChunks(options.text).text;
      source = mapped && mapped.text === normalized
        ? { ...mapped, language: options.language || sourceLanguage(options.node) }
        : { text: options.text, node: options.node ?? null, language: options.language || sourceLanguage(options.node) };
    } else if (settings.mode === 'page') {
      source = readablePageSource();
    } else {
      refreshSelection();
      source = {
        text: selection,
        node: selectionNode,
        language: selectionLanguage,
        positions: selectionPositions,
        signatures: selectionSignatures,
      };
    }
    return startSource(source);
  }

  function pause() {
    if (!supported || (playbackState !== 'playing' && playbackState !== 'queued')) return false;
    try { synth.pause(); } catch {
      finish('ERROR', currentTexts().status_error, 'error', 'synthesis-failed');
      return false;
    }
    transition('PAUSE');
    setStatus(currentTexts().status_paused, 'paused');
    return true;
  }

  function updateSettings(partial, options = {}) {
    const previous = settings;
    const next = normalizeSettings({ ...settings, ...(partial ?? {}) });
    const changed = JSON.stringify(next) !== JSON.stringify(settings);
    settings = next;
    if (changed && options.persist !== false) persist();
    const modeChanged = previous.mode !== settings.mode;
    const restartRequired = (
      Math.abs(previous.rate - settings.rate) > 0.001
      || previous.voice !== settings.voice
    );
    if (modeChanged && hasActivePlayback()) stop({ silent: true });
    else if (restartRequired && hasActivePlayback()) restartFromBoundary();
    if (settings.mode === 'selection') refreshSelection();
    else {
      selection = '';
      selectionLanguage = '';
      selectionNode = null;
      selectionPositions = null;
      selectionSignatures = null;
    }
    idle();
    sync();
    return { ...settings };
  }

  function reset(options = {}) {
    stop({ silent: true });
    clearTracking();
    if (playbackState === 'stopped' || playbackState === 'finished' || playbackState === 'error') transition('RESET');
    else playbackState = supported ? 'idle' : 'unsupported';
    settings = normalizeSettings(TTS_DEFAULTS);
    selection = '';
    selectionLanguage = '';
    selectionNode = null;
    selectionPositions = null;
    selectionSignatures = null;
    lastError = '';
    if (options.persist === false) {
      try { storage?.removeItem?.(TTS_STORAGE_KEY); } catch { /* blocked storage */ }
    } else persist();
    idle(); sync();
    return { ...settings };
  }

  function loadVoices() {
    const previousVoice = voice();
    try { voices = Array.from(synth?.getVoices?.() ?? []); } catch { voices = []; }
    instances.forEach(populateVoices);
    if (settings.voice && !previousVoice && voice() && hasActivePlayback()) restartFromBoundary();
    sync();
  }

  function populateVoices(instance) {
    const select = instance?.voiceSelect;
    if (!select) return;
    select.replaceChildren?.();
    const automatic = append(document, select, 'option', '', instance.texts.voice_default);
    automatic.value = '';
    voices.slice().sort((a, b) => String(a.name).localeCompare(String(b.name))).forEach((item) => {
      const locality = item.localService === true
        ? instance.texts.voice_local_label
        : item.localService === false ? instance.texts.voice_remote_label : '';
      const base = item.name || item.lang || '';
      const option = append(document, select, 'option', '', locality ? `${base} — ${locality}` : base);
      option.value = item.name || '';
    });
    select.value = voices.some((item) => item.name === settings.voice) ? settings.voice : '';
  }

  function refreshPlaybackLanguage() {
    languageRefresh = null;
    if (!playback || !hasActivePlayback()) return;
    if (playback.sourceNode?.isConnected === false) playback.sourceNode = null;
    const language = sourceLanguage(playback.sourceNode);
    if (language !== playback.language) restartFromBoundary({ language });
  }

  function observeLanguages() {
    const Observer = window?.MutationObserver;
    const root = document?.documentElement;
    if (!Observer || !root) return;
    languageObserver = new Observer(() => {
      if (languageRefresh !== null) return;
      languageRefresh = schedule(refreshPlaybackLanguage, 0);
    });
    languageObserver.observe(root, { attributes: true, attributeFilter: ['lang'], subtree: true });
  }

  function sync() {
    instances.forEach((instance) => {
      const enabled = active && supported;
      const playing = playbackState === 'playing' || playbackState === 'queued';
      const paused = playbackState === 'paused';
      const controllable = playing || paused;
      instance.article.classList.toggle('is-active', active);
      instance.article.dataset.playbackState = playbackState;
      instance.article.dataset.trackingMode = tracking.mode;
      instance.body.hidden = !active;
      instance.body.setAttribute('aria-hidden', active ? 'false' : 'true');
      instance.compactDetails.hidden = !active;
      instance.compactDetails.setAttribute('aria-hidden', active ? 'false' : 'true');
      instance.input.checked = active;
      instance.selectionButton.setAttribute('aria-pressed', settings.mode === 'selection' ? 'true' : 'false');
      instance.pageButton.setAttribute('aria-pressed', settings.mode === 'page' ? 'true' : 'false');
      instance.selectionButton.classList.toggle('is-active', settings.mode === 'selection');
      instance.pageButton.classList.toggle('is-active', settings.mode === 'page');
      instance.playButton.disabled = !enabled || playing || (settings.mode === 'selection' && !selection);
      instance.pauseButton.disabled = !enabled || !controllable;
      instance.pauseButton.textContent = paused ? instance.texts.resume_label : instance.texts.pause_label;
      instance.stopButton.disabled = !enabled || !controllable;
      instance.volume.value = String(Math.round(settings.volume * 100));
      instance.volume.disabled = !enabled;
      instance.volumeValue.textContent = `${Math.round(settings.volume * 100)}%`;
      instance.volumeMinus.disabled = !enabled || settings.volume <= 0;
      instance.volumePlus.disabled = !enabled || settings.volume >= 1;
      instance.rateButtons.forEach(({ button, value }) => {
        const selected = Math.abs(value - settings.rate) < 0.001;
        button.disabled = !enabled;
        button.classList.toggle('is-active', selected);
        button.setAttribute('aria-pressed', selected ? 'true' : 'false');
      });
      instance.rateValue.textContent = settings.rate === 1 ? instance.texts.rate_normal : `${settings.rate}x`;
      instance.voiceSelect.disabled = !enabled || !voices.length;
      instance.voiceSelect.value = voices.some((item) => item.name === settings.voice) ? settings.voice : '';
      instance.status.textContent = status.text;
      instance.status.dataset.status = status.type;
      if (instance.trackingUnavailable) instance.trackingUnavailable.hidden = trackingSupported;
      ['playing', 'success', 'paused', 'stopped', 'error'].forEach((type) => {
        instance.status.classList.toggle(`a11y-tts__status--${type}`, status.type === type);
      });
      const mode = settings.mode === 'page' ? instance.texts.mode_page : instance.texts.mode_selection;
      const voiceName = settings.voice || instance.texts.voice_auto;
      instance.compactState.textContent = `${mode} · ${voiceName} · ${settings.rate}x`;
      instance.compactState.hidden = false;
    });
  }

  function createTtsCard(feature) {
    const texts = translations(feature, scope.i18n);
    const article = document.createElement('article');
    article.className = 'a11y-card a11y-card--tts';
    article.setAttribute('data-role', 'feature-card');
    const header = append(document, article, 'div', 'a11y-tts__header');
    const meta = append(document, header, 'div', 'meta');
    meta.setAttribute('data-role', 'feature-meta');
    append(document, meta, 'span', 'label', feature?.label ?? '');
    if (feature?.hint) append(document, meta, 'span', 'hint', feature.hint);
    const switchLabel = append(document, header, 'label', 'a11y-switch');
    switchLabel.setAttribute('data-role', 'feature-switch');
    const input = append(document, switchLabel, 'input');
    input.type = 'checkbox'; input.dataset.feature = feature?.slug || 'audition-text-to-speech';
    input.setAttribute('data-role', 'feature-input');
    input.setAttribute('aria-label', feature?.aria_label || feature?.label || '');
    append(document, switchLabel, 'span', 'track'); append(document, switchLabel, 'span', 'thumb');
    const compact = createCompactDisclosure(document, texts.compact_label);
    article.appendChild(compact.details);
    const body = append(document, compact.content, 'div', 'a11y-tts__body');
    if (texts.intro) append(document, body, 'p', 'a11y-tts__intro', texts.intro);
    append(document, body, 'p', 'a11y-tts__label', texts.mode_label);
    const mode = append(document, body, 'div', 'a11y-tts__modes');
    const selectionButton = append(document, mode, 'button', 'a11y-tts__mode', texts.mode_selection);
    const pageButton = append(document, mode, 'button', 'a11y-tts__mode', texts.mode_page);
    selectionButton.type = pageButton.type = 'button';
    if (texts.mode_hint) append(document, body, 'p', 'a11y-tts__hint', texts.mode_hint);
    append(document, body, 'p', 'a11y-tts__label', texts.controls_label);
    const controls = append(document, body, 'div', 'a11y-tts__controls');
    const playButton = append(document, controls, 'button', 'a11y-tts__button a11y-tts__button--play', texts.play_label);
    const pauseButton = append(document, controls, 'button', 'a11y-tts__button a11y-tts__button--pause', texts.pause_label);
    const stopButton = append(document, controls, 'button', 'a11y-tts__button a11y-tts__button--stop', texts.stop_label);
    playButton.type = pauseButton.type = stopButton.type = 'button';
    const statusNode = append(document, body, 'div', 'a11y-tts__status');
    statusNode.setAttribute('role', 'status'); statusNode.setAttribute('aria-live', 'polite');
    if (texts.tracking_hint) append(document, body, 'p', 'a11y-tts__hint a11y-tts__tracking-hint', texts.tracking_hint);
    const trackingUnavailable = texts.tracking_unavailable
      ? append(document, body, 'p', 'a11y-tts__info a11y-tts__tracking-unavailable', texts.tracking_unavailable)
      : null;
    const volumeLabel = append(document, body, 'label', 'a11y-tts__label', texts.volume_label);
    const volumeValue = append(document, volumeLabel, 'span', 'a11y-tts__value');
    const volumeControls = append(document, body, 'div', 'a11y-tts__slider');
    const volumeMinus = append(document, volumeControls, 'button', 'a11y-tts__slider-btn', '−');
    volumeMinus.type = 'button'; volumeMinus.setAttribute('aria-label', texts.volume_decrease);
    const volume = append(document, volumeControls, 'input', 'a11y-tts__range');
    volume.type = 'range'; volume.min = '0'; volume.max = '100'; volume.step = '5';
    volume.setAttribute('aria-label', texts.volume_label);
    const volumePlus = append(document, volumeControls, 'button', 'a11y-tts__slider-btn', '+');
    volumePlus.type = 'button'; volumePlus.setAttribute('aria-label', texts.volume_increase);
    const rateLabel = append(document, body, 'p', 'a11y-tts__label', texts.rate_label);
    const rateValue = append(document, rateLabel, 'span', 'a11y-tts__value');
    if (texts.rate_hint) append(document, body, 'p', 'a11y-tts__hint', texts.rate_hint);
    const rateOptions = append(document, body, 'div', 'a11y-tts__rate-options');
    rateOptions.setAttribute('role', 'group');
    const rateButtons = TTS_RATE_PRESETS.map((value) => {
      const button = append(document, rateOptions, 'button', 'a11y-tts__rate-option', value === 1 ? texts.rate_normal : `${value}x`);
      button.type = 'button'; button.dataset.rate = String(value); button.setAttribute('aria-pressed', 'false');
      return { button, value };
    });
    const voiceLabel = append(document, body, 'label', 'a11y-tts__label', texts.voice_label);
    const voiceSelect = append(document, voiceLabel, 'select', 'a11y-tts__select');
    voiceSelect.setAttribute('aria-label', texts.voice_label);
    append(document, body, 'p', 'a11y-tts__hint', texts.voice_hint);
    if (texts.info_tip) append(document, body, 'p', 'a11y-tts__info', texts.info_tip);
    if (texts.info_shortcuts) append(document, body, 'p', 'a11y-tts__info a11y-tts__info--muted', texts.info_shortcuts);
    const instance = { article, body, input, texts, compactDetails: compact.details, compactState: compact.state, selectionButton, pageButton, playButton, pauseButton, stopButton, status: statusNode, trackingUnavailable, volume, volumeValue, volumeMinus, volumePlus, rateValue, rateButtons, voiceSelect };
    instances.add(instance);
    listen(input, 'change', () => scope.set?.(input.dataset.feature, input.checked));
    listen(selectionButton, 'click', () => updateSettings({ mode: 'selection' }));
    listen(pageButton, 'click', () => updateSettings({ mode: 'page' }));
    listen(playButton, 'click', () => play());
    listen(pauseButton, 'click', () => playbackState === 'paused' ? play() : pause());
    listen(stopButton, 'click', () => stop());
    listen(volume, 'input', () => updateSettings({ volume: Number(volume.value) / 100 }, { persist: false }));
    listen(volume, 'change', () => updateSettings({ volume: Number(volume.value) / 100 }));
    listen(volumeMinus, 'click', () => updateSettings({ volume: settings.volume - 0.05 }));
    listen(volumePlus, 'click', () => updateSettings({ volume: settings.volume + 0.05 }));
    rateButtons.forEach(({ button, value }) => listen(button, 'click', () => updateSettings({ rate: value })));
    listen(voiceSelect, 'change', () => updateSettings({ voice: voiceSelect.value }));
    populateVoices(instance); idle(); sync();
    return article;
  }

  const selectionHandler = () => refreshSelection();
  listen(document, 'selectionchange', selectionHandler);
  listen(document, 'mouseup', selectionHandler);
  listen(document, 'keyup', selectionHandler);
  listen(document, 'keydown', (event) => {
    if (!active || event.defaultPrevented || event.target?.matches?.('input, textarea, [contenteditable="true"]')) return;
    if (event.key === ' ' && scope.refs?.panel?.getAttribute?.('aria-hidden') !== 'true') {
      event.preventDefault();
      playbackState === 'paused' ? play() : (playbackState === 'playing' || playbackState === 'queued') ? pause() : play();
    }
    if (event.key === 'Escape' && hasActivePlayback()) { event.preventDefault(); stop(); }
  });
  if (synth?.addEventListener) listen(synth, 'voiceschanged', loadVoices);
  else if (synth) {
    const previous = synth.onvoiceschanged;
    synth.onvoiceschanged = loadVoices;
    scope.onCleanup(() => { if (synth.onvoiceschanged === loadVoices) synth.onvoiceschanged = previous ?? null; });
  }
  observeLanguages();

  scope.registerFeatureFactory('text-to-speech', createTtsCard);
  scope.registerFeature('audition-text-to-speech', (on) => { active = Boolean(on); if (!active) stop({ silent: true }); idle(); sync(); });
  scope.onCleanup(() => {
    if (cleaned) return;
    cleaned = true;
    stop({ silent: true });
    clearTracking();
    languageObserver?.disconnect?.();
    languageObserver = null;
    [...removers].forEach((remove) => remove());
    timers.forEach((timer) => window.clearTimeout?.(timer));
    timers.clear();
    instances.clear();
  });
  loadVoices(); idle();

  return Object.freeze({
    play, pause, resume: play, stop, reset, updateSettings, prepareTtsChunks,
    getSettings: () => ({ ...settings }),
    getPlaybackState: () => ({
      state: playbackState,
      runId,
      chunkIndex: playback?.index ?? -1,
      chunkCount: playback?.prepared?.chunks?.length ?? 0,
      boundary: playback?.boundary ?? 0,
      boundaryReliable: Boolean(playback?.boundaryReliable),
      language: playback?.language ?? '',
      voice: playback?.voiceName ?? '',
      error: lastError,
      tracking: tracking.mode,
      trackingActive: tracking.active,
      trackingStart: tracking.start,
      trackingEnd: tracking.end,
      trackingMapped: Boolean(playback?.positions),
    }),
    isSupported: () => supported,
    isTrackingSupported: () => trackingSupported,
  });
}

export default initialize;
