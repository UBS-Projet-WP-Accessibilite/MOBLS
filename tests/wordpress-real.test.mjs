import assert from 'node:assert/strict';
import axeCore from 'axe-core';
import { chromium, firefox, webkit } from 'playwright';

const baseUrl = process.env.A11Y_WORDPRESS_URL;
const browserName = process.env.A11Y_BROWSER || 'chromium';
const expectedTheme = process.env.A11Y_THEME || '';
const configuredPublicLocale = process.env.A11Y_PUBLIC_LOCALE || 'auto';
const configuredSiteLocale = process.env.A11Y_SITE_LOCALE || 'en_US';
const expectedPublicLanguage = configuredPublicLocale === 'fr_FR'
  || (configuredPublicLocale === 'auto' && configuredSiteLocale === 'fr_FR') ? 'fr' : 'en';
const browserTypes = { chromium, firefox, webkit };

async function assertNominalModuleRuntime(page, label) {
  const resources = await page.evaluate(() => performance.getEntriesByType('resource').map(entry => entry.name));
  assert(
    resources.some(url => /\/assets\/widget-core\.js(?:\?|$)/.test(url)),
    `${label}: the nominal runtime must load widget-core.js.`,
  );
  assert(
    !resources.some(url => /\/assets\/widget\.js(?:\?|$)/.test(url)),
    `${label}: the nominal runtime must never download the legacy widget.js bundle.`,
  );
}

async function assertDialogCommand({ page, panel, triggerSelector, dialogSelector, label, onOpen, onClosed }) {
  const trigger = page.locator(triggerSelector);
  const dialog = page.locator(dialogSelector);

  assert.equal(await trigger.count(), 1, `${label}: the visible command must render once.`);
  assert.equal(await trigger.isVisible(), true, `${label}: the command must be visible.`);
  assert.equal(await trigger.isEnabled(), true, `${label}: the command must be enabled.`);
  assert.equal(await trigger.getAttribute('aria-expanded'), 'false', `${label}: the closed state must be exposed.`);

  await trigger.focus();
  assert.equal(
    await trigger.evaluate(element => element === document.activeElement),
    true,
    `${label}: the command must receive focus before activation.`,
  );
  await trigger.press('Enter');
  await dialog.waitFor({ state: 'visible' });
  await page.waitForFunction(selector => {
    const element = document.querySelector(selector);
    return element && element.contains(document.activeElement);
  }, dialogSelector);
  assert.equal(await trigger.getAttribute('aria-expanded'), 'true', `${label}: the open state must be exposed.`);
  assert.equal(await dialog.getAttribute('aria-hidden'), 'false', `${label}: the dialog must be exposed to assistive technologies.`);
  if (onOpen) await onOpen({ trigger, dialog });

  await page.keyboard.press('Escape');
  await page.waitForFunction(({ triggerSelector: currentTrigger, dialogSelector: currentDialog }) => {
    const triggerElement = document.querySelector(currentTrigger);
    const dialogElement = document.querySelector(currentDialog);
    return triggerElement?.getAttribute('aria-expanded') === 'false'
      && dialogElement?.getAttribute('aria-hidden') === 'true';
  }, { triggerSelector, dialogSelector });
  await page.waitForFunction(currentTrigger => (
    document.activeElement === document.querySelector(currentTrigger)
  ), triggerSelector);
  assert.equal(await panel.isVisible(), true, `${label}: Escape must close only the subdialog, not the widget panel.`);
  if (onClosed) await onClosed({ trigger, dialog });
}

if (!baseUrl) {
  throw new Error('A11Y_WORDPRESS_URL is required; real WordPress tests must never pass by skipping.');
}

if (!browserTypes[browserName]) {
  throw new Error(`Unsupported A11Y_BROWSER: ${browserName}.`);
}

const browser = await browserTypes[browserName].launch({ headless: true });

try {
  for (const width of [320, 390, 768, 1440]) {
    const context = await browser.newContext({ viewport: { width, height: 900 } });
    const page = await context.newPage();
    page.setDefaultNavigationTimeout(90000);
    await page.goto(baseUrl, { waitUntil: 'domcontentloaded' });

    const root = page.locator('#a11y-widget-root');
    const launcher = page.locator('#a11y-launcher');
    const panel = page.locator('#a11y-panel');

    await root.waitFor({ state: 'attached' });
    assert.equal(await root.count(), 1, `Widget must render once at ${width}px.`);
    assert.equal(await launcher.isVisible(), true, `Launcher must remain visible at ${width}px.`);
    assert.equal(await root.getAttribute('lang'), expectedPublicLanguage, 'Public widget lang must follow the bounded locale setting.');
    assert.equal(await root.getAttribute('dir'), 'ltr', 'Supported French and English public locales must render left-to-right.');
    assert.equal(
      await root.locator('#a11y-title').innerText(),
      expectedPublicLanguage === 'fr' ? 'Accessibilité et lecture' : 'Accessibility and reading',
      'The public heading must be translated without mixing locales.',
    );

    if (expectedTheme) {
      const themeEvidence = await page.evaluate((theme) => {
        const themePath = `/themes/${theme}/`;
        const bodyClasses = Array.from(document.body?.classList ?? []);
        return bodyClasses.includes(theme)
          || bodyClasses.includes(`wp-theme-${theme}`)
          || Array.from(document.querySelectorAll('link, style')).some(element => element.outerHTML.includes(themePath))
          || performance.getEntriesByType('resource').some(entry => entry.name.includes(themePath));
      }, expectedTheme);
      assert(themeEvidence, `The requested WordPress theme ${expectedTheme} must be active.`);
    }

    const launcherBox = await launcher.boundingBox();
    assert(
      launcherBox && launcherBox.width >= 24 && launcherBox.height >= 24,
      `Launcher target must remain at least 24 by 24 CSS pixels at ${width}px.`,
    );

    await assertNominalModuleRuntime(page, `Initial request at ${width}px`);
    const initialResources = await page.evaluate(() => performance.getEntriesByType('resource').map(entry => entry.name));
    assert(!initialResources.some(url => /\/assets\/css\/modules-/.test(url)), 'Feature styles must remain deferred before interaction.');

    await launcher.click();
    await panel.waitFor({ state: 'visible' });
    await page.waitForFunction(() => document.querySelector('#a11y-widget-root')?.getAttribute('aria-busy') === 'false');

    const contracts = await page.evaluate(() => ({
      registerFeature: typeof window.A11yWidget?.registerFeature,
      get: typeof window.A11yWidget?.get,
      set: typeof window.A11yWidget?.set,
      contentRoots: document.querySelectorAll('[data-a11y-content-root]').length,
      moduleStyles: document.querySelectorAll('link[data-a11y-runtime-style]').length,
    }));
    assert.deepEqual(
      [contracts.registerFeature, contracts.get, contracts.set],
      ['function', 'function', 'function'],
      'Public A11yWidget API must remain available.',
    );
    assert.equal(contracts.contentRoots, 1, 'Exactly one configured content root must be marked.');
    assert.equal(contracts.moduleStyles, 0, 'Opening the shell must not download feature styles.');

    await assertDialogCommand({
      page,
      panel,
      triggerSelector: '#a11y-info-trigger',
      dialogSelector: '#a11y-info-dialog',
      label: `Help at ${width}px`,
    });
    await assertDialogCommand({
      page,
      panel,
      triggerSelector: '#a11y-tutorial-toggle',
      dialogSelector: '#a11y-tutorial',
      label: `Keyboard shortcuts at ${width}px`,
    });

    const placementToggle = page.locator('#a11y-side-toggle');
    const positionStatus = page.locator('[data-role="panel-position-status"]');
    assert.equal(await placementToggle.isVisible(), true, `Panel placement must be visible at ${width}px.`);
    const initialSide = await panel.evaluate(element => (
      element.classList.contains('is-left') ? 'left' : element.classList.contains('is-right') ? 'right' : ''
    ));
    assert(['left', 'right'].includes(initialSide), `Panel placement must expose its current side at ${width}px.`);
    const expectedSide = initialSide === 'left' ? 'right' : 'left';
    const previousStatus = await positionStatus.innerText();
    await placementToggle.focus();
    await placementToggle.press('Enter');
    await page.waitForFunction(side => {
      const currentPanel = document.querySelector('#a11y-panel');
      return currentPanel?.classList.contains(`is-${side}`);
    }, expectedSide);
    assert.equal(
      await placementToggle.evaluate(element => element === document.activeElement),
      true,
      `Panel placement must preserve focus at ${width}px.`,
    );
    assert.equal(await placementToggle.getAttribute('data-panel-side'), expectedSide, 'Panel placement state must match the visible side.');
    assert.notEqual(await positionStatus.innerText(), previousStatus, 'Panel placement must announce the side change.');

    const footerUtilityToggle = page.locator('#a11y-footer-utility-toggle');
    if (await footerUtilityToggle.count()) {
      const utilitySectionId = await footerUtilityToggle.getAttribute('data-section-id');
      assert(utilitySectionId, 'The visible Returns command must identify its section.');
      const utilityPanel = page.locator(`[data-role="section-panel"][data-section-id="${utilitySectionId}"]`);
      const utilityItem = page.locator(`[data-role="accordion-item"][data-section-id="${utilitySectionId}"]`);
      await assertDialogCommand({
        page,
        panel,
        triggerSelector: '#a11y-footer-utility-toggle',
        dialogSelector: '#a11y-footer-utility-dialog',
        label: `Returns and information at ${width}px`,
        onOpen: async ({ dialog }) => {
          assert.equal(
            await dialog.evaluate((element, sectionId) => Boolean(element.querySelector(`[data-role="section-panel"][data-section-id="${sectionId}"]`)), utilitySectionId),
            true,
            'Returns must move its configured section into the dialog while open.',
          );
        },
        onClosed: async () => {
          assert.equal(await utilityItem.locator(':scope > [data-role="section-panel"]').count(), 1, 'Returns must restore its section to the accordion after closing.');
          assert.equal(await utilityPanel.getAttribute('aria-hidden') !== 'false' || await utilityPanel.isHidden(), true, 'The restored Returns section must not remain exposed behind the closed dialog.');
        },
      });
    }
    await assertNominalModuleRuntime(page, `Shell commands at ${width}px`);

    await page.locator('#a11y-structure-toggle').click();
    await page.locator('#a11y-structure-view [data-role="feature-card"]').waitFor({ state: 'visible' });
    const structureResources = await page.evaluate(() => performance.getEntriesByType('resource').map(entry => entry.name));
    assert(
      structureResources.some(url => /\/assets\/modules\/structure-glossary\.js(?:\?|$)/.test(url)),
      'Opening Structure must import its dedicated ESM group.',
    );
    assert(
      !structureResources.some(url => /\/assets\/widget\.js(?:\?|$)/.test(url)),
      'The extracted Structure group must not download the legacy runtime.',
    );
    assert.equal(
      await page.locator('link[data-a11y-runtime-style]').count(),
      1,
      'Structure must load only its navigation style group.',
    );

    await page.locator('#a11y-options-toggle').click();
    const search = page.locator('#a11y-search');
    await search.waitFor({ state: 'visible' });
    await search.focus();
    const focusedBox = await search.boundingBox();
    assert(
      focusedBox && focusedBox.y >= 0 && focusedBox.y + focusedBox.height <= 900,
      `Focused search control must not be obscured at ${width}px.`,
    );

    const publicLanguage = await root.getAttribute('lang');
    const fuzzyQuery = publicLanguage === 'fr' ? 'distinction couleus' : 'color distintion';
    const colorBlindnessLabel = publicLanguage === 'fr' ? 'Aides à la distinction des couleurs' : 'Color distinction aids';
    await search.fill(fuzzyQuery);
    const searchResults = page.locator('[data-role="search-results"]');
    await searchResults.waitFor({ state: 'visible' });
    assert.equal(
      (await searchResults.locator('[data-role="search-list"] button').first().innerText()).startsWith(colorBlindnessLabel),
      true,
      'Fuzzy search must rank the color-blindness parent first for a common typo.',
    );
    await searchResults.locator('[data-role="search-list"] button').first().click();
    const searchBack = searchResults.locator('[data-role="search-back"]');
    await searchBack.waitFor({ state: 'visible' });
    await page.waitForFunction(() => (
      document.activeElement?.matches('[data-role="feature-input"]')
      && document.activeElement.checkVisibility()
      && document.activeElement.closest('[data-feature-key="vision-daltonisme"]')
    ));
    assert.equal(await search.inputValue(), fuzzyQuery, 'Activating a result must preserve the current query.');
    const daltonismeCard = page.locator(
      '[data-role="feature-card"][data-feature-key="vision-daltonisme"]',
    );
    await daltonismeCard.waitFor({ state: 'attached' });
    const daltonismeControls = daltonismeCard.locator('button, input, select');
    await daltonismeControls.first().waitFor({ state: 'attached' });
    await searchBack.click();
    await searchBack.waitFor({ state: 'hidden' });
    await search.fill('');
    await searchResults.waitFor({ state: 'hidden' });
    await daltonismeCard.waitFor({ state: 'visible' });
    assert(
      await daltonismeControls.count() > 0,
      'The fuzzy result must activate an interactive Daltonisme card.',
    );

    const daltonismeControl = daltonismeCard.locator('button:not([disabled]), input:not([disabled]), select:not([disabled])').first();
    await daltonismeControl.focus();
    assert.equal(
      await daltonismeControl.evaluate(element => element === document.activeElement),
      true,
      'An activated search result must expose a focusable feature control.',
    );

    await search.fill(fuzzyQuery);
    await searchResults.waitFor({ state: 'visible' });
    await search.fill('astronaute quantique');
    assert.equal(
      await searchResults.locator('[data-role="search-list"] button').count(),
      0,
      'Unrelated terms must not produce noisy fuzzy results.',
    );
    await search.fill('');

    const panelBox = await panel.boundingBox();
    assert(panelBox && panelBox.x >= -1 && panelBox.x + panelBox.width <= width + 1, `Panel must reflow inside ${width}px.`);

    if (width === 320) {
      await page.evaluate(() => window.A11yWidget.set('lecture-masquer-images', true));
      await page.waitForFunction(() => (
        document.documentElement.dataset.a11yLectureMasquerImages === 'on'
        && document.querySelector('#a11y-regular-image').classList.contains('a11y-reader-media-hidden')
      ));
      const visibility = await page.evaluate(() => ({
        regular: document.querySelector('#a11y-regular-image').classList.contains('a11y-reader-media-hidden'),
        exempt: document.querySelector('#a11y-exempt-image').classList.contains('a11y-reader-media-hidden'),
        revealControls: document.querySelectorAll('.a11y-reader-media-placeholder__toggle').length,
      }));
      assert.equal(visibility.regular, true, 'Scoped image masking must affect regular content.');
      assert.equal(visibility.exempt, false, 'data-a11y-exempt content must remain untouched.');
      assert.equal(visibility.revealControls, 1, 'Every hidden visual must retain a local reveal control.');

      await page.locator('#a11y-close').click();
      await panel.waitFor({ state: 'hidden' });
      await page.locator('.a11y-reader-media-placeholder__toggle').click();
      assert.equal(
        await page.locator('#a11y-regular-image').evaluate(element => element.classList.contains('a11y-reader-media-hidden')),
        false,
        'The local reveal control must restore the selected visual.',
      );

      await page.evaluate(() => window.A11yWidget.set('lecture-masquer-images', false));
      await page.waitForFunction(() => (
        document.documentElement.dataset.a11yLectureMasquerImages !== 'on'
        && !document.querySelector('#a11y-regular-image').classList.contains('a11y-reader-media-hidden')
        && !document.querySelector('.a11y-reader-media-placeholder')
      ));
      assert.equal(
        await page.locator('#a11y-regular-image').evaluate(element => element.classList.contains('a11y-reader-media-hidden')),
        false,
        'Disabling a transformation must restore the original rendering.',
      );

      const readingResources = await page.evaluate(() => performance.getEntriesByType('resource').map(entry => entry.name));
      assert(
        readingResources.some(url => /\/assets\/modules\/reading\.js(?:\?|$)/.test(url)),
        'A reading transformation must use its dedicated ESM group.',
      );

      await page.evaluate(() => window.A11yWidget.set('lecture-masquer-images', true));
      await page.reload();
      await page.waitForFunction(() => (
        document.documentElement.dataset.a11yLectureMasquerImages === 'on'
        && document.querySelector('#a11y-regular-image').classList.contains('a11y-reader-media-hidden')
      ));
      await page.evaluate(() => window.A11yWidget.set('lecture-masquer-images', false));

      await launcher.click();
      await panel.waitFor({ state: 'visible' });
      await page.addScriptTag({ content: axeCore.source });
      const axeResults = await page.evaluate(async () => window.axe.run(
        document.querySelector('#a11y-widget-root'),
        { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'] } },
      ));
      const blockingViolations = axeResults.violations.filter(violation => ['serious', 'critical'].includes(violation.impact));
      assert.deepEqual(
        blockingViolations.map(violation => violation.id),
        [],
        `axe-core serious/critical violations: ${blockingViolations.map(violation => violation.id).join(', ')}`,
      );

      const sections = page.locator('[data-role="section-toggle"]');
      for (let index = 0; index < await sections.count(); index += 1) {
        const section = sections.nth(index);
        const sectionId = await section.getAttribute('data-section-id');
        if (await section.getAttribute('aria-expanded') !== 'true') await section.click();
        await page.waitForFunction(() => document.querySelector('.a11y-section-panel:not([hidden]) [data-role="feature-card"]'));
        for (const options of await page.locator('.a11y-section-panel:not([hidden]) [data-role="advanced-options-toggle"]:not([hidden])').all()) await options.click();
        const problems = await page.evaluate(async () => {
          const result = await window.axe.run(document.querySelector('.a11y-section-panel:not([hidden])'), {
            runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'] },
          });
          const placeholders = document.querySelector('.a11y-section-panel:not([hidden])').innerText.match(/\{[a-z_]+\}/g) || [];
          return [
            ...result.violations.filter(violation => ['serious', 'critical'].includes(violation.impact)).map(violation => violation.id),
            ...placeholders,
          ];
        });
        assert.deepEqual(problems, [], `Section ${sectionId}: every control needs a name and every text must be complete.`);
      }
    }

    await assertNominalModuleRuntime(page, `Final supported interaction at ${width}px`);

    await context.close();
  }
} finally {
  await browser.close();
}

console.log(`Real WordPress checks passed in ${browserName}${expectedTheme ? ` with ${expectedTheme}` : ''}.`);
