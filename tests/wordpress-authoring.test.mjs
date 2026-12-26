import assert from 'node:assert/strict';
import { chromium } from 'playwright';

/* global window */

const baseUrl = process.env.A11Y_WORDPRESS_URL;
if (!baseUrl) {
  throw new Error('A11Y_WORDPRESS_URL is required; the real Gutenberg authoring test must never pass by skipping.');
}

const adminUser = process.env.A11Y_WORDPRESS_ADMIN_USER || 'admin';
const adminPassword = process.env.A11Y_WORDPRESS_ADMIN_PASSWORD || 'password';
const siteOrigin = new URL(baseUrl).origin;
const editorUrl = new URL('/wp-admin/post-new.php?post_type=page', siteOrigin).href;
const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
const page = await context.newPage();

async function loginIfNeeded() {
  if (!page.url().includes('wp-login.php') && !(await page.locator('#user_login').count())) return;
  await page.locator('#user_login').fill(adminUser);
  await page.locator('#user_pass').fill(adminPassword);
  await page.locator('#wp-submit').click();
  await page.waitForLoadState('domcontentloaded');
}

async function dismissEditorOverlays() {
  for (let attempt = 0; attempt < 3; attempt += 1) {
    const onboarding = page.locator('.components-modal__frame').first();
    if (!(await onboarding.count()) || !(await onboarding.isVisible())) return;
    const closeOnboarding = onboarding.getByRole('button', { name: /close|fermer/i }).first();
    await (await closeOnboarding.count() ? closeOnboarding : onboarding.locator('button').first()).click({ force: true });
    await page.waitForTimeout(150);
  }
}

try {
  await page.goto(editorUrl, { waitUntil: 'domcontentloaded' });
  await loginIfNeeded();
  if (!page.url().includes('post-new.php')) await page.goto(editorUrl, { waitUntil: 'domcontentloaded' });

  await page.waitForFunction(() => Boolean(
    window.wp?.plugins?.getPlugin?.('mobls-authoring-checks')
      && window.wp?.blocks?.createBlock
      && window.wp?.data?.dispatch?.('core/block-editor'),
  ));
  await dismissEditorOverlays();

  const expected = await page.evaluate(() => {
    const { createBlock, getBlockType, registerBlockType } = window.wp.blocks;
    if (!getBlockType('mobls/test-chart')) {
      registerBlockType('mobls/test-chart', {
        apiVersion: 3,
        title: 'MOBLS chart fixture',
        category: 'widgets',
        attributes: {
          className: { type: 'string' },
          tableData: { type: 'boolean' },
          series: { type: 'array', default: [] },
        },
        edit: () => null,
        save: () => null,
      });
    }
    const blocks = [
      createBlock('core/heading', { content: 'Section', level: 2 }),
      createBlock('core/heading', { content: 'Skipped level', level: 4 }),
      createBlock('core/paragraph', { content: '<a href="#">Click here</a>' }),
      createBlock('core/button', { text: '', url: '#' }),
      createBlock('core/image', { alt: '' }),
      createBlock('core/video', { src: 'https://example.test/video.mp4', autoplay: true, loop: true, controls: false }),
      createBlock('core/html', { content: '<style>.ticker { animation: pulse 200ms infinite; }</style><marquee>News</marquee>' }),
      createBlock('core/cover', { hasParallax: true }),
      createBlock('core/embed', { url: 'https://example.test/embed' }),
      createBlock('core/heading', { content: '', level: 3 }),
      createBlock('core/html', { content: '<main>Primary</main>' }),
      createBlock('core/html', { content: '<main>Secondary</main>' }),
      createBlock('core/html', { content: '<nav>Primary links</nav>' }),
      createBlock('core/html', { content: '<nav>Footer links</nav>' }),
      createBlock('core/html', { content: '<p lang="fr France">Bonjour</p><input id="email" type="email"><div class="checkout-status">Saved</div><div style="width: 640px; white-space: nowrap">Wide</div><button style="width: 20px; height: 20px">M</button><div draggable="true">Reorder</div>' }),
      createBlock('core/html', { content: '<canvas id="sales-chart"></canvas>' }),
      createBlock('core/html', { content: '<svg viewBox="0 0 10 10"><path d="M0 0h10v10z"/></svg>' }),
      createBlock('core/image', { alt: 'Quarterly sales chart', className: 'sales-chart' }),
      createBlock('core/paragraph', { content: 'Web Content Accessibility Guidelines (WCAG) support review of an unexplained API.' }),
      createBlock('mobls/test-chart', {
        className: 'sales-chart tooltip-hover',
        tableData: true,
        series: [{ color: '#f00' }, { color: '#00f' }],
      }),
      createBlock('core/html', { content: '<audio autoplay src="/music.mp3"></audio>' }),
    ];
    window.wp.data.dispatch('core/block-editor').resetBlocks(blocks);
    window.wp.data.dispatch('core/edit-post')?.openGeneralSidebar?.('edit-post/document');

    return {
      problemTitle: window.wp.i18n.__('Problems', 'a11y-widget'),
      reviewTitle: window.wp.i18n.__('Needs review', 'a11y-widget'),
      unsupportedTitle: window.wp.i18n.__('Unsupported surfaces', 'a11y-widget'),
      boundary: window.wp.i18n.__('Motion and flash laboratory: block attributes and inline markup only. It cannot certify rendered pixels, external CSS, video frames, cross-origin content, canvas, WebGL/WebGPU or display output.', 'a11y-widget'),
      structureBoundary: window.wp.i18n.__('Structure and reflow laboratory: explicit block source only. It cannot inspect theme CSS, final DOM, responsive breakpoints, rendered target boxes or spacing, focus order, runtime status announcements, or actual overflow.', 'a11y-widget'),
      mediaBoundary: window.wp.i18n.__('Media and chart laboratory: declared block evidence only. It cannot decode media, judge captions or descriptions, infer chart meaning from pixels, inspect canvas drawing code, or prove keyboard, touch, color, contrast, or hover behavior.', 'a11y-widget'),
      languageBoundary: window.wp.i18n.__('Language and glossary laboratory: explicit block text and markup only. It inventories abbreviations and author-provided definitions but cannot decide whether a term is jargon, whether a definition is correct, or whether readers understand it.', 'a11y-widget'),
      animationFinding: window.wp.i18n.__('A CSS animation declares a rapid cycle that requires specialist review.', 'a11y-widget'),
      reflowFinding: window.wp.i18n.__('A source declaration can constrain reflow or create horizontal scrolling.', 'a11y-widget'),
      chartFinding: window.wp.i18n.__('Chart series declare color without a local non-color cue for every series.', 'a11y-widget'),
      expectedClientIds: blocks.map(block => block.clientId),
    };
  });

  const panel = page.getByText(await page.evaluate(() => window.wp.i18n.__('Editorial checks', 'a11y-widget')), { exact: true }).first();
  await panel.waitFor({ state: 'visible' });
  await dismissEditorOverlays();
  if (await panel.getAttribute('aria-expanded') === 'false') await panel.click();
  const problemHeading = page.locator('h3').filter({ hasText: expected.problemTitle }).first();
  const reviewHeading = page.locator('h3').filter({ hasText: expected.reviewTitle }).first();
  const unsupportedHeading = page.locator('h3').filter({ hasText: expected.unsupportedTitle }).first();
  await problemHeading.waitFor({ state: 'visible' });
  await reviewHeading.waitFor({ state: 'visible' });
  await unsupportedHeading.waitFor({ state: 'visible' });
  assert.equal(await problemHeading.evaluate(element => element.tagName), 'H3', 'Problem results must use a semantic heading.');
  assert.equal(await reviewHeading.evaluate(element => element.tagName), 'H3', 'Review results must use a semantic heading.');
  assert.equal(await unsupportedHeading.evaluate(element => element.tagName), 'H3', 'Unsupported results must use a semantic heading.');

  const panelBody = panel.locator('xpath=ancestor::div[contains(@class, "components-panel__body")][1]');
  const problemGroup = panelBody.getByRole('region', { name: expected.problemTitle, exact: true });
  const reviewGroup = panelBody.getByRole('region', { name: expected.reviewTitle, exact: true });
  const unsupportedGroup = panelBody.getByRole('region', { name: expected.unsupportedTitle, exact: true });
  assert.equal(await problemGroup.locator('li > button').count(), 6, 'The panel must expose six source-level problems.');
  assert.equal(await reviewGroup.locator('li > button').count(), 22, 'The panel must expose twenty-two findings that require review.');
  assert.equal(await unsupportedGroup.locator('li > button').count(), 3, 'The panel must expose three unsupported rendered surfaces.');

  const selectButtons = panelBody.locator('.a11y-authoring-check__group li > button');
  assert.equal(await selectButtons.count(), 31, 'Every M5–M9 finding must retain a block-localization action.');
  const buttonLabels = await selectButtons.evaluateAll(buttons => buttons.map(button => button.getAttribute('aria-label') || ''));
  assert(buttonLabels.every(label => label.length > 24), 'Each result action must expose a descriptive accessible name.');

  const panelText = await panelBody.innerText();
  assert.match(panelText, /link|heading|button/i, 'The panel must describe bounded authoring findings.');
  const boundaryLocator = panelBody.locator('.a11y-authoring-check__boundary');
  assert.equal(await boundaryLocator.count(), 4, 'The panel must expose all source-analysis boundaries.');
  const boundaryTexts = await boundaryLocator.allInnerTexts();
  assert(boundaryTexts.includes(expected.boundary), 'The rendered panel must expose its localized motion/flash boundary.');
  assert(boundaryTexts.includes(expected.structureBoundary), 'The rendered panel must expose its localized structure/reflow boundary.');
  assert(boundaryTexts.includes(expected.mediaBoundary), 'The rendered panel must expose its localized media/chart boundary.');
  assert(boundaryTexts.includes(expected.languageBoundary), 'The rendered panel must expose its localized language/glossary boundary.');
  assert(panelText.includes(expected.animationFinding), 'The real Gutenberg panel must report the rapid CSS-cycle review.');
  assert(panelText.includes(expected.reflowFinding), 'The real Gutenberg panel must report the declared reflow review.');
  assert(panelText.includes(expected.chartFinding), 'The real Gutenberg panel must report the declared color-only chart review.');
  assert.match(panelText, /200\s*ms/i, 'The real Gutenberg panel must expose the declared animation duration.');
  assert.doesNotMatch(panelText, /score|compliance score/i, 'The panel must not expose a compliance score.');

  for (const width of [1440, 768, 390, 320]) {
    await page.setViewportSize({ width, height: 1000 });
    await page.evaluate(() => window.wp.data.dispatch('core/edit-post')?.openGeneralSidebar?.('edit-post/document'));
    await page.waitForTimeout(100);
    await panel.waitFor({ state: 'visible' });
    if (await panel.getAttribute('aria-expanded') === 'false') await panel.click();
    const bounds = await panelBody.boundingBox();
    assert(bounds && bounds.x >= 0 && bounds.x + bounds.width <= width + 1, `The authoring panel must fit the ${width}px viewport.`);
    const overflow = await panelBody.evaluate(element => ({
      clientWidth: element.clientWidth,
      scrollWidth: element.scrollWidth,
    }));
    assert(overflow.scrollWidth <= overflow.clientWidth + 1, `The authoring panel must not overflow horizontally at ${width}px.`);
  }
  await page.setViewportSize({ width: 1440, height: 1000 });

  await selectButtons.first().click({ force: true });
  const selectedClientId = await page.evaluate(() => window.wp.data.select('core/block-editor').getSelectedBlockClientId());
  assert(expected.expectedClientIds.includes(selectedClientId), 'Selecting a result must select its document block.');
} finally {
  await context.close().catch(() => {});
  await browser.close();
}

console.log('Real WordPress Gutenberg authoring checks passed.');
