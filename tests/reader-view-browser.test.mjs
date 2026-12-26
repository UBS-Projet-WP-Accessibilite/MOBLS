/* global document, requestAnimationFrame, getComputedStyle */
import assert from 'node:assert/strict';
import { build } from 'esbuild';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const readingCss = await readFile(path.join(root, 'assets', 'css', 'modules-reading.css'), 'utf8');
const bundle = await build({
  entryPoints: ['tests/fixtures/reader-view-browser-entry.mjs'],
  bundle: true,
  format: 'iife',
  platform: 'browser',
  target: ['es2020'],
  write: false,
});

const html = `<!doctype html>
<html lang="fr">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width,initial-scale=1">
    <style>
      ${readingCss}
      * { box-sizing: border-box; }
      html, body { margin: 0; max-width: 100%; }
      body { font: 16px/1.5 system-ui, sans-serif; }
      [data-a11y-content-root] { padding: 12px; }
      .spacer { height: 480px; }
      img, video { display: block; width: min(100%, 420px); height: 180px; background: #ccd; }
      table { border-collapse: collapse; }
      th, td { border: 1px solid; padding: 6px; }
      #a11y-widget-root { padding: 12px; }
      .a11y-card { display: flex; justify-content: space-between; gap: 12px; max-width: 440px; }
    </style>
  </head>
  <body>
    <div data-a11y-content-root>
      <header><nav id="fixture-navigation"><a href="#anchor">Navigation preserved</a></nav></header>
      <main>
        <div class="spacer"></div>
        <h1 id="anchor">Reader view fixture</h1>
        <figure id="photo-figure">
          <img id="photo" src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///ywAAAAAAQABAAACAUwAOw==" alt="Workshop participants">
          <figcaption>Workshop photo</figcaption>
        </figure>
        <a id="linked-graphic" href="#linked">
          <svg viewBox="0 0 10 10" aria-label="Linked diagram"><circle cx="5" cy="5" r="4"></circle></svg>
        </a>
        <video id="captioned-video" aria-label="Captioned interview" controls>
          <track kind="captions" src="/captions.vtt" srclang="en">
        </video>
        <canvas id="interactive-canvas" tabindex="0" aria-label="Interactive diagram"></canvas>
        <form id="fixture-form"><label>Account <input id="fixture-field" value="preserved value"></label><button>Submit</button></form>
        <p id="fixture-status" role="status">Saved</p>
        <table id="fixture-table"><tbody><tr><th>Plan</th><td>Stable</td></tr></tbody></table>
        <div data-a11y-exempt><img id="exempt-photo" alt="Exempt visual"></div>
        <div id="dynamic-media"></div>
      </main>
      <aside><a href="#support">Support link preserved</a></aside>
      <footer><button id="footer-action">Footer action preserved</button></footer>
    </div>
    <aside id="a11y-widget-root"></aside>
    <script src="/reader-view.js"></script>
  </body>
</html>`;

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage();
await page.route('https://mobls.test/**', async (route) => {
  const url = new URL(route.request().url());
  if (url.pathname === '/reader-view.js') {
    await route.fulfill({ status: 200, contentType: 'text/javascript', body: bundle.outputFiles[0].text });
    return;
  }
  await route.fulfill({ status: 200, contentType: 'text/html', body: html });
});

try {
  await page.goto('https://mobls.test/');
  await page.locator('#anchor').scrollIntoViewIfNeeded();
  const anchorTop = await page.locator('#anchor').evaluate(node => node.getBoundingClientRect().top);
  await page.evaluate(() => {
    globalThis.__a11yReaderViewTest.set('lecture-masquer-images', true);
    globalThis.__a11yReaderViewTest.set('cognitif-reduire-distractions', true);
  });
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));

  const active = await page.evaluate(() => ({
    anchorTop: document.querySelector('#anchor').getBoundingClientRect().top,
    hidden: Array.from(document.querySelectorAll('.a11y-reader-media-hidden')).map(node => node.id),
    placeholders: document.querySelectorAll('.a11y-reader-media-placeholder').length,
    linkedSvgHidden: document.querySelector('#linked-graphic svg').classList.contains('a11y-reader-media-hidden'),
    canvasHidden: document.querySelector('#interactive-canvas').classList.contains('a11y-reader-media-hidden'),
    exemptHidden: document.querySelector('#exempt-photo').classList.contains('a11y-reader-media-hidden'),
    field: document.querySelector('#fixture-field').value,
    selection: [document.querySelector('#fixture-field').selectionStart, document.querySelector('#fixture-field').selectionEnd],
    formDisplay: getComputedStyle(document.querySelector('#fixture-form')).display,
    statusDisplay: getComputedStyle(document.querySelector('#fixture-status')).display,
    tableDisplay: getComputedStyle(document.querySelector('#fixture-table')).display,
    navOpacity: getComputedStyle(document.querySelector('#fixture-navigation')).opacity,
    footerOpacity: getComputedStyle(document.querySelector('#footer-action')).opacity,
  }));
  assert(Math.abs(active.anchorTop - anchorTop) <= 2, 'Reader view must preserve the visible reading anchor.');
  assert.deepEqual(active.hidden.sort(), ['captioned-video', 'photo']);
  assert.equal(active.placeholders, 2);
  assert.equal(active.linkedSvgHidden, false);
  assert.equal(active.canvasHidden, false);
  assert.equal(active.exemptHidden, false);
  assert.equal(active.field, 'preserved value');
  assert.deepEqual(active.selection, [2, 7]);
  assert.notEqual(active.formDisplay, 'none');
  assert.notEqual(active.statusDisplay, 'none');
  assert.notEqual(active.tableDisplay, 'none');
  assert.equal(active.navOpacity, '1');
  assert.equal(active.footerOpacity, '1');

  await page.getByRole('button', { name: 'Show hidden visual: Workshop participants' }).click();
  assert.equal(await page.locator('#photo').evaluate(node => node.classList.contains('a11y-reader-media-hidden')), false);
  await page.locator('#photo').evaluate(node => node.classList.add('author-concurrent-class'));

  await page.evaluate(() => {
    const image = document.createElement('img');
    image.id = 'dynamic-photo';
    image.alt = 'Dynamic diagram';
    document.querySelector('#dynamic-media').appendChild(image);
  });
  await page.waitForFunction(() => document.querySelector('#dynamic-photo')?.classList.contains('a11y-reader-media-hidden'));
  await page.locator('#dynamic-photo').evaluate(node => node.setAttribute('tabindex', '0'));
  await page.waitForFunction(() => !document.querySelector('#dynamic-photo')?.classList.contains('a11y-reader-media-hidden'));
  assert.equal(
    await page.locator('#dynamic-photo + .a11y-reader-media-placeholder').count(),
    0,
    'A visual that becomes interactive must immediately leave the hidden-media model.',
  );

  for (const width of [320, 390, 768, 1440]) {
    await page.setViewportSize({ width, height: 800 });
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1);
    assert.equal(overflow, false, `Reader view must not overflow at ${width}px.`);
  }

  await page.evaluate(() => {
    const test = globalThis.__a11yReaderViewTest;
    test.set('lecture-masquer-images', false);
    test.set('cognitif-reduire-distractions', false);
  });
  const restored = await page.evaluate(() => ({
    hidden: document.querySelectorAll('.a11y-reader-media-hidden').length,
    placeholders: document.querySelectorAll('.a11y-reader-media-placeholder').length,
    authorClass: document.querySelector('#photo').classList.contains('author-concurrent-class'),
    field: document.querySelector('#fixture-field').value,
    tableCells: document.querySelectorAll('#fixture-table th, #fixture-table td').length,
  }));
  assert.deepEqual(restored, {
    hidden: 0,
    placeholders: 0,
    authorClass: true,
    field: 'preserved value',
    tableCells: 2,
  });

  await page.evaluate(() => globalThis.__a11yReaderViewTest.set('lecture-texte-seul', true));
  await page.waitForFunction(() => document.querySelector('#photo')?.classList.contains('a11y-reader-media-hidden'));
  assert.notEqual(await page.locator('#fixture-form').evaluate(node => getComputedStyle(node).display), 'none');
  await page.evaluate(() => globalThis.__a11yReaderViewTest.cleanup());
  assert.equal(await page.locator('.a11y-reader-media-placeholder').count(), 0);
  console.log('Reader view browser regression passed.');
} finally {
  await browser.close();
}
