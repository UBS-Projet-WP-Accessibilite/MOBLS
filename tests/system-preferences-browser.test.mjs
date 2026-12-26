import assert from 'node:assert/strict';
import { build } from 'esbuild';
import { chromium } from 'playwright';

const bundle = await build({
  entryPoints: ['tests/fixtures/system-preferences-browser-entry.mjs'],
  bundle: true,
  format: 'iife',
  platform: 'browser',
  target: ['es2020'],
  write: false,
});

const html = `<!doctype html>
<html>
  <head>
    <style>
      html { scroll-behavior: smooth; }
      #animated { animation: pulse 2s infinite; transition: opacity 3s; }
      #a11y-widget-root { animation: panel-pulse 4s infinite; }
      @keyframes pulse { from { opacity: .5; } to { opacity: 1; } }
      @keyframes panel-pulse { from { opacity: .8; } to { opacity: 1; } }
    </style>
    <script>
      globalThis.__a11yFirstFrame = new Promise(resolve => requestAnimationFrame(() => {
        const animated = document.querySelector('#animated');
        const panel = document.querySelector('#a11y-widget-root');
        const style = document.querySelector('#a11y-system-preferences-style');
        resolve({
          animation: getComputedStyle(animated).animationDuration,
          transition: getComputedStyle(animated).transitionDuration,
          panelAnimation: getComputedStyle(panel).animationDuration,
          scroll: getComputedStyle(document.documentElement).scrollBehavior,
          reducedMotion: document.documentElement.getAttribute('data-a11y-system-reduced-motion'),
          forcedColors: document.documentElement.getAttribute('data-a11y-system-forced-colors'),
          contrast: document.documentElement.getAttribute('data-a11y-system-contrast'),
          colorScheme: document.documentElement.getAttribute('data-a11y-system-color-scheme'),
          css: style?.textContent ?? '',
          writes: globalThis.__a11ySystemPreferenceTest?.writes.length ?? -1,
        });
      }));
    </script>
  </head>
  <body>
    <main data-a11y-content-root>
      <div id="animated">Animated page content</div>
    </main>
    <aside id="a11y-widget-root">MOBLS</aside>
    <script src="/system-preferences.js"></script>
  </body>
</html>`;

const browser = await chromium.launch({ headless: true });

async function routeFixture(page) {
  await page.route('https://mobls.test/**', async route => {
    const url = new URL(route.request().url());
    if (url.pathname === '/system-preferences.js') {
      await route.fulfill({
        status: 200,
        contentType: 'text/javascript',
        body: bundle.outputFiles[0].text,
      });
      return;
    }
    await route.fulfill({ status: 200, contentType: 'text/html', body: html });
  });
}

try {
  const page = await browser.newPage({
    reducedMotion: 'reduce',
    forcedColors: 'active',
    contrast: 'more',
    colorScheme: 'dark',
  });
  await routeFixture(page);
  await page.goto('https://mobls.test/');
  const firstFrame = await page.evaluate(() => globalThis.__a11yFirstFrame);
  assert.notEqual(firstFrame.animation, '2s');
  assert.notEqual(firstFrame.transition, '3s');
  assert.equal(firstFrame.panelAnimation, '4s');
  assert.equal(firstFrame.scroll, 'auto');
  assert.equal(firstFrame.reducedMotion, 'reduce');
  assert.equal(firstFrame.forcedColors, 'active');
  assert.equal(firstFrame.contrast, 'more');
  assert.equal(firstFrame.colorScheme, 'dark');
  assert.match(firstFrame.css, /animation-duration:\.01ms/);
  assert.doesNotMatch(firstFrame.css, /filter:/);
  assert.equal(firstFrame.writes, 0);

  await page.emulateMedia({
    reducedMotion: 'no-preference',
    forcedColors: 'none',
    contrast: 'no-preference',
    colorScheme: 'light',
  });
  await page.waitForFunction(() => (
    globalThis.document.documentElement.getAttribute('data-a11y-system-reduced-motion') === 'no-preference'
    && globalThis.getComputedStyle(globalThis.document.querySelector('#animated')).animationDuration === '2s'
  ));
  const hotState = await page.evaluate(() => ({
    animation: globalThis.getComputedStyle(globalThis.document.querySelector('#animated')).animationDuration,
    forcedColors: globalThis.document.documentElement.getAttribute('data-a11y-system-forced-colors'),
    colorScheme: globalThis.document.documentElement.getAttribute('data-a11y-system-color-scheme'),
    writes: globalThis.__a11ySystemPreferenceTest.writes.length,
  }));
  assert.deepEqual(hotState, {
    animation: '2s',
    forcedColors: 'none',
    colorScheme: 'light',
    writes: 0,
  });

  await page.evaluate(() => globalThis.__a11ySystemPreferenceTest.service.cleanup());
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.waitForTimeout(50);
  assert.deepEqual(await page.evaluate(() => ({
    style: Boolean(globalThis.document.querySelector('#a11y-system-preferences-style')),
    attribute: globalThis.document.documentElement.hasAttribute('data-a11y-system-reduced-motion'),
  })), { style: false, attribute: false });
  await page.close();

  const explicitPage = await browser.newPage({ reducedMotion: 'reduce' });
  await explicitPage.addInitScript(() => {
    localStorage.setItem('a11y-widget-epilepsy-settings:v1', JSON.stringify({ reduceMotion: false }));
  });
  await routeFixture(explicitPage);
  await explicitPage.goto('https://mobls.test/');
  const explicitFirstFrame = await explicitPage.evaluate(() => globalThis.__a11yFirstFrame);
  assert.equal(explicitFirstFrame.animation, '2s');
  assert.equal(explicitFirstFrame.transition, '3s');
  assert.equal(explicitFirstFrame.reducedMotion, 'reduce');
  assert.doesNotMatch(explicitFirstFrame.css, /animation-duration:\.01ms/);
  assert.equal(explicitFirstFrame.writes, 0);
  await explicitPage.close();

  console.log('Cold system-preference browser regression passed.');
} finally {
  await browser.close();
}
