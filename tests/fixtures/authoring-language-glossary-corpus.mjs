export const languageGlossaryCorpus = Object.freeze([
  {
    id: 'expanded-first-use',
    block: {
      clientId: 'expanded-first-use',
      name: 'core/paragraph',
      attributes: { content: 'Web Content Accessibility Guidelines (WCAG) are referenced here.' },
    },
    expectedRules: [],
  },
  {
    id: 'abbr-title',
    block: {
      clientId: 'abbr-title',
      name: 'core/paragraph',
      attributes: { content: '<abbr title="Application Programming Interface">API</abbr>' },
    },
    expectedRules: [],
  },
  {
    id: 'glossary-link',
    block: {
      clientId: 'glossary-link',
      name: 'core/paragraph',
      attributes: { content: '<a href="#glossary-cpu">CPU</a>' },
    },
    expectedRules: [],
  },
  {
    id: 'missing-abbr-expansion',
    block: {
      clientId: 'missing-abbr-expansion',
      name: 'core/paragraph',
      attributes: { content: 'Use the <abbr>GPU</abbr> mode.' },
    },
    expectedRules: ['abbreviation-without-expansion'],
  },
  {
    id: 'uppercase-review',
    block: {
      clientId: 'uppercase-review',
      name: 'core/paragraph',
      attributes: { content: 'The SDK is optional.' },
    },
    expectedRules: ['uppercase-term-review'],
  },
  {
    id: 'known-brand-false-positive',
    block: {
      clientId: 'known-brand-false-positive',
      name: 'core/paragraph',
      attributes: { content: 'MOBLS opens a preference panel.' },
    },
    expectedRules: ['uppercase-term-review'],
    knownLimit: 'brand-false-positive',
  },
  {
    id: 'known-lowercase-jargon-false-negative',
    block: {
      clientId: 'known-lowercase-jargon-false-negative',
      name: 'core/paragraph',
      attributes: { content: 'Enable frobnication before publishing.' },
    },
    expectedRules: [],
    knownLimit: 'lowercase-jargon-false-negative',
  },
]);

export default languageGlossaryCorpus;
