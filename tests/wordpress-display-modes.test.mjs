import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const baseUrl = process.env.A11Y_WORDPRESS_URL;

if (!baseUrl) {
  throw new Error('A11Y_WORDPRESS_URL is required; display-mode tests must never pass by skipping.');
}

const scenarios = [
  { name: 'reflow-320', viewport: { width: 320, height: 800 }, zoomPercent: 100, referenceWidth: 320 },
  { name: 'zoom-200-equivalent', viewport: { width: 640, height: 900 }, zoomPercent: 200, referenceWidth: 1280 },
  { name: 'zoom-400-equivalent', viewport: { width: 320, height: 800 }, zoomPercent: 400, referenceWidth: 1280 },
];

const focusableSelector = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  'summary',
  '[role="button"]:not([aria-disabled="true"])',
  '[tabindex]:not([tabindex="-1"])',
].join(',');

function assertInsideViewport(box, viewport, label) {
  assert(box, `${label} must have a rendered box.`);
  assert(box.x >= -1, `${label} must not overflow the left viewport edge.`);
  assert(box.y >= -1, `${label} must not overflow the top viewport edge.`);
  assert(box.x + box.width <= viewport.width + 1, `${label} must not overflow the right viewport edge.`);
  assert(box.y + box.height <= viewport.height + 1, `${label} must not overflow the bottom viewport edge.`);
}

async function assertNoLegacyRuntime(page, label) {
  const resources = await page.evaluate(() => (
    globalThis.performance.getEntriesByType('resource').map(entry => entry.name)
  ));

  assert(
    !resources.some(url => /\/assets\/widget\.js(?:\?|$)/.test(url)),
    `${label}: supported display interactions must not download assets/widget.js.`,
  );
}

async function assertTargets(page, label) {
  const failures = await page.locator('#a11y-widget-root').evaluate((root, selector) => {
    const isVisible = element => {
      const style = globalThis.getComputedStyle(element);
      const rect = element.getBoundingClientRect();
      return style.display !== 'none'
        && style.visibility !== 'hidden'
        && rect.width > 0
        && rect.height > 0;
    };

    return [...root.querySelectorAll(selector)]
      .filter(element => !element.closest('[data-a11y-exempt]') && isVisible(element))
      .map(element => {
        const rect = element.getBoundingClientRect();
        return {
          name: element.id || element.getAttribute('aria-label') || element.className || element.tagName,
          width: rect.width,
          height: rect.height,
        };
      })
      .filter(target => target.width < 23.5 || target.height < 23.5);
  }, focusableSelector);

  assert.deepEqual(failures, [], `${label}: every visible widget control must provide a 24 by 24 CSS pixel target.`);
}

async function assertHiddenIsNotRendered(page, label) {
  const rendered = await page.locator('#a11y-widget-root').evaluate(root => (
    [...root.querySelectorAll('[hidden]')]
      .filter(element => globalThis.getComputedStyle(element).display !== 'none')
      .map(element => element.id || element.className || element.tagName)
  ));

  assert.deepEqual(rendered, [], `${label}: elements with the hidden attribute must not be displayed.`);
}

async function assertFocusNotObscured(page, label) {
  const controls = page.locator(`#a11y-widget-root ${focusableSelector}`);
  const count = await controls.count();
  const failures = [];

  for (let index = 0; index < count; index += 1) {
    const control = controls.nth(index);
    if (!await control.isVisible() || !await control.isEnabled()) {
      continue;
    }

    await page.keyboard.press('Tab');
    await control.focus();
    await page.evaluate(() => new Promise(resolve => (
      globalThis.requestAnimationFrame(() => globalThis.requestAnimationFrame(resolve))
    )));
    const result = await control.evaluate(element => {
      const rect = element.getBoundingClientRect();
      const viewportWidth = globalThis.visualViewport?.width || globalThis.innerWidth;
      const viewportHeight = globalThis.visualViewport?.height || globalThis.innerHeight;
      const centerX = Math.min(viewportWidth - 1, Math.max(0, rect.left + rect.width / 2));
      const centerY = Math.min(viewportHeight - 1, Math.max(0, rect.top + rect.height / 2));
      const stack = globalThis.document.elementsFromPoint(centerX, centerY);
      const styles = [element, element.nextElementSibling, element.previousElementSibling]
        .filter(Boolean)
        .map(candidate => globalThis.getComputedStyle(candidate));

      return {
        name: element.id || element.getAttribute('aria-label') || element.className || element.tagName,
        active: globalThis.document.activeElement === element,
        inside: rect.left >= -1
          && rect.top >= -1
          && rect.right <= viewportWidth + 1
          && rect.bottom <= viewportHeight + 1,
        unobscured: stack.some(candidate => candidate === element || element.contains(candidate)),
        indicated: styles.some(style => (
          (style.outlineStyle !== 'none' && parseFloat(style.outlineWidth) > 0)
          || style.boxShadow !== 'none'
        )),
      };
    });

    if (!result.active || !result.inside || !result.unobscured || !result.indicated) {
      failures.push(result);
    }
  }

  assert.deepEqual(failures, [], `${label}: focused controls must remain visible, indicated and unobscured.`);
}

async function preparePage(context) {
  const page = await context.newPage();
  await page.goto(baseUrl, { waitUntil: 'domcontentloaded' });
  await page.locator('#a11y-widget-root').waitFor({ state: 'attached' });
  await page.locator('#a11y-launcher').waitFor({ state: 'visible' });
  return page;
}

const browser = await chromium.launch({ headless: true });

try {
  for (const scenario of scenarios) {
    const context = await browser.newContext({
      viewport: scenario.viewport,
      deviceScaleFactor: 1,
    });

    try {
      const page = await preparePage(context);
      const label = scenario.name;
      assert.equal(
        scenario.viewport.width * scenario.zoomPercent / 100,
        scenario.referenceWidth,
        `${label}: the viewport must represent the configured reference width at the declared zoom.`,
      );
      assert.equal(
        await page.evaluate(() => (
          globalThis.document.documentElement.scrollWidth
          <= globalThis.document.documentElement.clientWidth + 1
        )),
        true,
        `${label}: the WordPress page must not gain horizontal overflow.`,
      );

      const launcher = page.locator('#a11y-launcher');
      assertInsideViewport(await launcher.boundingBox(), scenario.viewport, `${label} launcher`);
      await launcher.click();

      const panel = page.locator('#a11y-panel');
      await panel.waitFor({ state: 'visible' });
      await page.waitForFunction(() => (
        globalThis.document.querySelector('#a11y-widget-root')?.getAttribute('aria-busy') === 'false'
      ));
      assertInsideViewport(await panel.boundingBox(), scenario.viewport, `${label} panel`);

      await assertTargets(page, label);
      await assertFocusNotObscured(page, label);
      await assertNoLegacyRuntime(page, label);

      await page.locator('#a11y-close').click();
      await panel.waitFor({ state: 'hidden' });
      assert.equal(await launcher.isVisible(), true, `${label}: launcher must remain usable after closing the panel.`);
      await launcher.click();
      await panel.waitFor({ state: 'visible' });
      assertInsideViewport(await panel.boundingBox(), scenario.viewport, `${label} reopened panel`);
    } finally {
      await context.close();
    }
  }

  const forcedColorsContext = await browser.newContext({ viewport: { width: 320, height: 800 } });
  try {
    const page = await preparePage(forcedColorsContext);
    let forcedColorsSupported = false;

    try {
      await page.emulateMedia({ forcedColors: 'active' });
      forcedColorsSupported = await page.evaluate(() => globalThis.matchMedia('(forced-colors: active)').matches);
    } catch (error) {
      console.warn(`Chromium forced-colors emulation is unavailable: ${error.message}`);
    }

    assert.equal(forcedColorsSupported, true, 'Chromium must support forced-colors emulation for this gate.');
    if (forcedColorsSupported) {
      await page.locator('#a11y-launcher').click();
      await page.locator('#a11y-panel').waitFor({ state: 'visible' });
      await page.locator('[data-role="section-toggle"][data-section-id="vision"]').click();

      const brightnessToggle = page.locator('[data-feature="luminosite-reglages"]');
      await brightnessToggle.waitFor({ state: 'visible' });
      await assertHiddenIsNotRendered(page, 'vision section');
      if (!await brightnessToggle.isChecked()) {
        await page.locator('label.a11y-switch:has(input[data-feature="luminosite-reglages"])').click();
		await page.waitForFunction(() => globalThis.document.querySelector('[data-feature="luminosite-reglages"]')?.checked === true);
      }
      await page.locator('.a11y-brightness__modes').selectOption('high_contrast');

      await page.waitForFunction(() => (
        globalThis.document.getElementById('a11y-vision-module-styles')?.textContent.includes('contrast(215%)')
      ));
      const filtered = await page.evaluate(() => {
        const candidates = [
          ...globalThis.document.querySelectorAll('body > :not(#a11y-widget-root):not([data-a11y-exempt])'),
          ...globalThis.document.querySelectorAll('#a11y-widget-root, #a11y-widget-root *'),
          globalThis.document.getElementById('a11y-overlay'),
        ].filter(Boolean);

        return candidates
          .map(element => ({
            name: element.id || element.className || element.tagName,
            filter: globalThis.getComputedStyle(element).filter,
            backdropFilter: globalThis.getComputedStyle(element).backdropFilter,
          }))
          .filter(item => item.filter !== 'none' || item.backdropFilter !== 'none');
      });

      assert.deepEqual(filtered, [], 'forced-colors: active must neutralize widget vision filters and backdrop filters.');
      assertInsideViewport(await page.locator('#a11y-panel').boundingBox(), { width: 320, height: 800 }, 'forced-colors panel');
      await assertFocusNotObscured(page, 'forced-colors');
      await assertNoLegacyRuntime(page, 'forced-colors');
    }
  } finally {
    await forcedColorsContext.close();
  }
} finally {
  await browser.close();
}

console.log('Real WordPress display-mode checks passed in Chromium.');
