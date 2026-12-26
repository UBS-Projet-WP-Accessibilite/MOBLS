<?php
/**
 * Plugin Name: MOBLS A11Y Widget — Personnalisation et confort de lecture
 * Description: Display personalization, reading comfort, and orientation aids. Does not replace an RGAA/WCAG audit or assistive technologies.
 * Version: 1.9.2
 * Requires at least: 6.6
 * Requires PHP: 8.1
 * Author: Amandine Bouteloup, Marie Le Bout, Noémie Masclef, Miranda Oger, Gaëlle Sing Ling
 * License: GPL-2.0-or-later
 * License URI: https://www.gnu.org/licenses/gpl-2.0.html
 * Text Domain: a11y-widget
 * Domain Path: /languages
 *
 * @package A11y_Widget
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

define( 'A11Y_WIDGET_VERSION', '1.9.2' );
define( 'A11Y_WIDGET_URL', plugin_dir_url( __FILE__ ) );
define( 'A11Y_WIDGET_PATH', plugin_dir_path( __FILE__ ) );
define( 'A11Y_WIDGET_FEEDBACK_RETENTION_HOOK', 'a11y_widget_daily_feedback_retention' );

require_once A11Y_WIDGET_PATH . 'includes/runtime/class-scope-rules.php';
require_once A11Y_WIDGET_PATH . 'includes/runtime/class-public-locale.php';
require_once A11Y_WIDGET_PATH . 'includes/admin/class-scope-assistant.php';
require_once A11Y_WIDGET_PATH . 'includes/production.php';
require_once A11Y_WIDGET_PATH . 'includes/runtime/class-asset-manifest.php';
require_once A11Y_WIDGET_PATH . 'includes/runtime/class-render-intent.php';
require_once A11Y_WIDGET_PATH . 'includes/runtime/class-frontend-assets.php';
require_once A11Y_WIDGET_PATH . 'includes/runtime/class-cron-lifecycle.php';
require_once A11Y_WIDGET_PATH . 'includes/runtime/lifecycle.php';
require_once A11Y_WIDGET_PATH . 'includes/runtime/stored-settings.php';
require_once A11Y_WIDGET_PATH . 'includes/frontend/presentation.php';
require_once A11Y_WIDGET_PATH . 'includes/feature-registry/shared-metadata.php';
require_once A11Y_WIDGET_PATH . 'includes/feedback/public-feedback.php';
require_once A11Y_WIDGET_PATH . 'includes/integrations/rgaa-audit.php';
require_once A11Y_WIDGET_PATH . 'includes/frontend/assets.php';
require_once A11Y_WIDGET_PATH . 'includes/feature-registry/sections.php';
require_once A11Y_WIDGET_PATH . 'includes/frontend/render.php';

// Load administration and cron-only services outside normal public rendering.
if ( is_admin() || ( function_exists( 'wp_doing_cron' ) && wp_doing_cron() ) ) {
	require_once A11Y_WIDGET_PATH . 'includes/admin/editor-authoring.php';
	require_once A11Y_WIDGET_PATH . 'includes/admin-settings.php';
}

register_activation_hook( __FILE__, 'a11y_widget_activate' );
register_deactivation_hook( __FILE__, 'a11y_widget_deactivate' );

add_action( 'init', 'a11y_widget_load_translations', 0 );
add_action( 'init', 'a11y_widget_schedule_feedback_retention_event' );
add_action( 'init', 'a11y_widget_register_feedback_post_type' );
add_action( 'wp_ajax_a11y_widget_submit_feedback', 'a11y_widget_handle_feedback_submission' );
add_action( 'wp_ajax_nopriv_a11y_widget_submit_feedback', 'a11y_widget_handle_feedback_submission' );
add_action( 'wp_enqueue_scripts', 'a11y_widget_maybe_enqueue_assets' );
add_action( A11Y_WIDGET_FEEDBACK_RETENTION_HOOK, 'a11y_widget_purge_expired_feedback_posts' );
add_action( 'wp_footer', 'a11y_widget_auto_inject', 5 );

add_shortcode( 'a11y_widget', 'a11y_widget_shortcode' );
