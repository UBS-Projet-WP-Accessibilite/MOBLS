const fs = require('fs');
const path = require('path');
const assert = require('assert');

const root = path.resolve(__dirname, '..');
const production = fs.readFileSync(path.join(root, 'includes', 'production.php'), 'utf8');
const uninstall = fs.readFileSync(path.join(root, 'uninstall.php'), 'utf8');

const expectedOptions = [
  'a11y_widget_disabled_features',
  'a11y_widget_force_all_features',
  'a11y_widget_feature_layout',
  'a11y_widget_subfeature_layout',
  'a11y_widget_section_order',
  'a11y_widget_launcher_logo',
  'a11y_widget_launcher_logo_scale',
  'a11y_widget_background_mode',
  'a11y_widget_reading_guide_heading_levels',
  'a11y_widget_reading_guide_syllable_selectors',
  'a11y_widget_visual_options',
  'a11y_widget_accessibility_statement',
  'a11y_widget_feedback_collection_enabled',
  'a11y_widget_feedback_retention_days',
  'a11y_widget_profile_presets',
  'a11y_widget_content_scope',
  'a11y_widget_scope_rules',
  'a11y_widget_public_locale',
  'a11y_widget_delete_data_on_uninstall',
  'a11y_widget_onboarding_status',
];

const registryStart = production.indexOf('function a11y_widget_get_registered_option_names()');
const registryEnd = production.indexOf('/**', registryStart + 1);
assert(registryStart >= 0 && registryEnd > registryStart, 'Production helpers must expose a literal option registry.');
const registry = production.slice(registryStart, registryEnd);

for (const optionName of expectedOptions) {
  assert(registry.includes(`'${optionName}'`), `Option registry is missing ${optionName}.`);
}

const literalOptions = [...registry.matchAll(/'((?:a11y_widget_)[a-z0-9_]+)'/g)].map(match => match[1]);
assert.deepStrictEqual(literalOptions, expectedOptions, 'Option registry must remain complete, literal and intentionally ordered.');

assert(production.includes("return 'a11y_widget_delete_data_on_uninstall';"), 'Delete-data option must have a stable name.');
assert(production.includes("'default'           => false"), 'Delete-data option must default to false.');
assert(production.includes('return ! empty( $value );'), 'Delete-data option must be normalized to a boolean.');
assert(production.includes('get_option( a11y_widget_get_delete_data_on_uninstall_option_name(), false )'), 'Delete-data getter must preserve data by default.');
assert(production.includes("'post_type'              => 'a11y_widget_feedback'"), 'Purge must target only widget feedback posts.');
assert(production.includes('wp_delete_post( (int) $post_id, true )'), 'Feedback purge must permanently remove posts and associated metadata.');
assert(production.includes('foreach ( a11y_widget_get_registered_option_names() as $option_name )'), 'Option purge must consume the central registry.');
assert(production.includes('wp_add_privacy_policy_content('), 'Plugin must contribute cautious privacy policy guidance.');
assert(production.includes("function_exists( 'wp_add_privacy_policy_content' )"), 'Privacy guidance must remain compatible with WordPress versions lacking the helper.');

assert(uninstall.includes("if ( ! defined( 'WP_UNINSTALL_PLUGIN' ) )"), 'Uninstall must reject direct execution.');
assert(uninstall.includes("get_option( 'a11y_widget_delete_data_on_uninstall', false )"), 'Uninstall must read the explicit opt-in with a safe default.');
assert(uninstall.includes("wp_clear_scheduled_hook( 'a11y_widget_daily_feedback_retention' )"), 'Uninstall must clear scheduled maintenance.');
assert(uninstall.includes('is_readable( $a11y_widget_production_file )'), 'Uninstall must fail safely if production helpers are unavailable.');

const optInRead = uninstall.indexOf("get_option( 'a11y_widget_delete_data_on_uninstall', false )");
const purgeCall = uninstall.indexOf('a11y_widget_purge_plugin_data();');
assert(optInRead >= 0 && purgeCall > optInRead, 'Uninstall must read opt-in before suppressing plugin data.');
assert(uninstall.indexOf('if ( ! $a11y_widget_delete_data )') > optInRead, 'Uninstall must stop unless deletion was explicitly enabled.');
assert(!uninstall.includes('get_sites(') && !uninstall.includes('switch_to_blog('), 'Multisite uninstall must stay bounded to the current site.');

console.log('Production regression checks passed.');
