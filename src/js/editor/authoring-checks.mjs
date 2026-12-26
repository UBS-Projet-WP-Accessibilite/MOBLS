import { analyzeMediaGraphicsBlock } from './authoring-media-graphics.mjs';
import {
  analyzeLanguageGlossaryBlock,
  createLanguageGlossaryState,
} from './authoring-language-glossary.mjs';
import { analyzeMotionFlashBlock } from './authoring-motion-flash.mjs';
import { analyzeStructureReflowBlock } from './authoring-structure-reflow.mjs';

const AMBIGUOUS_LINK_TEXTS = new Set([
  'cliquez ici',
  'click here',
  'en savoir plus',
  'ici',
  'lire la suite',
  'lire plus',
  'more',
  'plus',
  'read more',
]);

function plainText(value = '') {
  return String(value)
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;|&#160;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/\s+/g, ' ')
    .trim();
}

function linkTexts(value = '') {
  return [...String(value).matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/gi)]
    .map(match => {
      const ariaLabel = match[1].match(/\baria-label\s*=\s*["']([^"']+)["']/i)?.[1];
      return plainText(ariaLabel || match[2]);
    });
}

function finding(block, rule, type, message, details = {}) {
  return Object.freeze({
    id: `${block.clientId || 'unknown'}:${rule}`,
    type,
    rule,
    clientId: block.clientId || '',
    blockName: block.name || '',
    message,
    explanation: details.explanation || '',
    instruction: details.instruction || '',
    evidence: Object.freeze([...(details.evidence || [])]),
    limitation: details.limitation || '',
    standard: details.standard || '',
    domain: details.domain || 'general',
    action: Object.freeze({
      type: 'select-block',
      label: details.actionLabel || '',
    }),
  });
}

function inspectLinks(block, results, translate) {
  const attributes = block.attributes || {};
  const candidates = [
    ...linkTexts(attributes.content),
    ...linkTexts(attributes.text),
  ];

  if (block.name === 'core/navigation-link' && attributes.url) {
    candidates.push(plainText(attributes.label));
  }

  candidates.forEach((label, index) => {
    const normalized = label.toLocaleLowerCase('fr-FR').replace(/[.!?:;,]+$/u, '').trim();
    if (!normalized || AMBIGUOUS_LINK_TEXTS.has(normalized)) {
      const result = finding(
        block,
        'ambiguous-link',
        'problem',
        label
          ? translate.sprintf(translate.__('The link “%s” lacks context.', 'a11y-widget'), label)
          : translate.__('A link has no perceptible text.', 'a11y-widget'),
        {
          explanation: translate.__('People scanning links may not know where this link leads.', 'a11y-widget'),
          instruction: translate.__('Replace the link text with wording that states its destination or action.', 'a11y-widget'),
          actionLabel: translate.__('Locate link', 'a11y-widget'),
        },
      );
      results.push(Object.freeze({ ...result, id: `${result.id}:${index}` }));
    }
  });
}

function inspectBlock(block, results, headingState, structureState, languageState, translate) {
  const attributes = block.attributes || {};

  if (block.name === 'core/image' && plainText(attributes.alt) === '') {
    results.push(finding(
      block,
      'image-alt-review',
      'needs-review',
      translate.__('Check whether the image is decorative or requires a text alternative.', 'a11y-widget'),
      {
        explanation: translate.__('The editor cannot determine whether this image conveys information.', 'a11y-widget'),
        instruction: translate.__('If the image is informative, add concise alternative text. If it is decorative, keep its alternative text empty.', 'a11y-widget'),
        actionLabel: translate.__('Locate image', 'a11y-widget'),
      },
    ));
  }

  inspectLinks(block, results, translate);

  if (block.name === 'core/heading') {
    const level = Number(attributes.level || 2);
    if (headingState.previous && level > headingState.previous + 1) {
      results.push(finding(
        block,
        'heading-level-jump',
        'problem',
        translate.sprintf(
          translate.__('The heading level jumps from h%1$d to h%2$d.', 'a11y-widget'),
          headingState.previous,
          level,
        ),
        {
          explanation: translate.__('Skipping heading levels can make the document outline harder to follow.', 'a11y-widget'),
          instruction: translate.sprintf(translate.__('Use an h%1$d heading here, or adjust the preceding heading level.', 'a11y-widget'), headingState.previous + 1),
          actionLabel: translate.__('Locate heading', 'a11y-widget'),
        },
      ));
    }
    headingState.previous = level;
  }

  if (block.name === 'core/button' && plainText(attributes.text) === '') {
    results.push(finding(
      block,
      'empty-button',
      'problem',
      translate.__('The button has no perceptible label.', 'a11y-widget'),
      {
        explanation: translate.__('A button without a label cannot communicate the action it performs.', 'a11y-widget'),
        instruction: translate.__('Add a short label that describes the button action.', 'a11y-widget'),
        actionLabel: translate.__('Locate button', 'a11y-widget'),
      },
    ));
  }

  analyzeMediaGraphicsBlock(block, translate).forEach(result => {
    results.push(finding(
      block,
      result.rule,
      result.type,
      result.message,
      {
        explanation: result.explanation,
        instruction: result.instruction,
        evidence: result.evidence,
        limitation: result.limitation,
        standard: result.standard,
        domain: 'media-graphics',
        actionLabel: result.actionLabel,
      },
    ));
  });

  analyzeLanguageGlossaryBlock(block, languageState, translate).forEach(result => {
    results.push(finding(
      block,
      result.rule,
      result.type,
      result.message,
      {
        explanation: result.explanation,
        instruction: result.instruction,
        evidence: result.evidence,
        limitation: result.limitation,
        standard: result.standard,
        domain: 'language-glossary',
        actionLabel: result.actionLabel,
      },
    ));
  });

  analyzeMotionFlashBlock(block, translate).forEach(result => {
    results.push(finding(
      block,
      result.rule,
      result.type,
      result.message,
      {
        explanation: result.explanation,
        instruction: result.instruction,
        evidence: result.evidence,
        limitation: result.limitation,
        standard: result.standard,
        domain: 'motion-flash',
        actionLabel: result.actionLabel,
      },
    ));
  });

  analyzeStructureReflowBlock(block, structureState, translate).forEach(result => {
    results.push(finding(
      block,
      result.rule,
      result.type,
      result.message,
      {
        explanation: result.explanation,
        instruction: result.instruction,
        evidence: result.evidence,
        limitation: result.limitation,
        standard: result.standard,
        domain: 'structure-reflow',
        actionLabel: result.actionLabel,
      },
    ));
  });
}

// WordPress 7.2 keeps Custom HTML markup in innerContent instead of attributes.content.
function withHtmlContent(block) {
  if (block.name !== 'core/html' || block.attributes?.content || !Array.isArray(block.innerContent)) return block;
  const content = block.innerContent.filter(part => typeof part === 'string').join('');
  return content ? { ...block, attributes: { ...block.attributes, content } } : block;
}

export function analyzeAuthoringBlocks(blocks = [], i18n = globalThis.wp?.i18n) {
  const results = [];
  const headingState = { previous: null };
  const structureState = { mainCount: 0, unlabelledNavigationCount: 0 };
  const languageState = createLanguageGlossaryState();
  const translate = {
    __: i18n?.__ || (value => value),
    sprintf: i18n?.sprintf || ((format, ...values) => format.replace(/%(?:(\d+)\$)?[sd]/g, (_match, position) => String(values[(position ? Number(position) : 1) - 1] ?? ''))),
  };

  function visit(items) {
    if (!Array.isArray(items)) return;
    items.forEach(block => {
      if (!block || typeof block !== 'object') return;
      inspectBlock(withHtmlContent(block), results, headingState, structureState, languageState, translate);
      visit(block.innerBlocks);
    });
  }

  visit(blocks);
  return Object.freeze(results);
}

export default analyzeAuthoringBlocks;
