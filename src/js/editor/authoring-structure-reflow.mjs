const LANDMARK_TAGS = new Set(['main', 'nav']);
const INTERACTIVE_TAGS = new Set(['a', 'button', 'input', 'select', 'textarea']);
const STATUS_TOKEN_PATTERN = /(?:^|[\s_-])(?:alert|error|message|notice|status|success)(?:$|[\s_-])/iu;
const DRAG_TOKEN_PATTERN = /(?:^|[\s_-])(?:drag|draggable|sortable|swipe)(?:$|[\s_-])/iu;
const CSS_DECLARATION_PATTERN = /(?:^|[;{]\s*)(height|min-height|min-width|overflow-x|position|white-space|width)\s*:\s*([^;}]+)/giu;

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

function plausibleLanguageTag(value) {
  const tag = String(value).trim();
  if (!tag) return false;
  try {
    if (typeof globalThis.Intl?.getCanonicalLocales === 'function') {
      globalThis.Intl.getCanonicalLocales(tag);
      return true;
    }
  } catch {
    return false;
  }
  return /^[a-z]{2,3}(?:-[a-z0-9]{2,8})*$/iu.test(tag);
}

function collectCssSources(attributes = {}) {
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
    if (typeof value === 'string' || typeof value === 'number') {
      const key = String(path.at(-1) || '').replace(/[A-Z]/gu, letter => `-${letter.toLowerCase()}`);
      if (/^(?:height|min-height|min-width|overflow-x|position|white-space|width)$/u.test(key)) {
        sources.push(`${key}: ${value}`);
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

function cssDeclarations(attributes = {}) {
  const declarations = [];
  collectCssSources(attributes).forEach(source => {
    for (const match of source.matchAll(CSS_DECLARATION_PATTERN)) {
      declarations.push(Object.freeze({
        property: match[1].toLowerCase(),
        value: match[2].trim(),
      }));
    }
    CSS_DECLARATION_PATTERN.lastIndex = 0;
  });
  return declarations;
}

function pixelValue(value) {
  const match = String(value).trim().match(/^(\d*\.?\d+)\s*px$/iu);
  if (!match) return null;
  const number = Number(match[1]);
  return Number.isFinite(number) ? number : null;
}

function landmarkEvidence(block, markup, state) {
  const landmarks = [];
  if (block.name === 'core/navigation') {
    landmarks.push({ name: 'nav', labelled: Boolean(
      stringAttribute(block.attributes, 'ariaLabel')
      || stringAttribute(block.attributes, 'label'),
    ) });
  }
  if (block.name === 'core/group' && LANDMARK_TAGS.has(block.attributes?.tagName)) {
    landmarks.push({
      name: block.attributes.tagName,
      labelled: Boolean(stringAttribute(block.attributes, 'ariaLabel')),
    });
  }
  openingTags(markup).forEach(tag => {
    if (!LANDMARK_TAGS.has(tag.name)) return;
    landmarks.push({
      name: tag.name,
      labelled: Boolean(
        attributeValue(tag.attributes, 'aria-label').trim()
        || attributeValue(tag.attributes, 'aria-labelledby').trim(),
      ),
    });
  });

  let duplicateMain = false;
  let ambiguousNavigation = false;
  landmarks.forEach(landmark => {
    if (landmark.name === 'main') {
      state.mainCount = (state.mainCount || 0) + 1;
      if (state.mainCount > 1) duplicateMain = true;
    }
    if (landmark.name === 'nav' && !landmark.labelled) {
      state.unlabelledNavigationCount = (state.unlabelledNavigationCount || 0) + 1;
      if (state.unlabelledNavigationCount > 1) ambiguousNavigation = true;
    }
  });
  return Object.freeze({ duplicateMain, ambiguousNavigation });
}

function unnamedControlCount(markup) {
  const labels = new Set(
    openingTags(markup)
      .filter(tag => tag.name === 'label')
      .map(tag => attributeValue(tag.attributes, 'for'))
      .filter(Boolean),
  );
  let count = 0;
  openingTags(markup).forEach(tag => {
    if (!['input', 'select', 'textarea'].includes(tag.name)) return;
    const type = attributeValue(tag.attributes, 'type').toLowerCase();
    if (tag.name === 'input' && ['button', 'hidden', 'reset', 'submit'].includes(type)) return;
    const id = attributeValue(tag.attributes, 'id');
    const named = Boolean(
      attributeValue(tag.attributes, 'aria-label').trim()
      || attributeValue(tag.attributes, 'aria-labelledby').trim()
      || attributeValue(tag.attributes, 'title').trim()
      || (id && labels.has(id))
    );
    if (!named) count += 1;
  });
  return count;
}

function statusCandidateCount(markup) {
  return openingTags(markup).filter(tag => {
    if (['script', 'style'].includes(tag.name)) return false;
    const tokens = `${attributeValue(tag.attributes, 'class')} ${attributeValue(tag.attributes, 'id')}`;
    return STATUS_TOKEN_PATTERN.test(tokens)
      && !attributeValue(tag.attributes, 'role').trim()
      && !attributeValue(tag.attributes, 'aria-live').trim();
  }).length;
}

function undersizedTargetEvidence(markup) {
  const evidence = [];
  openingTags(markup).forEach(tag => {
    if (!INTERACTIVE_TAGS.has(tag.name)) return;
    const style = attributeValue(tag.attributes, 'style');
    if (!style) return;
    const dimensions = [];
    for (const property of ['width', 'height']) {
      const match = style.match(new RegExp(`(?:^|;)\\s*${property}\\s*:\\s*([^;]+)`, 'iu'));
      const pixels = pixelValue(match?.[1]);
      if (pixels !== null && pixels > 0 && pixels < 24) dimensions.push(`${property} ${pixels}px`);
    }
    if (dimensions.length) evidence.push(`<${tag.name}>: ${dimensions.join(', ')}`);
  });
  return evidence;
}

function reflowEvidence(block, declarations) {
  const evidence = [];
  declarations.forEach(declaration => {
    const pixels = pixelValue(declaration.value);
    if (['min-width', 'width'].includes(declaration.property) && pixels !== null && pixels > 320) {
      evidence.push(`${declaration.property}: ${declaration.value}`);
    }
    if (declaration.property === 'white-space' && /\bnowrap\b/iu.test(declaration.value)) {
      evidence.push(`white-space: ${declaration.value}`);
    }
    if (declaration.property === 'position' && /\b(?:fixed|sticky)\b/iu.test(declaration.value)) {
      evidence.push(`position: ${declaration.value}`);
    }
    if (declaration.property === 'overflow-x' && /\b(?:auto|scroll)\b/iu.test(declaration.value)) {
      evidence.push(`overflow-x: ${declaration.value}`);
    }
  });
  if (block.name === 'core/columns' && block.attributes?.isStackedOnMobile === false) {
    evidence.push('WordPress Columns: isStackedOnMobile=false');
  }
  if (block.name === 'core/table' && block.attributes?.hasFixedLayout === true) {
    evidence.push('WordPress Table: hasFixedLayout=true');
  }
  const columnWidth = block.name === 'core/column' ? pixelValue(block.attributes?.width) : null;
  if (columnWidth !== null && columnWidth > 320) evidence.push(`WordPress Column width: ${block.attributes.width}`);
  return [...new Set(evidence)];
}

export function analyzeStructureReflowBlock(block, state = {}, i18n = globalThis.wp?.i18n) {
  if (!block || typeof block !== 'object') return Object.freeze([]);
  const __ = i18n?.__ || (value => value);
  const sprintf = i18n?.sprintf || ((format, ...values) => (
    format.replace(/%(?:(\d+)\$)?(?:\.\d+)?[sdf]/gu, (_match, position) => String(values[(position ? Number(position) : 1) - 1] ?? ''))
  ));
  const attributes = block.attributes || {};
  const markup = sourceMarkup(attributes);
  const findings = [];

  const invalidLanguages = [
    ...(Object.hasOwn(attributes, 'lang') ? [String(attributes.lang ?? '')] : []),
    ...[...markup.matchAll(/\blang\s*=\s*(["'])(.*?)\1/giu)].map(match => match[2]),
  ].filter(value => !plausibleLanguageTag(value));
  if (invalidLanguages.length) {
    findings.push(freezeFinding(
      'invalid-language-tag',
      'problem',
      __('An explicit language tag is empty or malformed.', 'a11y-widget'),
      {
        explanation: __('Assistive technologies and browsers need a valid language tag to apply the intended pronunciation and language rules.', 'a11y-widget'),
        instruction: __('Use a valid BCP 47 language tag such as “fr” or “fr-FR”, or remove the invalid override so the page language can be inherited.', 'a11y-widget'),
        actionLabel: __('Locate language declaration', 'a11y-widget'),
        evidence: invalidLanguages.map(value => sprintf(__('Declared language: “%s”.', 'a11y-widget'), value || '(empty)')),
        limitation: __('This check does not infer the language of the text or verify the page-level language emitted by the theme.', 'a11y-widget'),
        standard: 'WCAG 3.1.1 / 3.1.2',
      },
    ));
  }

  const emptyHeading = block.name === 'core/heading' && plainText(attributes.content) === ''
    || /<h[1-6]\b[^>]*>\s*<\/h[1-6]>/iu.test(markup);
  if (emptyHeading) {
    findings.push(freezeFinding(
      'empty-heading',
      'problem',
      __('A heading has no perceptible text.', 'a11y-widget'),
      {
        explanation: __('An empty heading creates a structural stop without describing the section that follows.', 'a11y-widget'),
        instruction: __('Add a concise section heading or remove the empty heading block.', 'a11y-widget'),
        actionLabel: __('Locate empty heading', 'a11y-widget'),
        evidence: [__('Empty heading source detected.', 'a11y-widget')],
        standard: 'WCAG 1.3.1 / 2.4.6',
      },
    ));
  }

  const landmarks = landmarkEvidence(block, markup, state);
  if (landmarks.duplicateMain) {
    findings.push(freezeFinding(
      'duplicate-main-landmark-review',
      'needs-review',
      __('More than one main landmark is declared in the document.', 'a11y-widget'),
      {
        explanation: __('The source inventory cannot determine whether another main landmark is hidden or belongs to a separate rendered context.', 'a11y-widget'),
        instruction: __('Keep one visible main landmark for the page, or verify that additional main landmarks are not exposed at the same time.', 'a11y-widget'),
        actionLabel: __('Locate additional main landmark', 'a11y-widget'),
        evidence: [sprintf(__('Main landmarks encountered so far: %d.', 'a11y-widget'), state.mainCount)],
        limitation: __('Theme landmarks and final visibility are not available in block attributes.', 'a11y-widget'),
        standard: 'WCAG 1.3.1 / 2.4.1',
      },
    ));
  }
  if (landmarks.ambiguousNavigation) {
    findings.push(freezeFinding(
      'unlabelled-navigation-landmarks-review',
      'needs-review',
      __('Multiple navigation landmarks are declared without distinct labels.', 'a11y-widget'),
      {
        explanation: __('Repeated navigation landmarks are easier to distinguish when each exposes a concise purpose.', 'a11y-widget'),
        instruction: __('Give each navigation landmark a distinct accessible label that describes its purpose.', 'a11y-widget'),
        actionLabel: __('Locate navigation landmark', 'a11y-widget'),
        evidence: [sprintf(__('Unlabelled navigation landmarks encountered so far: %d.', 'a11y-widget'), state.unlabelledNavigationCount)],
        limitation: __('Navigation emitted by the theme is outside this block-source inventory.', 'a11y-widget'),
        standard: 'WCAG 1.3.1 / 2.4.1 / 2.4.6',
      },
    ));
  }

  const unnamedControls = unnamedControlCount(markup);
  if (unnamedControls > 0) {
    findings.push(freezeFinding(
      'html-form-label-review',
      'needs-review',
      __('A custom HTML form control has no local naming evidence.', 'a11y-widget'),
      {
        explanation: __('The control may rely on a label elsewhere, but no associated label or accessible-name attribute is present in this block source.', 'a11y-widget'),
        instruction: __('Associate a visible label with each control and verify the final accessible name in the rendered form.', 'a11y-widget'),
        actionLabel: __('Locate form control', 'a11y-widget'),
        evidence: [sprintf(__('%d custom control(s) require label review.', 'a11y-widget'), unnamedControls)],
        limitation: __('Cross-block labels, scripts and the final accessibility tree are not analyzed.', 'a11y-widget'),
        standard: 'WCAG 1.3.1 / 3.3.2 / 4.1.2',
      },
    ));
  }

  const statusCandidates = statusCandidateCount(markup);
  if (statusCandidates > 0) {
    findings.push(freezeFinding(
      'status-message-semantics-review',
      'needs-review',
      __('A class or identifier suggests a status message without local live-region semantics.', 'a11y-widget'),
      {
        explanation: __('A class name does not ensure that assistive technologies receive a dynamic status update.', 'a11y-widget'),
        instruction: __('Verify the runtime behavior and expose an appropriate status role or live region without moving focus unnecessarily.', 'a11y-widget'),
        actionLabel: __('Locate status message', 'a11y-widget'),
        evidence: [sprintf(__('%d status-like element(s) found without role or aria-live.', 'a11y-widget'), statusCandidates)],
        limitation: __('This heuristic cannot observe dynamic updates, focus changes or semantics added by scripts.', 'a11y-widget'),
        standard: 'WCAG 4.1.3',
      },
    ));
  }

  const declarations = cssDeclarations(attributes);
  const overflowEvidence = reflowEvidence(block, declarations);
  if (overflowEvidence.length) {
    findings.push(freezeFinding(
      'reflow-source-review',
      'needs-review',
      __('A source declaration can constrain reflow or create horizontal scrolling.', 'a11y-widget'),
      {
        explanation: __('Fixed sizing, no-wrap text, sticky positioning or a horizontal scroll container may be intentional, but requires testing at a 320 CSS pixel equivalent width.', 'a11y-widget'),
        instruction: __('Test the rendered block at 400% zoom and 320 CSS pixels. Prefer flexible sizing, allow text to wrap, and keep horizontal scrolling inside genuinely two-dimensional content.', 'a11y-widget'),
        actionLabel: __('Locate reflow declaration', 'a11y-widget'),
        evidence: overflowEvidence.map(value => sprintf(__('Declared layout evidence: %s.', 'a11y-widget'), value)),
        limitation: __('Theme CSS, responsive overrides, rendered overflow and two-dimensional-content exceptions are not resolved here.', 'a11y-widget'),
        standard: 'WCAG 1.4.10 / 2.4.11',
      },
    ));
  }

  const smallTargets = undersizedTargetEvidence(markup);
  if (smallTargets.length) {
    findings.push(freezeFinding(
      'target-size-source-review',
      'needs-review',
      __('An interactive target declares a dimension below 24 CSS pixels.', 'a11y-widget'),
      {
        explanation: __('A small declared dimension requires review of the rendered target and the WCAG spacing, equivalent, inline, user-agent and essential exceptions.', 'a11y-widget'),
        instruction: __('Measure the rendered target and adjacent targets. Enlarge it or provide enough spacing or an equivalent control when no exception applies.', 'a11y-widget'),
        actionLabel: __('Locate small target', 'a11y-widget'),
        evidence: smallTargets.map(value => sprintf(__('Declared target evidence: %s.', 'a11y-widget'), value)),
        limitation: __('Rendered bounding boxes, spacing, overlap and exceptions cannot be decided from inline source alone.', 'a11y-widget'),
        standard: 'WCAG 2.5.8',
      },
    ));
  }

  const dragAttribute = openingTags(markup).some(tag => attributeValue(tag.attributes, 'draggable').toLowerCase() === 'true');
  const dragEvidence = attributes.draggable === true
    || dragAttribute
    || DRAG_TOKEN_PATTERN.test(stringAttribute(attributes, 'className'));
  if (dragEvidence) {
    findings.push(freezeFinding(
      'dragging-alternative-review',
      'needs-review',
      __('The block source declares or suggests a dragging interaction.', 'a11y-widget'),
      {
        explanation: __('The source does not show whether the same action is available through a single-pointer control without dragging.', 'a11y-widget'),
        instruction: __('Provide and test a click, tap or keyboard-operable alternative unless dragging is essential or controlled by the user agent.', 'a11y-widget'),
        actionLabel: __('Locate dragging interaction', 'a11y-widget'),
        evidence: [attributes.draggable === true || dragAttribute
          ? __('A draggable source attribute is present.', 'a11y-widget')
          : sprintf(__('Class name suggests dragging: %s.', 'a11y-widget'), stringAttribute(attributes, 'className'))],
        limitation: __('Runtime event handlers and equivalent controls elsewhere on the page are not analyzed.', 'a11y-widget'),
        standard: 'WCAG 2.5.7',
      },
    ));
  }

  return Object.freeze(findings);
}

export default analyzeStructureReflowBlock;
