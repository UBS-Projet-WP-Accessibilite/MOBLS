const fs = require('fs');
const path = require('path');
const assert = require('assert');

const root = path.resolve(__dirname, '..');
const read = relative => fs.readFileSync(path.join(root, relative), 'utf8');

const manifest = read('includes/runtime/class-asset-manifest.php');
const intent = read('includes/runtime/class-render-intent.php');
const assets = read('includes/runtime/class-frontend-assets.php');
const lifecycle = read('includes/runtime/class-cron-lifecycle.php');
const sources = [manifest, intent, assets, lifecycle];
const compactIntent = intent.replace(/\s+/g, ' ');

for (const source of sources) {
  assert(source.includes('declare( strict_types=1 );'), 'Runtime services must use PHP 8.1 strict typing.');
  assert(source.includes('namespace MOBLS\\A11yWidget\\Runtime;'), 'Runtime services must stay namespaced.');
  assert(source.includes('public function __construct('), 'Every runtime service must require explicit construction.');
  assert(!/^function\s+a11y_widget_/m.test(source), 'Runtime services must not publish global facade functions.');
  assert(!/new\s+(?:Asset_Manifest|Render_Intent|Frontend_Assets|Cron_Lifecycle)\s*\(/.test(source), 'Runtime files must not instantiate services at load time.');
}

assert(manifest.includes('final class Asset_Manifest'), 'Manifest class must follow WordPress naming conventions.');
assert(manifest.includes("public const STYLE_HANDLE = 'a11y-widget';"), 'Public style handle must remain a11y-widget.');
assert(manifest.includes("public const CORE_HANDLE = 'a11y-widget-core';"), 'Core module handle must remain a11y-widget-core.');
assert(manifest.includes("defined( 'A11Y_WIDGET_VERSION' )"), 'Manifest must preserve the plugin version constant contract.');
assert(manifest.includes("string $style_relative_path = 'assets/widget.css'"), 'Manifest must retain the public stylesheet path.');
assert(manifest.includes("string $core_relative_path = 'assets/widget-core.js'"), 'Manifest must target the dedicated core module entry.');
assert(manifest.includes('filemtime( $path )'), 'Manifest must keep file-aware cache busting.');

assert(intent.includes('final class Render_Intent'), 'Intent class must follow WordPress naming conventions.');
assert(intent.includes('callable $auto_injection_resolver'), 'Intent must receive auto-injection through an injected callback.');
assert(intent.includes('callable $content_resolver'), 'Intent must receive detectable content through an injected callback.');
assert(intent.includes('callable $public_decision_filter'), 'Intent must receive the public filter through an injected callback.');
assert(intent.includes("string $shortcode_tag = 'a11y_widget'"), 'Intent must detect the existing shortcode tag.');
assert(intent.includes("function_exists( 'has_shortcode' )"), 'Intent must use WordPress shortcode detection when available.');
assert(compactIntent.includes("'auto_injection' => $auto_injection"), 'Public decision context must explain auto-injection.');
assert(compactIntent.includes("'shortcode_detected' => $shortcode_detected"), 'Public decision context must explain shortcode detection.');
assert(!intent.includes('apply_filters('), 'Intent must leave public filter ownership to the injected root callback.');

assert(assets.includes('final class Frontend_Assets'), 'Asset service class must follow WordPress naming conventions.');
assert(assets.includes('public function register_hooks(): void'), 'Asset hooks must require an explicit registration call.');
assert(assets.indexOf("add_action( 'wp_enqueue_scripts'") > assets.indexOf('public function register_hooks(): void'), 'Asset hooks must be enclosed by explicit registration.');
assert(assets.includes("function_exists( 'wp_register_script_module' )"), 'Assets must prefer the WordPress Script Modules API.');
assert(assets.includes("wp_enqueue_script_module( $core['handle'] );"), 'Core must enqueue as a registered script module.');
assert(assets.includes('wp_register_script('), 'Assets must retain a bounded fallback for older WordPress versions.');
assert(assets.includes("'<script type=\"module\"'"), 'Fallback core script must retain module semantics.');
assert(assets.includes('if ( ! $this->intent->should_enqueue() )'), 'Enqueue must be gated by render intent.');

assert(lifecycle.includes('final class Cron_Lifecycle'), 'Lifecycle class must follow WordPress naming conventions.');
assert(lifecycle.includes("public const DEFAULT_HOOK = 'a11y_widget_daily_feedback_retention';"), 'Cron hook must remain stable.');
assert(lifecycle.includes('public function register_hooks( string $plugin_file ): void'), 'Lifecycle hooks must require the explicit plugin file.');
assert(lifecycle.indexOf("add_action( 'init'") > lifecycle.indexOf('public function register_hooks( string $plugin_file ): void'), 'Cron runtime hook must be enclosed by explicit registration.');
assert(lifecycle.includes('register_activation_hook( $plugin_file'), 'Lifecycle must expose activation wiring.');
assert(lifecycle.includes('register_deactivation_hook( $plugin_file'), 'Lifecycle must expose deactivation wiring.');
assert(lifecycle.includes('wp_clear_scheduled_hook( $this->hook )'), 'Lifecycle must clear every scheduled occurrence when supported.');
assert(!lifecycle.includes('register_uninstall_hook('), 'Standalone uninstall.php must remain the only uninstall owner.');

console.log('Runtime service regression checks passed.');
