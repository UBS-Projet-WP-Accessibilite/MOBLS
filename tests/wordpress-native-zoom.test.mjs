import assert from 'node:assert/strict';
import { mkdtemp, mkdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { chromium } from 'playwright';

const baseUrl = process.env.A11Y_WORDPRESS_URL;

if (!baseUrl) {
  throw new Error('A11Y_WORDPRESS_URL is required; native browser zoom tests must never pass by skipping.');
}

const temporaryRoot = await mkdtemp(path.join(tmpdir(), 'a11y-native-zoom-'));
const extensionDirectory = path.join(temporaryRoot, 'extension');
const profileDirectory = path.join(temporaryRoot, 'profile');

await mkdir(extensionDirectory);
await writeFile(
  path.join(extensionDirectory, 'manifest.json'),
  JSON.stringify({
    manifest_version: 3,
    name: 'A11Y native zoom test control',
    version: '1.0.0',
    permissions: ['tabs'],
    background: { service_worker: 'background.js' },
  }),
);
await writeFile(path.join(extensionDirectory, 'background.js'), 'globalThis.a11yNativeZoomReady = true;\n');

let context;

function approximately(actual, expected, tolerance, label) {
  assert(
    Math.abs(actual - expected) <= tolerance,
    `${label}: expected ${expected} +/- ${tolerance}, received ${actual}.`,
  );
}

async function readMetrics(page) {
  return page.evaluate(() => ({
    devicePixelRatio: globalThis.devicePixelRatio,
    innerWidth: globalThis.innerWidth,
    outerWidth: globalThis.outerWidth,
    visualViewportScale: globalThis.visualViewport?.scale,
    visualViewportWidth: globalThis.visualViewport?.width,
  }));
}

async function setNativeZoom(worker, page, zoomFactor, baselineDevicePixelRatio) {
  const targetUrl = page.url();
  const reportedZoom = await worker.evaluate(async ({ url, zoom }) => {
    const tabs = await globalThis.chrome.tabs.query({});
    const tab = tabs.find(candidate => candidate.url === url);

    if (!tab?.id) {
      throw new Error(`Unable to find the WordPress tab for ${url}.`);
    }

    await globalThis.chrome.tabs.setZoom(tab.id, zoom);
    return globalThis.chrome.tabs.getZoom(tab.id);
  }, { url: targetUrl, zoom: zoomFactor });

  approximately(reportedZoom, zoomFactor, 0.001, `Chromium native zoom API at ${zoomFactor * 100}%`);
  await page.waitForFunction(expected => (
    Math.abs(globalThis.devicePixelRatio / expected - 1) < 0.02
  ), baselineDevicePixelRatio * zoomFactor, { timeout: 5000 });
}

try {
  context = await chromium.launchPersistentContext(profileDirectory, {
    headless: false,
    viewport: null,
    args: [
      '--window-size=1280,900',
      `--disable-extensions-except=${extensionDirectory}`,
      `--load-extension=${extensionDirectory}`,
    ],
  });

  const worker = context.serviceWorkers()[0]
    ?? await context.waitForEvent('serviceworker', { timeout: 10000 });
  const page = context.pages()[0] ?? await context.newPage();
  page.setDefaultNavigationTimeout(90000);
  await page.goto(baseUrl, { waitUntil: 'domcontentloaded' });
  await page.locator('#a11y-widget-root').waitFor({ state: 'attached' });
  await page.locator('#a11y-launcher').waitFor({ state: 'visible' });

  const baseline = await readMetrics(page);
  assert.equal(baseline.visualViewportScale, 1, 'Baseline must not use pinch/page-scale zoom.');

  for (const zoomFactor of [2, 4]) {
    await setNativeZoom(worker, page, zoomFactor, baseline.devicePixelRatio);
    const metrics = await readMetrics(page);
    const label = `${zoomFactor * 100}% native zoom`;

    assert.equal(metrics.outerWidth, baseline.outerWidth, `${label}: the browser window width must remain fixed.`);
    approximately(metrics.innerWidth, baseline.innerWidth / zoomFactor, 1, `${label}: CSS viewport width`);
    approximately(
      metrics.visualViewportWidth,
      baseline.visualViewportWidth / zoomFactor,
      1,
      `${label}: visual viewport width`,
    );
    approximately(
      metrics.devicePixelRatio,
      baseline.devicePixelRatio * zoomFactor,
      0.02,
      `${label}: device pixel ratio`,
    );
    assert.equal(
      metrics.visualViewportScale,
      1,
      `${label}: visualViewport.scale must remain 1, proving this is not pinch/page-scale emulation.`,
    );

    const launcher = page.locator('#a11y-launcher');
    assert.equal(await launcher.isVisible(), true, `${label}: launcher must remain visible.`);
    await launcher.click();
    const panel = page.locator('#a11y-panel');
    await panel.waitFor({ state: 'visible' });
    const panelBox = await panel.boundingBox();
    const openMetrics = await readMetrics(page);
    assert(panelBox, `${label}: panel must have a rendered box.`);
    assert(panelBox.x >= -1, `${label}: panel must not overflow the left edge.`);
    assert(
      panelBox.x + panelBox.width <= openMetrics.visualViewportWidth + 1,
      `${label}: panel must reflow inside the native-zoom viewport `
        + `(x=${panelBox.x}, width=${panelBox.width}, viewport=${openMetrics.visualViewportWidth}).`,
    );
    await page.locator('#a11y-close').click();
    await panel.waitFor({ state: 'hidden' });
  }

  await setNativeZoom(worker, page, 1, baseline.devicePixelRatio);
} finally {
  await context?.close();
  await rm(temporaryRoot, { force: true, recursive: true });
}

console.log('Real WordPress native Chromium zoom checks passed at 200% and 400%.');
