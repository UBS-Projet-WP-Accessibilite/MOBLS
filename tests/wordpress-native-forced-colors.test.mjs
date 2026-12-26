import assert from 'node:assert/strict';
import { chromium, firefox } from 'playwright';

const baseUrl = process.env.A11Y_WORDPRESS_URL;
const browserName = process.env.A11Y_BROWSER;
const chromiumChannel = process.env.A11Y_CHROMIUM_CHANNEL;
const browserTypes = { chromium, firefox };

if (!baseUrl) {
  throw new Error('A11Y_WORDPRESS_URL is required; native Forced Colors tests must never pass by skipping.');
}

if (!browserTypes[browserName]) {
  throw new Error('A11Y_BROWSER must be set to firefox or chromium for native Forced Colors tests.');
}

const legacyRuntimePattern = /\/assets\/widget\.js(?:\?|$)/;

async function assertNoLegacyRuntime(page, label) {
  const evidence = await page.evaluate(() => ({
    resources: globalThis.performance.getEntriesByType('resource').map(entry => entry.name),
    scripts: [...globalThis.document.scripts].map(script => script.src).filter(Boolean),
  }));

  assert.equal(
    [...evidence.resources, ...evidence.scripts].some(url => legacyRuntimePattern.test(url)),
    false,
    `${label}: native Forced Colors interactions must not load assets/widget.js.`,
  );
}

async function assertSystemColorRendering(page) {
  const rendering = await page.evaluate(() => {
    const root = globalThis.document.querySelector('#a11y-widget-root');
    const panel = globalThis.document.querySelector('#a11y-panel');
    const close = globalThis.document.querySelector('#a11y-close');
    const referenceButton = globalThis.document.createElement('button');
    const referencePanel = globalThis.document.createElement('div');

    referenceButton.style.cssText = 'color: ButtonText; background-color: ButtonFace; border: 1px solid ButtonText;';
    referencePanel.style.cssText = 'border: 1px solid CanvasText;';
    root.append(referenceButton, referencePanel);

    const closeStyle = globalThis.getComputedStyle(close);
    const panelStyle = globalThis.getComputedStyle(panel);
    const buttonReferenceStyle = globalThis.getComputedStyle(referenceButton);
    const panelReferenceStyle = globalThis.getComputedStyle(referencePanel);
    const result = {
      closeBackground: closeStyle.backgroundColor,
      closeColor: closeStyle.color,
      closeBorder: closeStyle.borderColor,
      expectedBackground: buttonReferenceStyle.backgroundColor,
      expectedColor: buttonReferenceStyle.color,
      expectedButtonBorder: buttonReferenceStyle.borderColor,
      panelBorderStyle: panelStyle.borderStyle,
      panelBorderWidth: Number.parseFloat(panelStyle.borderWidth),
      panelBorder: panelStyle.borderColor,
      expectedPanelBorder: panelReferenceStyle.borderColor,
    };

    referenceButton.remove();
    referencePanel.remove();
    return result;
  });

  assert.equal(rendering.closeBackground, rendering.expectedBackground, 'Controls must use the native ButtonFace color.');
  assert.equal(rendering.closeColor, rendering.expectedColor, 'Controls must use the native ButtonText color.');
  assert.equal(rendering.closeBorder, rendering.expectedButtonBorder, 'Control borders must use native ButtonText.');
  assert.notEqual(rendering.panelBorderStyle, 'none', 'The panel must retain a visible native border.');
  assert(rendering.panelBorderWidth >= 1, 'The panel native border must be at least one CSS pixel wide.');
  assert.equal(rendering.panelBorder, rendering.expectedPanelBorder, 'The panel border must use native CanvasText.');
}

async function assertControls(page) {
  const audit = await page.locator('#a11y-widget-root').evaluate(root => {
    const selector = [
      'a[href]',
      'button:not([disabled])',
      'input:not([disabled]):not([type="hidden"])',
      'select:not([disabled])',
      'textarea:not([disabled])',
      'summary',
      '[role="button"]:not([aria-disabled="true"])',
      '[tabindex]:not([tabindex="-1"])',
    ].join(',');
    const controls = [...root.querySelectorAll(selector)].filter(element => {
      const style = globalThis.getComputedStyle(element);
      const rect = element.getBoundingClientRect();
      return style.display !== 'none'
        && style.visibility !== 'hidden'
        && rect.width > 0
        && rect.height > 0;
    });

    return {
      count: controls.length,
      failures: controls.map(element => {
        const style = globalThis.getComputedStyle(element);
        return {
          name: element.id || element.getAttribute('aria-label') || element.tagName,
          forcedColorAdjust: style.forcedColorAdjust,
          filter: style.filter,
          backdropFilter: style.backdropFilter,
        };
      }).filter(result => (
        result.forcedColorAdjust !== 'auto'
        || result.filter !== 'none'
        || result.backdropFilter !== 'none'
      )),
    };
  });

  assert(audit.count >= 3, 'The open panel must expose multiple visible controls.');
  assert.deepEqual(audit.failures, [], 'Visible controls must preserve native system colors without filters.');
}

async function assertFocusedControl(page, label) {
  const focus = await page.evaluate(() => {
    const active = globalThis.document.activeElement;
    const style = globalThis.getComputedStyle(active);
    return {
      insidePanel: Boolean(active && globalThis.document.querySelector('#a11y-panel')?.contains(active)),
      outlineStyle: style.outlineStyle,
      outlineWidth: Number.parseFloat(style.outlineWidth),
    };
  });

  assert.equal(focus.insidePanel, true, `${label}: keyboard opening must move focus inside the panel.`);
  assert.notEqual(focus.outlineStyle, 'none', `${label}: the focused control must retain a visible system outline.`);
  assert(focus.outlineWidth >= 3, `${label}: the system focus outline must be at least three CSS pixels wide.`);
}

async function enableHighContrastControl(page) {
  const visionToggle = page.locator('[data-role="section-toggle"][data-section-id="vision"]');
  await visionToggle.focus();
  await page.keyboard.press('Enter');

  const brightnessToggle = page.locator('[data-feature="luminosite-reglages"]');
  await brightnessToggle.waitFor({ state: 'visible' });
  if (!await brightnessToggle.isChecked()) {
    await brightnessToggle.focus();
    await page.keyboard.press('Space');
  }
  await page.waitForFunction(() => (
    globalThis.document.querySelector('[data-feature="luminosite-reglages"]')?.checked === true
  ));

  const mode = page.locator('.a11y-brightness__modes');
  await mode.selectOption('high_contrast');
  await page.waitForFunction(() => (
    globalThis.document.getElementById('a11y-vision-module-styles')?.textContent.includes('contrast(215%)')
  ));
}

async function assertNoColorNeutralizingFilters(page) {
  const filtered = await page.evaluate(() => {
    const contentRoot = globalThis.document.querySelector('[data-a11y-content-root]');
    const candidates = [
      ...globalThis.document.querySelectorAll('#a11y-widget-root, #a11y-widget-root *'),
      ...(contentRoot ? [...contentRoot.children].filter(element => (
        !element.matches('#a11y-widget-root, #wpadminbar, [data-a11y-exempt]')
      )) : []),
      globalThis.document.getElementById('a11y-overlay'),
    ].filter(Boolean);

    return candidates.map(element => {
      const style = globalThis.getComputedStyle(element);
      return {
        name: element.id || element.className || element.tagName,
        filter: style.filter,
        backdropFilter: style.backdropFilter,
      };
    }).filter(result => result.filter !== 'none' || result.backdropFilter !== 'none');
  });

  assert.deepEqual(
    filtered,
    [],
    'Native Forced Colors must neutralize widget vision filters and backdrop filters that would alter system colors.',
  );
}

const launchOptions = { headless: false };
if (browserName === 'chromium' && chromiumChannel) launchOptions.channel = chromiumChannel;
const browser = await browserTypes[browserName].launch(launchOptions);

try {
  const context = await browser.newContext({ viewport: null });
  try {
    const page = await context.newPage();
    page.setDefaultNavigationTimeout(90000);
    await page.goto(baseUrl, { waitUntil: 'domcontentloaded' });
    await page.locator('#a11y-widget-root').waitFor({ state: 'attached' });

    const forcedColorsActive = await page.evaluate(() => (
      globalThis.matchMedia('(forced-colors: active)').matches
    ));
    assert.equal(
      forcedColorsActive,
      true,
      'Native Windows Forced Colors is not active. Enable it in Windows before running this headed test; emulation is forbidden.',
    );

    const launcher = page.locator('#a11y-launcher');
    const panel = page.locator('#a11y-panel');
    await launcher.waitFor({ state: 'visible' });
    await launcher.focus();
    assert.equal(await launcher.evaluate(element => element === globalThis.document.activeElement), true, 'Launcher must accept keyboard focus.');
    await page.keyboard.press('Enter');
    await panel.waitFor({ state: 'visible' });
    await page.waitForFunction(() => (
      globalThis.document.querySelector('#a11y-widget-root')?.getAttribute('aria-busy') === 'false'
    ));

    assert.equal(await launcher.getAttribute('aria-expanded'), 'true', 'Keyboard activation must expose the panel state.');
    assert.equal(await panel.getAttribute('aria-hidden'), 'false', 'The opened panel must be exposed to assistive technology.');
    await assertFocusedControl(page, 'First opening');
    await assertSystemColorRendering(page);
    await assertControls(page);

    await enableHighContrastControl(page);
    await assertNoColorNeutralizingFilters(page);
    await assertNoLegacyRuntime(page, 'First opening');

    await page.keyboard.press('Escape');
    await panel.waitFor({ state: 'hidden' });
    assert.equal(await launcher.getAttribute('aria-expanded'), 'false', 'Escape must collapse the panel state.');
    assert.equal(await launcher.evaluate(element => element === globalThis.document.activeElement), true, 'Closing must restore focus to the launcher.');

    await page.keyboard.press('Enter');
    await panel.waitFor({ state: 'visible' });
    await assertFocusedControl(page, 'Reopening');
    await assertNoColorNeutralizingFilters(page);

    const close = page.locator('#a11y-close');
    await close.focus();
    await page.keyboard.press('Enter');
    await panel.waitFor({ state: 'hidden' });
    assert.equal(await launcher.evaluate(element => element === globalThis.document.activeElement), true, 'Close control must restore focus to the launcher.');
    await assertNoLegacyRuntime(page, 'Complete open-close cycle');
  } finally {
    await context.close();
  }
} finally {
  await browser.close();
}

console.log(`Real WordPress native Windows Forced Colors checks passed in ${browserName}.`);
