const TEXT_ATTRIBUTE_KEYS = Object.freeze([
  'caption',
  'citation',
  'content',
  'label',
  'text',
  'value',
]);

const UPPERCASE_TERM_PATTERN = /(?<![\p{L}\p{N}])([\p{Lu}](?:[\p{Lu}\p{N}.-]{0,8}[\p{Lu}\p{N}]))(?![\p{L}\p{N}])/gu;
const EXPANSION_PATTERN = /([^.!?()\n]{3,100})\s*\(\s*([\p{Lu}](?:[\p{Lu}\p{N}.-]{0,8}[\p{Lu}\p{N}]))\s*\)/gu;

function decodeText(value = '') {
  return String(value)
    .replace(/<script\b[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style\b[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;|&#160;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#(?:0*39|x0*27);/gi, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

function sourceText(block = {}) {
  const attributes = block.attributes || {};
  return TEXT_ATTRIBUTE_KEYS
    .map(key => {
      const value = attributes[key];
      if (typeof value === 'string') return value;
      if (!value || typeof value.toString !== 'function') return '';
      const serialized = String(value);
      return serialized === '[object Object]' ? '' : serialized;
    })
    .filter(Boolean)
    .join('\n');
}

function attribute(markup = '', name = '') {
  const match = String(markup).match(new RegExp(`\\b${name}\\s*=\\s*(["'])([\\s\\S]*?)\\1`, 'i'));
  return match?.[2]?.trim() || '';
}

function explicitDeclarations(markup = '') {
  const declared = new Set();
  const unexpanded = [];

  for (const match of String(markup).matchAll(/<abbr\b([^>]*)>([\s\S]*?)<\/abbr>/gi)) {
    const term = decodeText(match[2]);
    const title = attribute(match[1], 'title');
    if (term && title) declared.add(term.toUpperCase());
    else if (term) unexpanded.push(term);
  }

  for (const match of String(markup).matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/gi)) {
    const href = attribute(match[1], 'href');
    if (!/(?:glossar|definition|dictionary|dictionnaire)/i.test(href)) continue;
    const term = decodeText(match[2]);
    if (term) declared.add(term.toUpperCase());
  }

  return { declared, unexpanded };
}

function result(rule, type, message, details = {}) {
  return Object.freeze({
    rule,
    type,
    message,
    explanation: details.explanation || '',
    instruction: details.instruction || '',
    evidence: Object.freeze([...(details.evidence || [])]),
    limitation: details.limitation || '',
    standard: details.standard || '',
    actionLabel: details.actionLabel || '',
  });
}

export function createLanguageGlossaryState() {
  return {
    declared: new Set(),
    reported: new Set(),
  };
}

export function analyzeLanguageGlossaryBlock(block = {}, state = createLanguageGlossaryState(), translate = {}) {
  const __ = translate.__ || (value => value);
  const sprintf = translate.sprintf || ((format, ...values) => format.replace(/%(?:(\d+)\$)?[sd]/g, (_match, position) => String(values[(position ? Number(position) : 1) - 1] ?? '')));
  const markup = sourceText(block);
  if (!markup) return Object.freeze([]);

  const findings = [];
  const declarations = explicitDeclarations(markup);
  declarations.declared.forEach(term => state.declared.add(term));

  declarations.unexpanded.forEach(term => {
    const normalized = term.toUpperCase();
    state.reported.add(normalized);
    findings.push(result(
      'abbreviation-without-expansion',
      'needs-review',
      sprintf(__('The abbreviation “%s” has no declared expansion.', 'a11y-widget'), term),
      {
        explanation: __('An abbr element identifies a shortened form, but this source does not provide its expansion.', 'a11y-widget'),
        instruction: __('Provide the author-reviewed expansion in nearby text or link the abbreviation to a glossary definition.', 'a11y-widget'),
        evidence: [sprintf(__('Source abbreviation: %s', 'a11y-widget'), term)],
        limitation: __('A title attribute alone may not be exposed to keyboard, touch, or assistive-technology users; review the rendered mechanism.', 'a11y-widget'),
        standard: __('WCAG 2.2 3.1.4 (AAA); G97, G102; H28 advisory.', 'a11y-widget'),
        actionLabel: __('Locate abbreviation', 'a11y-widget'),
      },
    ));
  });

  const text = decodeText(markup);
  for (const match of text.matchAll(EXPANSION_PATTERN)) {
    state.declared.add(match[2].toUpperCase());
  }

  for (const match of text.matchAll(UPPERCASE_TERM_PATTERN)) {
    const term = match[1];
    const normalized = term.toUpperCase();
    if (state.declared.has(normalized) || state.reported.has(normalized)) continue;
    state.reported.add(normalized);
    findings.push(result(
      'uppercase-term-review',
      'needs-review',
      sprintf(__('Check whether “%s” needs an expansion or definition.', 'a11y-widget'), term),
      {
        explanation: __('The source uses an uppercase term that can be an abbreviation, brand, code, or ordinary domain language.', 'a11y-widget'),
        instruction: __('If readers may not know this term, expand it at first use or link it to an author-reviewed definition.', 'a11y-widget'),
        evidence: [sprintf(__('First source occurrence: %s', 'a11y-widget'), term)],
        limitation: __('Static source analysis cannot determine the intended audience, meaning, pronunciation, or whether the term is already common.', 'a11y-widget'),
        standard: __('WCAG 2.2 3.1.3 and 3.1.4 (AAA); G97, G101, G102 and G62.', 'a11y-widget'),
        actionLabel: __('Locate term', 'a11y-widget'),
      },
    ));
  }

  return Object.freeze(findings);
}

export default analyzeLanguageGlossaryBlock;
