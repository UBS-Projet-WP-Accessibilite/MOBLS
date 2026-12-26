const block = (clientId, name, attributes = {}, innerBlocks = []) => Object.freeze({
  clientId,
  name,
  attributes: Object.freeze(attributes),
  innerBlocks: Object.freeze(innerBlocks),
});

export const mediaGraphicsCorpus = Object.freeze([
  Object.freeze({
    id: 'captioned-native-video',
    description: 'declared captions remain review evidence rather than proof of equivalence',
    blocks: Object.freeze([
      block('video', 'core/video', { tracks: [{ kind: 'captions', src: '/captions.vtt' }] }),
    ]),
    expected: Object.freeze([['media-alternatives-review', 'needs-review']]),
  }),
  Object.freeze({
    id: 'native-audio',
    description: 'native audio keeps a bounded transcript review',
    blocks: Object.freeze([
      block('audio', 'core/audio', { caption: 'Interview' }),
    ]),
    expected: Object.freeze([['media-alternatives-review', 'needs-review']]),
  }),
  Object.freeze({
    id: 'disabled-video-controls',
    description: 'explicitly disabled native controls require custom-player review',
    blocks: Object.freeze([
      block('video', 'core/video', { controls: false }),
    ]),
    expected: Object.freeze([
      ['media-alternatives-review', 'needs-review'],
      ['custom-media-controls-review', 'needs-review'],
    ]),
  }),
  Object.freeze({
    id: 'background-audio',
    description: 'autoplay audio without controls gets a specific background-audio review',
    blocks: Object.freeze([
      block('audio', 'core/html', { content: '<audio autoplay src="/music.mp3"></audio>' }),
    ]),
    expected: Object.freeze([
      ['media-alternatives-review', 'needs-review'],
      ['background-audio-controls-review', 'needs-review'],
    ]),
  }),
  Object.freeze({
    id: 'canvas-without-alternative',
    description: 'canvas without local fallback or naming evidence requires review',
    blocks: Object.freeze([
      block('canvas', 'core/html', { content: '<canvas id="sales-chart"></canvas>' }),
    ]),
    expected: Object.freeze([['canvas-alternative-review', 'needs-review']]),
  }),
  Object.freeze({
    id: 'canvas-fallback',
    description: 'local canvas fallback text avoids the bounded missing-alternative rule',
    blocks: Object.freeze([
      block('canvas', 'core/html', { content: '<canvas id="sales-chart">Quarterly sales: Q1 10, Q2 14.</canvas>' }),
    ]),
    expected: Object.freeze([]),
  }),
  Object.freeze({
    id: 'unnamed-svg',
    description: 'inline SVG without local purpose evidence requires review',
    blocks: Object.freeze([
      block('svg', 'core/html', { content: '<svg viewBox="0 0 10 10"><path d="M0 0h10v10z"/></svg>' }),
    ]),
    expected: Object.freeze([['svg-name-review', 'needs-review']]),
  }),
  Object.freeze({
    id: 'decorative-svg',
    description: 'explicitly hidden SVG avoids the naming heuristic',
    blocks: Object.freeze([
      block('svg', 'core/html', { content: '<svg aria-hidden="true"><path d="M0 0h10v10z"/></svg>' }),
    ]),
    expected: Object.freeze([]),
  }),
  Object.freeze({
    id: 'chart-image',
    description: 'a chart-like image with short alt still requires equivalence review',
    blocks: Object.freeze([
      block('chart', 'core/image', { alt: 'Quarterly sales chart', className: 'sales-chart' }),
    ]),
    expected: Object.freeze([['chart-equivalence-review', 'needs-review']]),
  }),
  Object.freeze({
    id: 'chart-table-declared',
    description: 'a chart block with an explicit table alternative avoids the local equivalence heuristic',
    blocks: Object.freeze([
      block('chart', 'vendor/chart', { tableData: [['Quarter', 'Sales'], ['Q1', 10]] }),
    ]),
    expected: Object.freeze([]),
  }),
  Object.freeze({
    id: 'color-only-series',
    description: 'series colors without labels or non-color cues require review',
    blocks: Object.freeze([
      block('chart', 'vendor/chart', {
        tableData: [['Series', 'Value']],
        series: [{ color: '#f00' }, { color: '#00f' }],
      }),
    ]),
    expected: Object.freeze([['chart-color-encoding-review', 'needs-review']]),
  }),
  Object.freeze({
    id: 'series-with-cues',
    description: 'labels and patterns demonstrate declared non-color cues',
    blocks: Object.freeze([
      block('chart', 'vendor/chart', {
        tableData: [['Series', 'Value']],
        series: [
          { color: '#f00', label: 'North', pattern: 'diagonal' },
          { color: '#00f', label: 'South', pattern: 'dots' },
        ],
      }),
    ]),
    expected: Object.freeze([]),
  }),
  Object.freeze({
    id: 'hover-only-tooltip',
    description: 'hover-oriented chart interaction without local focus cue requires review',
    blocks: Object.freeze([
      block('chart', 'vendor/chart', { tableData: true, className: 'sales-chart tooltip-hover' }),
    ]),
    expected: Object.freeze([['hover-only-chart-interaction-review', 'needs-review']]),
  }),
  Object.freeze({
    id: 'hover-and-focus',
    description: 'same-element focus evidence avoids the bounded hover-only heuristic',
    blocks: Object.freeze([
      block('chart', 'core/html', {
        content: '<button class="chart-tooltip" onmouseover="show()" onfocus="show()" tabindex="0">Point</button><table><tr><td>10</td></tr></table>',
      }),
    ]),
    expected: Object.freeze([]),
  }),
  Object.freeze({
    id: 'decorative-chart-class',
    description: 'a chart-like class remains a known source-only false positive',
    blocks: Object.freeze([
      block('chart', 'core/group', { className: 'chart-decoration' }),
    ]),
    expected: Object.freeze([['chart-equivalence-review', 'needs-review']]),
    knownFalsePositive: true,
  }),
  Object.freeze({
    id: 'script-generated-chart',
    description: 'an arbitrary external script remains a known source-only false negative',
    blocks: Object.freeze([
      block('external', 'core/group', { className: 'vendor-viz-root' }),
    ]),
    expected: Object.freeze([]),
    knownFalseNegative: true,
  }),
]);

export default mediaGraphicsCorpus;
