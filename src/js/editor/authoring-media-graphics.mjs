const CHART_TOKEN_PATTERN = /(?:^|[\s/_-])(?:chart|dataviz|diagram|graph|plot)(?:$|[\s/_-])/iu;
const HOVER_TOKEN_PATTERN = /(?:^|[\s_-])(?:hover|tooltip)(?:$|[\s_-])/iu;

function freezeFinding(rule, type, message, details = {}) {
  return Object.freeze({
    rule,
    type,
    message,
    explanation: details.explanation || '',
    instruction: details.instruction || '',
    actionLabel: details.actionLabel || '',
    evidence: Object.freeze([...(details.evidence || [])]),
    limitation: details.limitation || '',
    standard: details.standard || '',
  });
}

function stringAttribute(attributes, key) {
  return typeof attributes?.[key] === 'string' ? attributes[key] : '';
}

function sourceMarkup(attributes = {}) {
  return [
    stringAttribute(attributes, 'content'),
    stringAttribute(attributes, 'text'),
    stringAttribute(attributes, 'html'),
  ].filter(Boolean).join('\n');
}

function plainText(value = '') {
  return String(value)
    .replace(/<[^>]*>/gu, ' ')
    .replace(/&nbsp;|&#160;/giu, ' ')
    .replace(/\s+/gu, ' ')
    .trim();
}

function attributeValue(source, name) {
  const match = String(source).match(new RegExp(`\\b${name}\\s*=\\s*(["'])(.*?)\\1`, 'iu'));
  return match?.[2] ?? '';
}

function openingTags(markup) {
  return [...String(markup).matchAll(/<([a-z][\w:-]*)\b([^>]*)>/giu)]
    .map(match => Object.freeze({ name: match[1].toLowerCase(), attributes: match[2] || '' }));
}

function mediaKind(block, markup) {
  if (block.name === 'core/audio' || /<audio\b/iu.test(markup)) return 'audio';
  if (block.name === 'core/video' || /<video\b/iu.test(markup)) return 'video';
  return '';
}

function trackKinds(attributes, markup) {
  const kinds = [];
  if (Array.isArray(attributes.tracks)) {
    attributes.tracks.forEach(track => {
      if (track && typeof track.kind === 'string' && track.kind.trim()) kinds.push(track.kind.trim().toLowerCase());
    });
  }
  openingTags(markup).filter(tag => tag.name === 'track').forEach(tag => {
    const kind = attributeValue(tag.attributes, 'kind').trim().toLowerCase();
    if (kind) kinds.push(kind);
  });
  return [...new Set(kinds)];
}

function hasTranscriptEvidence(attributes, markup) {
  const attributeEvidence = ['transcript', 'transcriptUrl', 'description', 'longDescription']
    .some(key => typeof attributes[key] === 'string' && attributes[key].trim());
  return attributeEvidence
    || /<(?:a|details|section)\b[^>]*(?:class|id)\s*=\s*(["'])[^"']*\btranscript(?:ion)?\b[^"']*\1/iu.test(markup);
}

function rawMediaTag(markup, kind) {
  return openingTags(markup).find(tag => tag.name === kind);
}

function localMediaControls(block, markup, kind) {
  if (block.name === `core/${kind}`) return block.attributes?.controls !== false;
  const tag = rawMediaTag(markup, kind);
  return tag ? /\bcontrols(?:\s*=|\s|$)/iu.test(tag.attributes) : true;
}

function chartLike(block, markup) {
  const source = `${block.name || ''} ${stringAttribute(block.attributes, 'className')} ${stringAttribute(block.attributes, 'url')}`;
  return CHART_TOKEN_PATTERN.test(source)
    || /<(?:canvas)\b/iu.test(markup)
    || /<svg\b[^>]*(?:class|id)\s*=\s*(["'])[^"']*(?:chart|graph|plot|diagram)[^"']*\1/iu.test(markup);
}

function hasLocalChartAlternative(attributes, markup) {
  const declared = ['summary', 'description', 'longDescription', 'tableData', 'accessibleTable']
    .some(key => {
      const value = attributes[key];
      return typeof value === 'string' ? Boolean(value.trim()) : Boolean(value);
    });
  const canvasFallback = [...String(markup).matchAll(/<canvas\b[^>]*>([\s\S]*?)<\/canvas>/giu)]
    .some(match => plainText(match[1]) !== '');
  return declared || /<table\b/iu.test(markup) || canvasFallback;
}

function canvasWithoutAlternative(markup) {
  const canvases = [...String(markup).matchAll(/<canvas\b([^>]*)>([\s\S]*?)<\/canvas>/giu)];
  return canvases.filter(match => {
    const attributes = match[1] || '';
    if (attributeValue(attributes, 'aria-hidden').toLowerCase() === 'true') return false;
    const named = attributeValue(attributes, 'aria-label').trim()
      || attributeValue(attributes, 'aria-labelledby').trim();
    return !named && plainText(match[2]) === '';
  }).length;
}

function hasNamedInteractiveAncestor(markup, index) {
  const source = String(markup);
  const lower = source.toLowerCase();
  return ['a', 'button'].some(name => {
    const openingIndex = lower.lastIndexOf(`<${name}`, index);
    const closingIndex = lower.lastIndexOf(`</${name}`, index);
    if (openingIndex < 0 || openingIndex < closingIndex) return false;
    const openingEnd = source.indexOf('>', openingIndex);
    if (openingEnd < 0 || openingEnd > index) return false;
    const attributes = source.slice(openingIndex + name.length + 1, openingEnd);
    return Boolean(
      attributeValue(attributes, 'aria-label').trim()
      || attributeValue(attributes, 'aria-labelledby').trim(),
    );
  });
}

function unnamedSvgCount(markup) {
  return [...String(markup).matchAll(/<svg\b([^>]*)>([\s\S]*?)<\/svg>/giu)].filter(match => {
    const attributes = match[1] || '';
    if (attributeValue(attributes, 'aria-hidden').toLowerCase() === 'true') return false;
    if (hasNamedInteractiveAncestor(markup, match.index)) return false;
    return !attributeValue(attributes, 'aria-label').trim()
      && !attributeValue(attributes, 'aria-labelledby').trim()
      && !/<title\b[^>]*>\s*\S[\s\S]*?<\/title>/iu.test(match[2]);
  }).length;
}

function seriesCollection(attributes = {}) {
  const value = Array.isArray(attributes.series)
    ? attributes.series
    : Array.isArray(attributes.datasets) ? attributes.datasets : [];
  return value.filter(item => item && typeof item === 'object');
}

function colorOnlySeriesEvidence(attributes = {}) {
  const series = seriesCollection(attributes);
  if (series.length < 2) return null;
  const withColor = series.filter(item => typeof (item.color || item.backgroundColor || item.borderColor) === 'string');
  if (withColor.length < 2) return null;
  const withoutAnotherCue = withColor.filter(item => ![
    item.label,
    item.name,
    item.pattern,
    item.dash,
    item.shape,
    item.symbol,
    item.marker,
    item.lineStyle,
  ].some(value => typeof value === 'string' ? value.trim() : Boolean(value)));
  return withoutAnotherCue.length ? Object.freeze({
    colored: withColor.length,
    withoutAnotherCue: withoutAnotherCue.length,
  }) : null;
}

function hoverOnlyEvidence(attributes = {}, markup = '') {
  const declaredHover = ['interaction', 'trigger', 'activation'].some(key => (
    typeof attributes[key] === 'string' && attributes[key].toLowerCase() === 'hover'
  ));
  const classHover = HOVER_TOKEN_PATTERN.test(stringAttribute(attributes, 'className'));
  const tags = openingTags(markup);
  const pointerHover = tags.some(tag => (
    /\bon(?:mouse(?:enter|over)|pointerenter)\s*=/iu.test(tag.attributes)
    && !/\bon(?:focus|click|key(?:down|up))\s*=/iu.test(tag.attributes)
  ));
  const namedHover = tags.some(tag => {
    const tokens = `${attributeValue(tag.attributes, 'class')} ${attributeValue(tag.attributes, 'id')}`;
    return HOVER_TOKEN_PATTERN.test(tokens)
      && !attributeValue(tag.attributes, 'tabindex').trim()
      && !/\bon(?:focus|click|key(?:down|up))\s*=/iu.test(tag.attributes);
  });
  return declaredHover || classHover || pointerHover || namedHover;
}

export function analyzeMediaGraphicsBlock(block, i18n = globalThis.wp?.i18n) {
  if (!block || typeof block !== 'object') return Object.freeze([]);
  const __ = i18n?.__ || (value => value);
  const sprintf = i18n?.sprintf || ((format, ...values) => (
    format.replace(/%(?:(\d+)\$)?(?:\.\d+)?[sdf]/gu, (_match, position) => String(values[(position ? Number(position) : 1) - 1] ?? ''))
  ));
  const attributes = block.attributes || {};
  const markup = sourceMarkup(attributes);
  const findings = [];
  const kind = mediaKind(block, markup);

  if (kind) {
    const tracks = trackKinds(attributes, markup);
    const transcript = hasTranscriptEvidence(attributes, markup);
    const evidence = [
      tracks.length
        ? sprintf(__('Declared track kinds: %s.', 'a11y-widget'), tracks.join(', '))
        : __('No caption, subtitle or description track is declared in this block source.', 'a11y-widget'),
      transcript
        ? __('A local transcript or description indicator is declared.', 'a11y-widget')
        : __('No local transcript or description indicator is declared.', 'a11y-widget'),
    ];
    findings.push(freezeFinding(
      'media-alternatives-review',
      'needs-review',
      kind === 'video'
        ? __('Check the captions, transcript and, where necessary, audio description for the video.', 'a11y-widget')
        : __('Check that a relevant transcript is available for the audio content.', 'a11y-widget'),
      {
        explanation: __('Declared tracks and links do not prove that the alternatives are complete, synchronized, accurate or equivalent to the final media.', 'a11y-widget'),
        instruction: kind === 'video'
          ? __('Provide synchronized captions and a transcript; add audio description or a media alternative when visual information is essential.', 'a11y-widget')
          : __('Provide a transcript that conveys speech and relevant sounds, unless the audio is clearly identified as an alternative for equivalent text.', 'a11y-widget'),
        actionLabel: __('Locate media', 'a11y-widget'),
        evidence,
        limitation: __('The editor does not decode the media, classify it as live or prerecorded, or assess the quality of declared alternatives.', 'a11y-widget'),
        standard: kind === 'video' ? 'WCAG 1.2.1 / 1.2.2 / 1.2.3 / 1.2.5' : 'WCAG 1.2.1',
      },
    ));

    const controls = localMediaControls(block, markup, kind);
    const autoplay = attributes.autoplay === true
      || new RegExp(`<${kind}\\b[^>]*\\bautoplay(?:\\s*=|\\s|>)`, 'iu').test(markup);
    if (!controls) {
      findings.push(freezeFinding(
        autoplay && kind === 'audio' ? 'background-audio-controls-review' : 'custom-media-controls-review',
        'needs-review',
        autoplay && kind === 'audio'
          ? __('Audio is configured to start automatically without native controls.', 'a11y-widget')
          : __('Native media controls are explicitly disabled.', 'a11y-widget'),
        {
          explanation: __('Custom controls may exist elsewhere, but their accessible names, keyboard operation, states and timing controls are not visible in this block source.', 'a11y-widget'),
          instruction: __('Provide accessible play, pause, stop, volume and seek controls as appropriate, and test them with keyboard and assistive technologies.', 'a11y-widget'),
          actionLabel: __('Locate media controls', 'a11y-widget'),
          evidence: [autoplay
            ? __('Autoplay is declared and native controls are disabled.', 'a11y-widget')
            : __('The media controls attribute is disabled or absent from custom HTML.', 'a11y-widget')],
          limitation: __('Custom player scripts and controls outside this block are not analyzed.', 'a11y-widget'),
          standard: autoplay && kind === 'audio' ? 'WCAG 1.4.2 / 2.1.1' : 'WCAG 2.1.1 / 4.1.2',
        },
      ));
    }
  }

  const missingCanvasAlternatives = canvasWithoutAlternative(markup);
  if (missingCanvasAlternatives > 0) {
    findings.push(freezeFinding(
      'canvas-alternative-review',
      'needs-review',
      __('A canvas element has no local fallback text or accessible name.', 'a11y-widget'),
      {
        explanation: __('Canvas pixels and scripted semantics are not available to assistive technologies unless an equivalent alternative is provided.', 'a11y-widget'),
        instruction: __('Provide an equivalent text or data-table alternative and expose accessible controls for any canvas interaction.', 'a11y-widget'),
        actionLabel: __('Locate canvas', 'a11y-widget'),
        evidence: [sprintf(__('%d canvas element(s) lack local fallback or naming evidence.', 'a11y-widget'), missingCanvasAlternatives)],
        limitation: __('Canvas pixels, drawing commands, scripts and alternatives elsewhere on the page are not analyzed.', 'a11y-widget'),
        standard: 'WCAG 1.1.1 / 1.3.1 / 2.1.1',
      },
    ));
  }

  const unnamedSvgs = unnamedSvgCount(markup);
  if (unnamedSvgs > 0) {
    findings.push(freezeFinding(
      'svg-name-review',
      'needs-review',
      __('An inline SVG has no local title or accessible-name attribute.', 'a11y-widget'),
      {
        explanation: __('The SVG may be decorative, but the source does not explicitly hide it or provide a local name.', 'a11y-widget'),
        instruction: __('If informative, provide an accessible name and an equivalent description. If decorative, hide it from assistive technologies.', 'a11y-widget'),
        actionLabel: __('Locate SVG', 'a11y-widget'),
        evidence: [sprintf(__('%d inline SVG element(s) require purpose review.', 'a11y-widget'), unnamedSvgs)],
        limitation: __('Referenced SVG symbols, external files and the final accessibility tree are not analyzed.', 'a11y-widget'),
        standard: 'WCAG 1.1.1 / 4.1.2',
      },
    ));
  }

  const isChart = chartLike(block, markup);
  const localAlternative = hasLocalChartAlternative(attributes, markup);
  if (isChart && !localAlternative && missingCanvasAlternatives === 0) {
    findings.push(freezeFinding(
      'chart-equivalence-review',
      'needs-review',
      __('A chart-like block has no local data-table or extended-description evidence.', 'a11y-widget'),
      {
        explanation: __('A short name may identify a graphic without conveying its relationships, values, trends or interactive state.', 'a11y-widget'),
        instruction: __('Provide a concise summary plus an equivalent data table or extended description, and keep both synchronized with the chart.', 'a11y-widget'),
        actionLabel: __('Locate chart', 'a11y-widget'),
        evidence: [sprintf(__('Chart-like source: %s.', 'a11y-widget'), block.name || stringAttribute(attributes, 'className') || 'inline markup')],
        limitation: __('The meaning of a chart is never inferred from pixels or drawing code.', 'a11y-widget'),
        standard: 'WCAG 1.1.1 / 1.3.1',
      },
    ));
  }

  const colorEvidence = colorOnlySeriesEvidence(attributes);
  if (colorEvidence) {
    findings.push(freezeFinding(
      'chart-color-encoding-review',
      'needs-review',
      __('Chart series declare color without a local non-color cue for every series.', 'a11y-widget'),
      {
        explanation: __('People who do not distinguish the declared colors still need text labels, patterns, shapes, symbols, line styles or another cue.', 'a11y-widget'),
        instruction: __('Add direct labels and a non-color visual cue for each series, then verify the chart without relying on color differences.', 'a11y-widget'),
        actionLabel: __('Locate chart colors', 'a11y-widget'),
        evidence: [sprintf(__('%1$d colored series; %2$d lack a declared non-color cue.', 'a11y-widget'), colorEvidence.colored, colorEvidence.withoutAnotherCue)],
        limitation: __('Rendered labels, patterns, contours, contrast and series meaning are not inspected.', 'a11y-widget'),
        standard: 'WCAG 1.4.1 / 1.4.11',
      },
    ));
  }

  if (hoverOnlyEvidence(attributes, markup)) {
    findings.push(freezeFinding(
      'hover-only-chart-interaction-review',
      'needs-review',
      __('The source suggests information or interaction that is available on hover only.', 'a11y-widget'),
      {
        explanation: __('Pointer hover alone does not expose the same content to keyboard, touch or many assistive-technology users.', 'a11y-widget'),
        instruction: __('Expose the same information on keyboard focus and through persistent text or controls; test dismissible, hoverable and persistent behavior.', 'a11y-widget'),
        actionLabel: __('Locate hover interaction', 'a11y-widget'),
        evidence: [__('Hover-oriented source attributes or class names are present without a local focus or click cue.', 'a11y-widget')],
        limitation: __('Runtime handlers, focus behavior and equivalent interactions elsewhere on the page are not analyzed.', 'a11y-widget'),
        standard: 'WCAG 1.4.13 / 2.1.1',
      },
    ));
  }

  return Object.freeze(findings);
}

export default analyzeMediaGraphicsBlock;
