import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const read = relativePath => readFile(new URL(`../${relativePath}`, import.meta.url), 'utf8');
const [lifecycle, admin, adminJs, adminCss, testing] = await Promise.all([
  read('includes/runtime/lifecycle.php'),
  read('includes/admin-settings.php'),
  read('assets/admin.js'),
  read('assets/admin.css'),
  read('TESTING.md'),
]);

test('activation creates one non-autoloaded current-site onboarding indicator without redirect or network loop', () => {
  assert.match(lifecycle, /return 'a11y_widget_onboarding_status';/);
  assert.match(lifecycle, /update_option\( a11y_widget_get_onboarding_option_name\(\), 'pending', false \)/);
  assert.doesNotMatch(lifecycle, /\b(?:get_sites|switch_to_blog|wp_safe_redirect)\s*\(/);
});

test('onboarding notice and rejection require administrator capability and nonce', () => {
  assert.match(admin, /a11y_widget_render_onboarding_notice/);
  assert.match(admin, /admin_post_a11y_widget_dismiss_onboarding/);
  assert.match(admin, /check_admin_referer\( 'a11y_widget_dismiss_onboarding' \)/);
  assert.match(admin, /current_user_can\( 'manage_options' \)/);
  assert.match(admin, /a11y_widget_complete_onboarding\(\);/);
});

test('preview is hidden, authenticated and reuses the public assets and renderer', () => {
  assert.match(admin, /add_submenu_page\(\s*null,[\s\S]*?'a11y-widget-preview'/);
  assert.match(admin, /check_admin_referer\( 'a11y_widget_preview_frame' \)/);
  assert.match(admin, /a11y_widget_enqueue_admin_preview_public_assets\(\);/);
  assert.match(admin, /a11y_widget_enqueue_assets\(\);/);
  assert.match(admin, /a11y_widget_get_markup_once\(\)/);
  assert.doesNotMatch(admin, /include\s+A11Y_WIDGET_PATH\s*\.\s*'templates\/widget\.php'/);
});

test('setup recap and dependent fields are synchronized while preserving submitted values', () => {
  assert.match(admin, /data-setup-summary-mode/);
  assert.match(admin, /data-setup-summary-scope/);
  assert.match(admin, /data-setup-dependent="#a11y-widget-setup-declaration-url"/);
  assert.match(admin, /data-setup-dependent="#a11y-widget-setup-feedback-retention"/);
  assert.match(adminJs, /function initSetupAssistant\(form\)/);
  assert.match(adminJs, /form\.addEventListener\('submit'/);
  assert.match(adminJs, /control\.disabled = false/);
});

test('save and preview exposes the three required isolated viewport widths and a documented return path', () => {
  [320, 390, 1440].forEach(width => assert.match(admin, new RegExp(`array\\( 320, 390, 1440 \\)`), String(width)));
  assert.match(admin, /name="a11y_widget_setup_submit" value="preview"/);
  assert.match(adminJs, /\[320, 390, 1440\]/);
  assert.match(adminCss, /\.a11y-widget-admin-preview__stage/);
  assert.match(testing, /Aperçu réel 320 \/ 390 \/ 1440 px/);
});
