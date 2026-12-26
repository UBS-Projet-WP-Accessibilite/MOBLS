import assert from 'node:assert/strict';
import { mkdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';
import { chromium } from 'playwright';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const artifactDir = process.env.A11Y_READING_LAYOUT_ARTIFACTS
  ? path.resolve(process.env.A11Y_READING_LAYOUT_ARTIFACTS)
  : path.resolve(root, '..', '_artifacts', 'a11y-widget-reading-layout-tests');
await mkdir(artifactDir, { recursive: true });
const [widgetCss, readingCss] = await Promise.all([
  readFile(path.join(root, 'assets', 'widget.css'), 'utf8'),
  readFile(path.join(root, 'assets', 'css', 'modules-reading.css'), 'utf8'),
]);

const bundle = await build({
  entryPoints: ['tests/fixtures/reading-layout-browser-entry.mjs'],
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
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <style>${widgetCss}
      ${readingCss}
      * { box-sizing: border-box; }
      html, body { margin: 0; max-width: 100%; }
      body { font-family: system-ui, sans-serif; }
      main { width: 100%; padding: 8px; }
      p { margin: 0 0 8px; }
      pre { max-width: 100%; overflow: auto; }
      table { max-width: 100%; border-collapse: collapse; }
      th, td { border: 1px solid #777; padding: 4px; }
      #a11y-widget-root {
        display: block;
        position: static;
        width: min(100%, 440px);
        margin: 24px auto 0;
        padding: 8px;
      }
    </style>
  </head>
  <body>
    <main data-a11y-content-root>
      <h1>Reading layout fixture</h1>
      <p id="copy">Bonjour bateau, contenu stable pour la lecture.</p>
      <p id="rtl-copy" dir="rtl">مرحبا بكم في اختبار القراءة</p>
      <form><label>Value <input id="form-value" value="stable value"></label></form>
      <table id="data-table"><tbody><tr><th>Label</th><td>Stable value</td></tr></tbody></table>
      <pre><code id="code-sample">const boat = "stable";</code></pre>
      <div id="editable-sample" contenteditable="true">Editable boat</div>
    </main>
    <aside id="a11y-widget-root" class="a11y-root"></aside>
    <script src="/reading-layout.js"></script>
  </body>
</html>`;

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage();
await page.route('https://mobls.test/**', async route => {
  const url = new URL(route.request().url());
  if (url.pathname === '/reading-layout.js') {
    await route.fulfill({ status: 200, contentType: 'text/javascript', body: bundle.outputFiles[0].text });
    return;
  }
  await route.fulfill({ status: 200, contentType: 'text/html', body: html });
});

try {
  await page.goto('https://mobls.test/');
  await page.waitForFunction(() => globalThis.document.querySelectorAll('.a11y-dyslexie-highlight-wrapper').length > 0);
  await page.evaluate(() => {
    const { document } = globalThis;
    const dynamic = document.createElement('p');
    dynamic.id = 'dynamic-copy';
    dynamic.textContent = 'Bateau dynamique';
    document.querySelector('[data-a11y-content-root]').appendChild(dynamic);
  });
  await page.waitForFunction(() => globalThis.document.querySelector('#dynamic-copy .a11y-dyslexie-highlight-wrapper'));

  const viewports = [
    { name: 'reading-320', width: 320, height: 720 },
    { name: 'reading-390', width: 390, height: 844 },
    { name: 'reading-768', width: 768, height: 1024 },
    { name: 'reading-1440', width: 1440, height: 900 },
  ];
  for (const viewport of viewports) {
    await page.setViewportSize({ width: viewport.width, height: viewport.height });
    await page.screenshot({ path: path.join(artifactDir, `${viewport.name}.png`), fullPage: true });
    const state = await page.evaluate(() => {
      const { document } = globalThis;
      const copyStyle = globalThis.getComputedStyle(document.querySelector('#copy'));
      const rtlStyle = globalThis.getComputedStyle(document.querySelector('#rtl-copy'));
      const input = document.querySelector('#form-value');
      const test = globalThis.__a11yReadingLayoutTest;
      return {
        overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
        lineHeight: copyStyle.lineHeight,
        letterSpacing: copyStyle.letterSpacing,
        wordSpacing: copyStyle.wordSpacing,
        paragraphSpacing: copyStyle.marginBlockEnd,
        rtlDirection: rtlStyle.direction,
        formValue: input.value,
        selection: [input.selectionStart, input.selectionEnd],
        tableShape: [document.querySelectorAll('#data-table tr').length, document.querySelectorAll('#data-table th, #data-table td').length],
        codeStable: document.querySelector('#code-sample').innerHTML === test.snapshots.code,
        editableStable: document.querySelector('#editable-sample').innerHTML === test.snapshots.editable,
        unsafeWrappers: document.querySelectorAll('code .a11y-dyslexie-highlight-wrapper, [contenteditable] .a11y-dyslexie-highlight-wrapper').length,
        cardOverflow: document.querySelector('.a11y-card--dyslexie').scrollWidth > document.querySelector('.a11y-card--dyslexie').clientWidth + 1,
        numericValues: Array.from(document.querySelectorAll('.a11y-reading-number')).map(control => control.value),
        spacingPressed: document.querySelector('[data-preset="spacing"]').getAttribute('aria-pressed'),
      };
    });
    assert.equal(state.overflow, false, `${viewport.name}: no horizontal overflow`);
    assert.equal(state.lineHeight, '24px');
    assert.equal(state.letterSpacing, '1.92px');
    assert.equal(state.wordSpacing, '2.56px');
    assert.equal(state.paragraphSpacing, '32px');
    assert.equal(state.rtlDirection, 'rtl');
    assert.equal(state.formValue, 'stable value');
    assert.deepEqual(state.selection, [2, 6]);
    assert.deepEqual(state.tableShape, [1, 2]);
    assert.equal(state.codeStable, true);
    assert.equal(state.editableStable, true);
    assert.equal(state.unsafeWrappers, 0);
    assert.equal(state.cardOverflow, false);
    assert.deepEqual(state.numericValues, ['16', '150', '0.12', '0.16', '2', '72']);
    assert.equal(state.spacingPressed, 'true');
  }

  const restored = await page.evaluate(() => {
    const { document } = globalThis;
    const test = globalThis.__a11yReadingLayoutTest;
    test.handlers.get('cognitif-dyslexie')(false);
    return {
      source: document.querySelector('#copy').textContent,
      dynamic: document.querySelector('#dynamic-copy').textContent,
      wrappers: document.querySelectorAll('.a11y-dyslexie-highlight-wrapper').length,
      style: document.querySelector('#a11y-reading-module-style')?.textContent ?? '',
      tableStable: document.querySelector('#data-table').innerHTML === test.snapshots.table,
      codeStable: document.querySelector('#code-sample').innerHTML === test.snapshots.code,
      editableStable: document.querySelector('#editable-sample').innerHTML === test.snapshots.editable,
    };
  });
  assert.deepEqual(restored, {
    source: 'Bonjour bateau, contenu stable pour la lecture.',
    dynamic: 'Bateau dynamique',
    wrappers: 0,
    style: '',
    tableStable: true,
    codeStable: true,
    editableStable: true,
  });
  console.log(`Reading layout browser regression passed. Captures: ${artifactDir}`);
} finally {
  await browser.close();
}
