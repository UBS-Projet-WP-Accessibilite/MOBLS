import assert from 'node:assert/strict';
import { chromium } from 'playwright';

/* global window */

const baseUrl = process.env.A11Y_WORDPRESS_URL;
if (!baseUrl) {
  throw new Error('A11Y_WORDPRESS_URL is required; the real scope assistant test must never pass by skipping.');
}

const adminUser = process.env.A11Y_WORDPRESS_ADMIN_USER || 'admin';
const adminPassword = process.env.A11Y_WORDPRESS_ADMIN_PASSWORD || 'password';
const siteOrigin = new URL(baseUrl).origin;
const adminUrl = new URL('/wp-admin/admin.php?page=a11y-widget-scope', siteOrigin).href;
const browser = await chromium.launch({ headless: true });

async function loginIfNeeded(page) {
  if (!page.url().includes('wp-login.php') && !(await page.locator('#user_login').count())) return;
  await page.locator('#user_login').fill(adminUser);
  await page.locator('#user_pass').fill(adminPassword);
  await page.locator('#wp-submit').click();
  await page.waitForLoadState('domcontentloaded');
}

async function storedPostContent(page, postId) {
  const editorPage = await page.context().newPage();
  try {
    const editUrl = new URL(`/wp-admin/post.php?post=${postId}&action=edit`, siteOrigin).href;
    await editorPage.goto(editUrl, { waitUntil: 'domcontentloaded' });
    await loginIfNeeded(editorPage);
    if (!editorPage.url().includes('post.php')) await editorPage.goto(editUrl, { waitUntil: 'domcontentloaded' });
    await editorPage.waitForFunction(() => typeof window.wp?.data?.select('core/editor')?.getEditedPostAttribute('content') === 'string');
    return editorPage.evaluate(() => window.wp.data.select('core/editor').getEditedPostAttribute('content'));
  } finally {
    await editorPage.close();
  }
}

async function choosePublishedPost(page) {
  const picker = page.locator('[data-scope-assistant-admin] .a11y-scope-assistant__picker');
  const select = picker.locator('#a11y-scope-preview-id');
  const pageStatus = picker.locator('[data-scope-page-status]');
  await pageStatus.waitFor({ state: 'visible' });
  assert.match(await pageStatus.innerText(), /\d+/, 'The bounded picker must announce its result page.');

  const next = picker.locator('[data-scope-page-next]');
  if (await next.isEnabled()) {
    const initialStatus = await pageStatus.innerText();
    await next.focus();
    await next.press('Enter');
    assert.notEqual(await pageStatus.innerText(), initialStatus, 'Keyboard pagination must advance the local result page.');
    await picker.locator('[data-scope-page-prev]').press('Enter');
  }

  const firstLabel = await select.locator('option').nth(1).innerText();
  await picker.locator('[data-scope-page-search]').fill(firstLabel);
  const values = await select.locator('option').evaluateAll(options => options.map(option => option.value).filter(value => Number(value) > 0));
  assert(values.length > 0, 'The assistant requires at least one published post or page.');
  await select.focus();
  await select.selectOption(values[0]);
  await Promise.all([
    page.waitForNavigation({ waitUntil: 'domcontentloaded' }),
    picker.locator('button:not([data-scope-page-prev]):not([data-scope-page-next])').click(),
  ]);
  return Number(values[0]);
}

async function selectCandidateWithKeyboard(page) {
  const frame = page.frameLocator('[data-scope-preview]');
  await frame.locator('.a11y-scope-preview-highlight').waitFor({ state: 'attached' });
  const candidate = page.locator('[data-scope-candidate]');
  const keyboardStart = frame.locator('#a11y-launcher');
  await keyboardStart.focus();
  for (let attempt = 0; attempt < 8 && !(await candidate.locator('button').count()); attempt += 1) {
    await keyboardStart.press('Alt+ArrowDown');
    await page.waitForTimeout(100);
  }
  await candidate.locator('button').waitFor({ state: 'visible' });
  const text = (await candidate.innerText()).trim();
  assert.match(text, /\d+/, 'Candidate feedback must expose its match count.');
  assert(text.split('·').length >= 3, 'Candidate feedback must expose breadcrumb, matches, and effective boundary.');
  return candidate;
}

async function selectCandidateWithPointer(page) {
  const frame = page.frameLocator('[data-scope-preview]');
  await frame.locator('.a11y-scope-preview-highlight').waitFor({ state: 'attached' });
  const candidate = page.locator('[data-scope-candidate]');
  await frame.locator('#a11y-exempt-video').click({ force: true });
  await candidate.locator('button').waitFor({ state: 'visible' });
  return candidate;
}

async function submitRules(page) {
  await page.locator('[data-scope-save-form] button[type="submit"], [data-scope-save-form] button:not([type])').first().click({ force: true });
  await page.waitForTimeout(500);
  await page.reload({ waitUntil: 'domcontentloaded' });
}

// WordPress 7.2 admin view transitions stop animation frames in headless Chromium, even without this plugin.
const context = await browser.newContext({ reducedMotion: 'reduce' });
const page = await context.newPage();
let originalJson = '';
let optionWasChanged = false;

try {
  const anonymousContext = await browser.newContext();
  const anonymousPage = await anonymousContext.newPage();
  await anonymousPage.goto(adminUrl, { waitUntil: 'domcontentloaded' });
  const playgroundAutoLogin = (await anonymousContext.cookies())
    .some(cookie => cookie.name === 'playground_auto_login_already_happened');
  if (playgroundAutoLogin) {
    await anonymousPage.goto(new URL('/?a11y_widget_scope_preview=1', siteOrigin).href, { waitUntil: 'domcontentloaded' });
    assert.equal(
      await anonymousPage.evaluate(() => Boolean(window.a11yScopeAssistant)),
      false,
      'A preview bridge must never be exposed without a server-issued nonce, even when Playground auto-authenticates browser contexts.',
    );
  } else {
    assert(anonymousPage.url().includes('wp-login.php'), 'The assistant surface must not be available without authentication.');
  }
  await anonymousContext.close();

  await page.goto(adminUrl, { waitUntil: 'domcontentloaded' });
  await loginIfNeeded(page);
  if (!page.url().includes('page=a11y-widget-scope')) await page.goto(adminUrl, { waitUntil: 'domcontentloaded' });

  const root = page.locator('[data-scope-assistant-admin]');
  await root.waitFor({ state: 'visible' });
  originalJson = await root.locator('[data-scope-rules-json]').inputValue();
  const originalModel = JSON.parse(originalJson);
  const postId = await choosePublishedPost(page);
  const contentBefore = await storedPostContent(page, postId);

  const frameElement = page.locator('[data-scope-preview]');
  await frameElement.waitFor({ state: 'visible' });
  const frameSrc = await frameElement.getAttribute('src');
  const previewUrl = new URL(frameSrc, siteOrigin);
  assert.equal(previewUrl.origin, siteOrigin, 'Preview iframe must remain same-origin.');
  assert.equal(previewUrl.searchParams.get('a11y_widget_scope_preview'), '1');
  assert(previewUrl.searchParams.get('a11y_widget_scope_preview_nonce'), 'Preview iframe must carry a server-issued nonce.');

  const scopeCandidate = await selectCandidateWithKeyboard(page);
  await scopeCandidate.locator('button').click({ force: true });
  const stagedScopeJson = await root.locator('[data-scope-rules-json]').inputValue();
  assert.notEqual(stagedScopeJson, originalJson, 'Adding a scope must update staged JSON.');
  await root.locator('[data-scope-undo]').click();
  assert.equal(await root.locator('[data-scope-rules-json]').inputValue(), originalJson, 'Undo must restore the model before the last add.');
  await scopeCandidate.locator('button').click({ force: true });

  const independentPage = await context.newPage();
  await independentPage.goto(adminUrl, { waitUntil: 'domcontentloaded' });
  assert.equal(await independentPage.locator('[data-scope-rules-json]').inputValue(), originalJson, 'Staging must not persist before Save.');
  await independentPage.close();

  await root.locator('[data-scope-cancel]').click({ force: true });
  await page.waitForTimeout(750);
  assert.equal(await page.locator('[data-scope-rules-json]').inputValue(), originalJson, 'Cancel must discard staged rules.');

  await page.locator('[data-scope-mode="exemption"]').click({ force: true });
  const exemptionCandidate = await selectCandidateWithPointer(page);
  await exemptionCandidate.locator('button').click({ force: true });
  const stagedJson = await page.locator('[data-scope-rules-json]').inputValue();
  const stagedModel = JSON.parse(stagedJson);
  assert(stagedModel.exemptions.length > originalModel.exemptions.length, 'Exemption mode must stage an exemption.');
  assert(stagedModel.exemptions.every(entry => !Object.hasOwn(entry.context, 'object_id')), 'Staged contexts must use the canonical id contract.');

  await submitRules(page);
  optionWasChanged = true;
  const savedJson = await page.locator('[data-scope-rules-json]').inputValue();
  assert.deepEqual(JSON.parse(savedJson), stagedModel, 'Reloaded UI must expose the option saved by the assistant.');

  const contentAfter = await storedPostContent(page, postId);
  assert.equal(contentAfter, contentBefore, 'The assistant must never mutate post_content.');
} finally {
  if (optionWasChanged && originalJson && !page.isClosed()) {
    await page.goto(adminUrl, { waitUntil: 'domcontentloaded' }).catch(() => {});
    const field = page.locator('[data-scope-rules-json]');
    if (await field.count()) {
      await field.evaluate((element, value) => { element.value = value; }, originalJson);
      await submitRules(page).catch(() => {});
    }
  }
  await context.close().catch(() => {});
  await browser.close();
}

console.log('Real WordPress scope assistant checks passed.');
