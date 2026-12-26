const block = (clientId, name, attributes = {}, innerBlocks = []) => Object.freeze({
  clientId,
  name,
  attributes: Object.freeze(attributes),
  innerBlocks: Object.freeze(innerBlocks),
});

export const structureReflowCorpus = Object.freeze([
  Object.freeze({
    id: 'static-structure',
    description: 'ordinary headings and flexible content stay outside M6 findings',
    blocks: Object.freeze([
      block('heading', 'core/heading', { level: 2, content: 'Services' }),
      block('paragraph', 'core/paragraph', { content: 'Flexible content.' }),
    ]),
    expected: Object.freeze([]),
  }),
  Object.freeze({
    id: 'malformed-language',
    description: 'an explicit malformed language tag is a source problem',
    blocks: Object.freeze([
      block('language', 'core/html', { content: '<p lang="fr France">Bonjour</p>' }),
    ]),
    expected: Object.freeze([['invalid-language-tag', 'problem']]),
  }),
  Object.freeze({
    id: 'valid-language',
    description: 'a valid regional language tag is not reported',
    blocks: Object.freeze([
      block('language', 'core/html', { content: '<p lang="fr-FR">Bonjour</p>' }),
    ]),
    expected: Object.freeze([]),
  }),
  Object.freeze({
    id: 'empty-heading',
    description: 'an empty heading is a deterministic structural problem',
    blocks: Object.freeze([
      block('empty-heading', 'core/heading', { level: 3, content: '<span> </span>' }),
    ]),
    expected: Object.freeze([['empty-heading', 'problem']]),
  }),
  Object.freeze({
    id: 'duplicate-main',
    description: 'the second main landmark requires final visibility review',
    blocks: Object.freeze([
      block('main-a', 'core/group', { tagName: 'main', ariaLabel: 'Primary content' }),
      block('main-b', 'core/group', { tagName: 'main', ariaLabel: 'Secondary content' }),
    ]),
    expected: Object.freeze([['duplicate-main-landmark-review', 'needs-review']]),
  }),
  Object.freeze({
    id: 'unlabelled-navigation',
    description: 'repeated unlabelled navigation landmarks require review',
    blocks: Object.freeze([
      block('nav-a', 'core/navigation', {}),
      block('nav-b', 'core/navigation', {}),
    ]),
    expected: Object.freeze([['unlabelled-navigation-landmarks-review', 'needs-review']]),
  }),
  Object.freeze({
    id: 'distinct-navigation',
    description: 'distinct local navigation labels avoid the bounded heuristic',
    blocks: Object.freeze([
      block('nav-a', 'core/navigation', { ariaLabel: 'Primary navigation' }),
      block('nav-b', 'core/navigation', { ariaLabel: 'Footer navigation' }),
    ]),
    expected: Object.freeze([]),
  }),
  Object.freeze({
    id: 'custom-form-label',
    description: 'an unnamed custom form control requires accessibility-tree review',
    blocks: Object.freeze([
      block('form', 'core/html', { content: '<input id="email" type="email">' }),
    ]),
    expected: Object.freeze([['html-form-label-review', 'needs-review']]),
  }),
  Object.freeze({
    id: 'local-form-label',
    description: 'a same-block associated label is recognized',
    blocks: Object.freeze([
      block('form', 'core/html', { content: '<label for="email">Email</label><input id="email" type="email">' }),
    ]),
    expected: Object.freeze([]),
  }),
  Object.freeze({
    id: 'empty-aria-label',
    description: 'an empty aria-label is not accepted as local naming evidence',
    blocks: Object.freeze([
      block('form', 'core/html', { content: '<input type="text" aria-label="">' }),
    ]),
    expected: Object.freeze([['html-form-label-review', 'needs-review']]),
  }),
  Object.freeze({
    id: 'status-heuristic',
    description: 'status-like class without local semantics stays review-only',
    blocks: Object.freeze([
      block('status', 'core/html', { content: '<div class="checkout-status">Saved</div>' }),
    ]),
    expected: Object.freeze([['status-message-semantics-review', 'needs-review']]),
    knownFalsePositive: true,
  }),
  Object.freeze({
    id: 'status-role',
    description: 'an explicit status role avoids the bounded status heuristic',
    blocks: Object.freeze([
      block('status', 'core/html', { content: '<div class="checkout-status" role="status">Saved</div>' }),
    ]),
    expected: Object.freeze([]),
  }),
  Object.freeze({
    id: 'fixed-reflow',
    description: 'fixed width and no-wrap declarations require 320 CSS pixel testing',
    blocks: Object.freeze([
      block('fixed', 'core/html', { content: '<div style="width: 640px; white-space: nowrap">A long line</div>' }),
    ]),
    expected: Object.freeze([['reflow-source-review', 'needs-review']]),
  }),
  Object.freeze({
    id: 'responsive-width',
    description: 'a percentage width alone is not reported',
    blocks: Object.freeze([
      block('flexible', 'core/html', { content: '<div style="width: 100%">Content</div>' }),
    ]),
    expected: Object.freeze([]),
  }),
  Object.freeze({
    id: 'columns-no-stack',
    description: 'columns explicitly prevented from stacking require reflow review',
    blocks: Object.freeze([
      block('columns', 'core/columns', { isStackedOnMobile: false }),
    ]),
    expected: Object.freeze([['reflow-source-review', 'needs-review']]),
  }),
  Object.freeze({
    id: 'fixed-table',
    description: 'fixed table layout is reviewed without denying the two-dimensional exception',
    blocks: Object.freeze([
      block('table', 'core/table', { hasFixedLayout: true }),
    ]),
    expected: Object.freeze([['reflow-source-review', 'needs-review']]),
  }),
  Object.freeze({
    id: 'small-target',
    description: 'an explicit target dimension below 24 CSS pixels requires exception review',
    blocks: Object.freeze([
      block('target', 'core/html', { content: '<button style="width: 20px; height: 20px">Menu</button>' }),
    ]),
    expected: Object.freeze([['target-size-source-review', 'needs-review']]),
  }),
  Object.freeze({
    id: 'minimum-target',
    description: 'an explicit 24 by 24 CSS pixel target is not reported',
    blocks: Object.freeze([
      block('target', 'core/html', { content: '<button style="width: 24px; height: 24px">Menu</button>' }),
    ]),
    expected: Object.freeze([]),
  }),
  Object.freeze({
    id: 'dragging-source',
    description: 'a draggable source requires an alternative-interaction review',
    blocks: Object.freeze([
      block('drag', 'core/html', { content: '<div draggable="true">Reorder</div>' }),
    ]),
    expected: Object.freeze([['dragging-alternative-review', 'needs-review']]),
  }),
  Object.freeze({
    id: 'dragging-disabled',
    description: 'draggable false is not treated as a declared dragging interaction',
    blocks: Object.freeze([
      block('drag', 'core/html', { content: '<div draggable="false">Static</div>' }),
    ]),
    expected: Object.freeze([]),
  }),
  Object.freeze({
    id: 'external-layout-false-negative',
    description: 'arbitrary external CSS remains a known source-only false negative',
    blocks: Object.freeze([
      block('external', 'core/group', { className: 'vendor-panel-wide' }),
    ]),
    expected: Object.freeze([]),
    knownFalseNegative: true,
  }),
]);

export default structureReflowCorpus;
