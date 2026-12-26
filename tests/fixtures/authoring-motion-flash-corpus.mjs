const block = (clientId, name, attributes = {}, innerBlocks = []) => ({
  clientId,
  name,
  attributes,
  innerBlocks,
});

export const motionFlashCorpus = Object.freeze([
  Object.freeze({
    id: 'safe-static-content',
    classification: 'known-negative',
    block: block('static', 'core/image', { url: 'https://example.test/photo.jpg', alt: 'Landscape' }),
    expected: [],
  }),
  Object.freeze({
    id: 'safe-explicitly-disabled-animation',
    classification: 'known-negative',
    block: block('disabled', 'core/html', { content: '<div style="animation: none">Static text</div>' }),
    expected: [],
  }),
  Object.freeze({
    id: 'obsolete-marquee',
    classification: 'known-problem',
    block: block('marquee', 'core/html', { content: '<marquee>Breaking news</marquee>' }),
    expected: [['legacy-moving-element', 'problem']],
  }),
  Object.freeze({
    id: 'rapid-css-cycle-is-not-a-flash-verdict',
    classification: 'indeterminate',
    block: block('rapid-css', 'core/html', { content: '<div style="animation: pulse 200ms infinite">Pulse</div>' }),
    expected: [['css-animation-review', 'needs-review']],
  }),
  Object.freeze({
    id: 'gif-extension-known-false-positive',
    classification: 'known-false-positive',
    block: block('gif', 'core/image', { url: 'https://example.test/still.gif?static=1', alt: 'Static GIF fixture' }),
    expected: [['animated-image-review', 'needs-review']],
  }),
  Object.freeze({
    id: 'autoplay-looping-video',
    classification: 'indeterminate',
    block: block('video', 'core/video', {
      src: 'https://example.test/clip.mp4',
      autoplay: true,
      loop: true,
      controls: false,
    }),
    expected: [
      ['autoplay-media-review', 'needs-review'],
      ['rendered-flash-analysis-unsupported', 'unsupported'],
    ],
  }),
  Object.freeze({
    id: 'cover-parallax',
    classification: 'indeterminate',
    block: block('parallax', 'core/cover', { url: 'https://example.test/cover.jpg', hasParallax: true }),
    expected: [['parallax-review', 'needs-review']],
  }),
  Object.freeze({
    id: 'cross-origin-embed',
    classification: 'unsupported',
    block: block('embed', 'core/embed', { url: 'https://video.example.test/watch/1' }),
    expected: [['rendered-flash-analysis-unsupported', 'unsupported']],
  }),
  Object.freeze({
    id: 'canvas-output',
    classification: 'unsupported',
    block: block('canvas', 'core/html', { content: '<canvas id="chart"></canvas>' }),
    expected: [['rendered-flash-analysis-unsupported', 'unsupported']],
  }),
  Object.freeze({
    id: 'motion-class-heuristic',
    classification: 'indeterminate',
    block: block('slider', 'vendor/hero', { className: 'hero-slider autoplay' }),
    expected: [['motion-class-review', 'needs-review']],
  }),
  Object.freeze({
    id: 'external-css-known-false-negative',
    classification: 'known-false-negative',
    block: block('external-css', 'core/group', { className: 'hero-pulse' }),
    expected: [],
  }),
]);

export default motionFlashCorpus;
