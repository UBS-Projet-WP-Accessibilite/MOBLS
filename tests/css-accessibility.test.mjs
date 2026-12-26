import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const widgetCss = await readFile(new URL('../assets/widget.css', import.meta.url), 'utf8');
const visionMotionCss = await readFile(
  new URL('../assets/css/modules-vision-motion.css', import.meta.url),
  'utf8',
);

test('forced colors neutralize visual filters while preserving explicit exemptions', () => {
  const forcedColors = widgetCss.slice(widgetCss.indexOf('@media (forced-colors: active)'));

  assert.match(forcedColors, /filter:\s*none\s*!important/);
  assert.match(forcedColors, /backdrop-filter:\s*none\s*!important/);
  assert.match(forcedColors, /:not\(\[data-a11y-exempt\]\)/);
  assert.match(forcedColors, /outline:\s*3px solid Highlight\s*!important/);
});

test('speech tracking has a visible custom highlight and a forced-colors equivalent', () => {
  assert.match(widgetCss, /::highlight\(a11y-widget-tts-current\)\s*\{[\s\S]*?background-color:\s*#ffe28a;[\s\S]*?text-decoration:\s*underline 2px #6b4f00;/);
  assert.match(widgetCss, /@media \(forced-colors: active\)[\s\S]*?::highlight\(a11y-widget-tts-current\)[\s\S]*?color:\s*HighlightText;[\s\S]*?background-color:\s*Highlight;/);
});

test('reduced motion is comprehensive and does not override exempt subtrees', () => {
  const broadReducedMotionRule = /@media \(prefers-reduced-motion: reduce\)[\s\S]*?#a11y-widget-root :not\(\[data-a11y-exempt\]\):not\(\[data-a11y-exempt\] \*\)[\s\S]*?animation:\s*none\s*!important;[\s\S]*?transition:\s*none\s*!important;/;

  assert.match(widgetCss, broadReducedMotionRule);
});

test('compact controls keep 24px targets and narrow layouts can wrap', () => {
  assert.match(widgetCss, /WCAG 2\.5\.8[\s\S]*?min-inline-size:\s*24px;[\s\S]*?min-block-size:\s*24px;/);
  assert.match(widgetCss, /@media \(max-width: 360px\)[\s\S]*?\.a11y-footer__[\s\S]*?flex-wrap:\s*wrap;/);
});

test('the narrow mobile sheet follows fixed insets without including the page scrollbar', () => {
  const narrowSheet = widgetCss.match(
    /@media \(max-width: 390px\)\s*\{\s*\.a11y-panel\s*\{([^}]*)\}/,
  )?.[1] ?? '';

  assert.match(narrowSheet, /inset:\s*0;/);
  assert.match(narrowSheet, /width:\s*auto;/);
  assert.match(narrowSheet, /max-width:\s*none;/);
  assert.doesNotMatch(narrowSheet, /100vw/);
});

test('favorite control stays compact at the top right without obscuring card copy', () => {
  assert.match(widgetCss, /\.a11y-card \.a11y-feature-meta--favorite\s*\{[\s\S]*?grid-template-columns:\s*minmax\(0, 1fr\) 34px;[\s\S]*?min-width:\s*0;/);
  assert.match(widgetCss, /\.a11y-feature-meta--favorite > \.label,[\s\S]*?\.a11y-feature-meta--favorite > \.hint\s*\{[\s\S]*?grid-column:\s*1;/);
  assert.match(widgetCss, /\.a11y-favorite-toggle\s*\{[\s\S]*?grid-column:\s*2;[\s\S]*?justify-self:\s*end;[\s\S]*?width:\s*34px;[\s\S]*?max-width:\s*34px;/);
  assert.doesNotMatch(widgetCss, /\.a11y-favorite-toggle\s*\{[^}]*width:\s*100%/);
  assert.match(widgetCss, /@media \(forced-colors: active\)[\s\S]*?\.a11y-favorite-toggle[\s\S]*?outline-color:\s*Highlight;/);
});

test('a nested data-a11y-exempt subtree is not affected by an ancestor filter', () => {
  assert.match(
    visionMotionCss,
    /\[data-a11y-content-root\] > :has\(\[data-a11y-exempt\]\)[\s\S]*?filter:\s*none\s*!important;[\s\S]*?transition:\s*none\s*!important;/,
  );
});

test('colorblind controls remain targetable, focused and readable at 320px and in forced colors', () => {
  assert.match(visionMotionCss, /\.a11y-colorblind-item__header \.a11y-switch[\s\S]*?min-inline-size:\s*44px;[\s\S]*?min-block-size:\s*44px;/);
  assert.match(visionMotionCss, /\.a11y-colorblind-item__header \.a11y-switch \.track[\s\S]*?inset-block:\s*8px;/);
  assert.match(visionMotionCss, /\.a11y-colorblind-item__header \.a11y-switch \.thumb[\s\S]*?top:\s*11px;/);
  assert.match(visionMotionCss, /\.a11y-colorblind-field input\[type="range"\][\s\S]*?min-height:\s*44px;/);
  assert.match(visionMotionCss, /\.a11y-colorblind-field input\[type="range"\]:focus-visible[\s\S]*?outline:\s*3px solid/);
  assert.match(visionMotionCss, /@media \(max-width: 360px\)[\s\S]*?\.a11y-colorblind-item__header[\s\S]*?flex-wrap:\s*wrap;/);
  assert.match(visionMotionCss, /@media \(forced-colors: active\)[\s\S]*?\.a11y-colorblind-item[\s\S]*?border-color:\s*CanvasText;[\s\S]*?outline-color:\s*Highlight;/);
});

test('system profile is a compact native subzone across interaction and display modes', () => {
  assert.match(widgetCss, /\.a11y-profile-system\s*\{[\s\S]*?border-block-start:\s*1px solid var\(--a11y-border\);/);
  assert.doesNotMatch(widgetCss, /\.a11y-profile-system\s*\{[^}]*border-radius:/);
  assert.match(widgetCss, /\.a11y-profile-system__preview,[\s\S]*?\.a11y-profile-system__apply\s*\{[\s\S]*?min-block-size:\s*var\(--a11y-touch-target\);/);
  assert.match(widgetCss, /\.a11y-profile-system__preview:focus-visible,[\s\S]*?outline:\s*3px solid var\(--a11y-focus-outline\);/);
  assert.match(widgetCss, /\.a11y-profile-system__preview:disabled,[\s\S]*?cursor:\s*not-allowed;/);
  assert.match(widgetCss, /\.a11y-profile-system__preview\[aria-busy="true"\],[\s\S]*?cursor:\s*wait;/);
  assert.match(widgetCss, /@media \(max-width: 390px\)[\s\S]*?\.a11y-profile-system__preview,[\s\S]*?inline-size:\s*100%;/);
  assert.match(widgetCss, /@media \(max-height: 540px\)[\s\S]*?\.a11y-profile-system[\s\S]*?gap:\s*8px;/);
  assert.match(widgetCss, /@media \(prefers-reduced-motion: reduce\)[\s\S]*?\.a11y-profile-system__preview,[\s\S]*?transition:\s*none;/);
  assert.match(widgetCss, /@media \(forced-colors: active\)[\s\S]*?\.a11y-profile-system[\s\S]*?background:\s*Highlight;[\s\S]*?outline-color:\s*Highlight;/);
});
