const MOTION_CLASS_PATTERN = /(?:^|[\s_-])(animate|animation|autoplay|carousel|marquee|parallax|slider|ticker)(?:$|[\s_-])/iu;
const GIF_URL_PATTERN = /\.(?:gif|apng)(?:[?#]|$)/iu;
const VIDEO_URL_PATTERN = /\.(?:mp4|m4v|mov|ogv|webm)(?:[?#]|$)/iu;
const CSS_PROPERTY_PATTERN = /(?:^|[;{]\s*)(animation(?:-[a-z-]+)?|transition(?:-[a-z-]+)?|background-attachment)\s*:\s*([^;}]+)/giu;
const TIME_PATTERN = /(-?\d*\.?\d+)\s*(ms|s)\b/giu;
const UNSUPPORTED_BLOCK_PATTERN = /(?:^|\/)(?:embed|iframe|canvas|webgl|webgpu)(?:$|[-/])/iu;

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

function collectInlineCss(attributes = {}) {
  const sources = [];
  const markup = sourceMarkup(attributes);
  for (const match of markup.matchAll(/\bstyle\s*=\s*(["'])([\s\S]*?)\1/giu)) {
    if (match[2]) sources.push(match[2]);
  }
  for (const match of markup.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/giu)) {
    if (match[1]) sources.push(match[1]);
  }
  if (typeof attributes.style === 'string') sources.push(attributes.style);
  if (typeof attributes.customCSS === 'string') sources.push(attributes.customCSS);

  const seen = new Set();
  function visit(value, path = [], depth = 0) {
    if (!value || depth > 5 || seen.has(value)) return;
    if (typeof value === 'object') seen.add(value);
    if (typeof value === 'string') {
      const key = String(path.at(-1) || '');
      const cssKey = key.replace(/[A-Z]/g, letter => `-${letter.toLowerCase()}`);
      if (/^(?:animation|transition|background-attachment)/u.test(cssKey)) {
        sources.push(`${cssKey}: ${value}`);
      } else if (/(?:^|[-_])css$/iu.test(key)) {
        sources.push(value);
      }
      return;
    }
    if (Array.isArray(value)) {
      value.slice(0, 100).forEach((item, index) => visit(item, [...path, index], depth + 1));
      return;
    }
    if (typeof value === 'object') {
      Object.entries(value).slice(0, 100).forEach(([key, item]) => visit(item, [...path, key], depth + 1));
    }
  }
  visit(attributes.style, ['style']);
  return [...new Set(sources.map(value => value.trim()).filter(Boolean))];
}

export function parseCssTime(value) {
  const match = String(value ?? '').trim().match(/^(-?\d*\.?\d+)\s*(ms|s)$/iu);
  if (!match) return null;
  const number = Number(match[1]);
  if (!Number.isFinite(number)) return null;
  return match[2].toLowerCase() === 's' ? number * 1000 : number;
}

function cssMotionEvidence(cssSources = []) {
  const animations = [];
  const transitions = [];
  let parallax = false;
  cssSources.forEach(source => {
    let match = CSS_PROPERTY_PATTERN.exec(source);
    while (match) {
      const property = match[1].toLowerCase();
      const value = match[2].trim();
      if (property === 'background-attachment' && /\bfixed\b/iu.test(value)) parallax = true;
      const target = property.startsWith('animation') ? animations : transitions;
      if (property.startsWith('animation') || property.startsWith('transition')) {
        const durations = [...value.matchAll(TIME_PATTERN)]
          .map(item => parseCssTime(`${item[1]}${item[2]}`))
          .filter(item => item !== null);
        target.push(Object.freeze({ property, value, durations }));
      }
      match = CSS_PROPERTY_PATTERN.exec(source);
    }
    CSS_PROPERTY_PATTERN.lastIndex = 0;
  });

  const animationDisabled = animations.length > 0 && animations.every(item => (
    /\b(?:none|initial|revert|unset)\b/iu.test(item.value)
    || (item.durations.length > 0 && item.durations.every(duration => duration <= 0))
  ));
  const transitionDisabled = transitions.length > 0 && transitions.every(item => (
    /\b(?:none|initial|revert|unset)\b/iu.test(item.value)
    || (item.durations.length > 0 && item.durations.every(duration => duration <= 0))
  ));
  const positiveDurations = animations
    .flatMap(item => item.durations)
    .filter(duration => duration > 0);
  const fastestDuration = positiveDurations.length ? Math.min(...positiveDurations) : null;
  const infinite = animations.some(item => /\binfinite\b/iu.test(item.value));
  return Object.freeze({
    animations: animationDisabled ? [] : animations,
    transitions: transitionDisabled ? [] : transitions,
    parallax,
    fastestDuration,
    cycleRate: fastestDuration ? 1000 / fastestDuration : null,
    infinite,
  });
}

function mediaUrls(attributes = {}) {
  return [
    attributes.url,
    attributes.src,
    attributes.mediaUrl,
    attributes.href,
    attributes.poster,
  ].filter(value => typeof value === 'string');
}

function htmlHasAttribute(markup, tag, attribute) {
  const tagPattern = new RegExp(`<${tag}\\b([^>]*)>`, 'iu');
  return new RegExp(`\\b${attribute}(?:\\s*=|\\s|$)`, 'iu').test(tagPattern.exec(markup)?.[1] || '');
}

function mediaKind(block, markup) {
  if (block.name === 'core/audio' || /<audio\b/iu.test(markup)) return 'audio';
  if (block.name === 'core/video' || /<video\b/iu.test(markup)) return 'video';
  if (block.name === 'core/cover' && (
    block.attributes?.backgroundType === 'video'
    || mediaUrls(block.attributes).some(url => VIDEO_URL_PATTERN.test(url))
  )) return 'background-video';
  return '';
}

export function analyzeMotionFlashBlock(block, i18n = globalThis.wp?.i18n) {
  if (!block || typeof block !== 'object') return Object.freeze([]);
  const __ = i18n?.__ || (value => value);
  const sprintf = i18n?.sprintf || ((format, ...values) => (
    format.replace(/%(?:(\d+)\$)?(?:\.\d+)?[sdf]/gu, (_match, position) => String(values[(position ? Number(position) : 1) - 1] ?? ''))
  ));
  const attributes = block.attributes || {};
  const markup = sourceMarkup(attributes);
  const className = stringAttribute(attributes, 'className');
  const findings = [];

  const legacyElements = [...new Set(
    [...markup.matchAll(/<(marquee|blink)\b/giu)].map(match => match[1].toLowerCase()),
  )];
  if (legacyElements.length) {
    findings.push(freezeFinding(
      'legacy-moving-element',
      'problem',
      __('An obsolete automatic movement element is present in this block.', 'a11y-widget'),
      {
        explanation: __('The source explicitly contains an element that moves or blinks without a reliable modern control contract.', 'a11y-widget'),
        instruction: __('Remove the moving element. Present the information statically, or use an intentional animation with a visible pause or stop control.', 'a11y-widget'),
        actionLabel: __('Locate moving element', 'a11y-widget'),
        evidence: [sprintf(__('Declared element: <%s>.', 'a11y-widget'), legacyElements.join('>, <'))],
        standard: 'WCAG 2.2.2 / 2.3.1',
      },
    ));
  }

  const css = cssMotionEvidence(collectInlineCss(attributes));
  if (css.animations.length) {
    const evidence = [];
    if (css.fastestDuration !== null) {
      evidence.push(sprintf(__('Shortest declared animation cycle: %1$d ms (about %2$s cycles/s, not a measured flash rate).', 'a11y-widget'), Math.round(css.fastestDuration), css.cycleRate.toFixed(2)));
    } else {
      evidence.push(__('An animation declaration is present, but its duration is not available in the block source.', 'a11y-widget'));
    }
    if (css.infinite) evidence.push(__('The declaration includes an infinite iteration.', 'a11y-widget'));
    findings.push(freezeFinding(
      'css-animation-review',
      'needs-review',
      css.cycleRate > 3
        ? __('A CSS animation declares a rapid cycle that requires specialist review.', 'a11y-widget')
        : __('A CSS animation is declared in this block.', 'a11y-widget'),
      {
        explanation: __('A CSS cycle rate does not reveal the number of flashes, luminance change, saturated-red transition, visible area or final composited output.', 'a11y-widget'),
        instruction: __('Remove non-essential motion, honor reduced-motion preferences, provide a pause or stop control when required, and test the final rendering with an appropriate flash-analysis process.', 'a11y-widget'),
        actionLabel: __('Locate animation', 'a11y-widget'),
        evidence,
        limitation: __('This result inventories source declarations; it is not a flash-threshold measurement.', 'a11y-widget'),
        standard: 'WCAG 2.2.2 / 2.3.1',
      },
    ));
  }

  if (css.transitions.length) {
    findings.push(freezeFinding(
      'css-transition-review',
      'needs-review',
      __('A CSS transition is declared in this block.', 'a11y-widget'),
      {
        explanation: __('The block source does not show whether the transition starts from an intentional action or creates essential or non-essential motion.', 'a11y-widget'),
        instruction: __('Review the interaction, keep it operable without motion and honor reduced-motion preferences.', 'a11y-widget'),
        actionLabel: __('Locate transition', 'a11y-widget'),
        evidence: [__('Inline or block-level transition declaration detected.', 'a11y-widget')],
        standard: 'WCAG 2.3.3',
      },
    ));
  }

  const parallax = attributes.hasParallax === true
    || css.parallax
    || MOTION_CLASS_PATTERN.test(className) && /parallax/iu.test(className);
  if (parallax) {
    findings.push(freezeFinding(
      'parallax-review',
      'needs-review',
      __('A parallax or fixed-background effect is declared.', 'a11y-widget'),
      {
        explanation: __('The editor can identify the declaration but cannot determine the perceived motion or whether an equivalent reduced-motion presentation exists.', 'a11y-widget'),
        instruction: __('Remove non-essential parallax or provide a reduced-motion alternative that is active before the effect starts.', 'a11y-widget'),
        actionLabel: __('Locate parallax effect', 'a11y-widget'),
        evidence: [attributes.hasParallax === true
          ? __('WordPress Cover attribute “hasParallax” is enabled.', 'a11y-widget')
          : __('A parallax class or fixed background declaration is present.', 'a11y-widget')],
        standard: 'WCAG 2.3.3',
      },
    ));
  }

  const animatedUrls = mediaUrls(attributes).filter(url => GIF_URL_PATTERN.test(url));
  if (animatedUrls.length) {
    findings.push(freezeFinding(
      'animated-image-review',
      'needs-review',
      __('An image URL uses a format that can contain animation.', 'a11y-widget'),
      {
        explanation: __('The file extension alone does not prove that the image is animated or reveal its frames, loop duration or flash characteristics.', 'a11y-widget'),
        instruction: __('Inspect the original file and its looping playback. Replace unnecessary animation and analyze any flashing frames before publication.', 'a11y-widget'),
        actionLabel: __('Locate animated image', 'a11y-widget'),
        evidence: animatedUrls.map(url => sprintf(__('Candidate file: %s', 'a11y-widget'), url)),
        limitation: __('Animated image pixels are not decoded by this source-only check.', 'a11y-widget'),
        standard: 'WCAG 2.2.2 / 2.3.1',
      },
    ));
  }

  const kind = mediaKind(block, markup);
  const autoplay = attributes.autoplay === true
    || (kind === 'audio' && htmlHasAttribute(markup, 'audio', 'autoplay'))
    || ((kind === 'video' || kind === 'background-video') && htmlHasAttribute(markup, 'video', 'autoplay'))
    || kind === 'background-video';
  if (autoplay) {
    const looping = attributes.loop === true
      || htmlHasAttribute(markup, kind === 'audio' ? 'audio' : 'video', 'loop')
      || kind === 'background-video';
    findings.push(freezeFinding(
      'autoplay-media-review',
      'needs-review',
      __('Media is configured to start automatically.', 'a11y-widget'),
      {
        explanation: __('The block attributes do not prove the playback duration, whether motion runs beside other content, whether it is essential, or whether visitors can stop it.', 'a11y-widget'),
        instruction: __('Disable autoplay when it is not essential. Otherwise provide an accessible pause or stop control and review the final media for flashes.', 'a11y-widget'),
        actionLabel: __('Locate autoplay media', 'a11y-widget'),
        evidence: [
          sprintf(__('Media kind: %s.', 'a11y-widget'), kind || 'unknown'),
          looping ? __('Looping is declared.', 'a11y-widget') : __('Looping is not declared in the block attributes.', 'a11y-widget'),
        ],
        limitation: __('Duration and rendered frames are not available to this block-source check.', 'a11y-widget'),
        standard: 'WCAG 2.2.2 / 2.3.1',
      },
    ));
  }

  if (MOTION_CLASS_PATTERN.test(className) && !parallax) {
    findings.push(freezeFinding(
      'motion-class-review',
      'needs-review',
      __('A class name suggests a motion component.', 'a11y-widget'),
      {
        explanation: __('Class names are only a heuristic; the associated theme or plugin stylesheet is outside the block attributes.', 'a11y-widget'),
        instruction: __('Inspect the rendered component and its external styles, including autoplay, controls and reduced-motion behavior.', 'a11y-widget'),
        actionLabel: __('Locate motion component', 'a11y-widget'),
        evidence: [sprintf(__('Class name: %s', 'a11y-widget'), className)],
        limitation: __('External CSS and scripts are not analyzed.', 'a11y-widget'),
      },
    ));
  }

  const unsupported = [];
  if (kind === 'video' || kind === 'background-video') unsupported.push(__('video frames', 'a11y-widget'));
  if (block.name === 'core/embed' || UNSUPPORTED_BLOCK_PATTERN.test(block.name || '') || /<iframe\b/iu.test(markup)) {
    unsupported.push(__('embedded or cross-origin content', 'a11y-widget'));
  }
  if (/<canvas\b/iu.test(markup)) unsupported.push(__('canvas pixels', 'a11y-widget'));
  if (/\b(?:WebGL|WebGPU|getContext\s*\(\s*["'](?:webgl2?|webgpu))/iu.test(markup)) {
    unsupported.push(__('WebGL or WebGPU output', 'a11y-widget'));
  }
  if (unsupported.length) {
    findings.push(freezeFinding(
      'rendered-flash-analysis-unsupported',
      'unsupported',
      __('Rendered flash analysis is unavailable for this surface.', 'a11y-widget'),
      {
        explanation: __('Block attributes cannot expose every rendered frame, cross-origin resource, shader result or final display-level transition.', 'a11y-widget'),
        instruction: __('Review the final rendered content with an appropriate specialist process before publication. Do not treat the absence of another finding as a safe result.', 'a11y-widget'),
        actionLabel: __('Locate unsupported surface', 'a11y-widget'),
        evidence: [...new Set(unsupported)].map(value => sprintf(__('Unavailable surface: %s.', 'a11y-widget'), value)),
        limitation: __('No pass or fail conclusion is produced for rendered pixels.', 'a11y-widget'),
        standard: 'WCAG 2.3.1',
      },
    ));
  }

  return Object.freeze(findings);
}

export default analyzeMotionFlashBlock;
