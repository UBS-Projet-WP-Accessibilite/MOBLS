import assert from 'node:assert/strict';
import { build } from 'esbuild';
import { chromium } from 'playwright';

const bundle = await build({
  entryPoints: ['src/js/groups/movement-engine.mjs'],
  bundle: true,
  format: 'iife',
  globalName: 'A11yMovementTest',
  platform: 'browser',
  target: ['es2020'],
  write: false,
});

const browser = await chromium.launch({ headless: true });

try {
  const page = await browser.newPage();
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.setContent(`<!doctype html>
    <html>
      <head>
        <style>
          html { scroll-behavior: smooth; }
          #animated {
            animation: pulse 2s infinite;
            transition: opacity 3s;
          }
          #a11y-widget-root {
            animation: panel-pulse 4s infinite;
          }
          @keyframes pulse { from { opacity: .5; } to { opacity: 1; } }
          @keyframes panel-pulse { from { opacity: .8; } to { opacity: 1; } }
        </style>
      </head>
      <body>
        <main data-a11y-content-root>
          <div id="animated">Animated page content</div>
        </main>
        <aside id="a11y-widget-root">MOBLS</aside>
      </body>
    </html>`);
  await page.addScriptTag({ content: bundle.outputFiles[0].text });

  const evidence = await page.evaluate(() => {
    const { document } = globalThis;
    const cleanups = [];
    const handlers = new Map();
    const storage = new Map();
    const contentRoot = document.querySelector('[data-a11y-content-root]');
    const service = globalThis.A11yMovementTest.initialize({
      window: globalThis,
      document,
      storage: {
        getItem: key => storage.get(key) ?? null,
        setItem: (key, value) => storage.set(key, value),
        removeItem: key => storage.delete(key),
      },
      toolkit: {
        queryAll: selector => [...contentRoot.querySelectorAll(selector)],
        root: () => contentRoot,
        isExempt: element => Boolean(element?.closest?.('[data-a11y-exempt], #a11y-widget-root')),
      },
      refs: { root: document.querySelector('#a11y-widget-root') },
      set() {},
      registerFeatureFactory() {},
      registerFeature: (name, handler) => handlers.set(name, handler),
      onCleanup: callback => cleanups.push(callback),
    });

    const animated = document.querySelector('#animated');
    const panel = document.querySelector('#a11y-widget-root');
    const before = {
      animation: globalThis.getComputedStyle(animated).animationDuration,
      transition: globalThis.getComputedStyle(animated).transitionDuration,
      scroll: globalThis.getComputedStyle(document.documentElement).scrollBehavior,
      panelAnimation: globalThis.getComputedStyle(panel).animationDuration,
      systemReducedMotion: globalThis.matchMedia('(prefers-reduced-motion: reduce)').matches,
    };

    handlers.get('epilepsie-protection')(true);
    service.setEpilepsy({ reduceMotion: true }, false);
    const style = document.querySelector('#a11y-epilepsy-motion-style');
    const active = {
      animation: globalThis.getComputedStyle(animated).animationDuration,
      transition: globalThis.getComputedStyle(animated).transitionDuration,
      scroll: globalThis.getComputedStyle(document.documentElement).scrollBehavior,
      panelAnimation: globalThis.getComputedStyle(panel).animationDuration,
      css: style?.textContent ?? '',
    };

    service.setEpilepsy({ reduceMotion: false }, false);
    const restored = {
      animation: globalThis.getComputedStyle(animated).animationDuration,
      transition: globalThis.getComputedStyle(animated).transitionDuration,
      scroll: globalThis.getComputedStyle(document.documentElement).scrollBehavior,
      motionStylePresent: Boolean(document.querySelector('#a11y-epilepsy-motion-style')),
    };
    cleanups.forEach(cleanup => cleanup());

    return { before, active, restored };
  });

  assert.equal(evidence.before.systemReducedMotion, false);
  assert.equal(evidence.before.animation, '2s');
  assert.equal(evidence.before.transition, '3s');
  assert.equal(evidence.before.scroll, 'smooth');
  assert.notEqual(evidence.active.animation, '2s');
  assert.notEqual(evidence.active.transition, '3s');
  assert.equal(evidence.active.scroll, 'auto');
  assert.equal(evidence.active.panelAnimation, evidence.before.panelAnimation);
  assert.equal(evidence.active.css.includes('@media'), false);
  assert.match(evidence.active.css, /data-a11y-content-root/);
  assert.match(evidence.active.css, /data-a11y-exempt/);
  assert.equal(evidence.restored.animation, '2s');
  assert.equal(evidence.restored.transition, '3s');
  assert.equal(evidence.restored.scroll, 'smooth');
  assert.equal(evidence.restored.motionStylePresent, false);

  console.log('Manual reduced-motion browser regression passed.');
} finally {
  await browser.close();
}
