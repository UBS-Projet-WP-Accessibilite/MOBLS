<?php
/**
 * Uninstall A11y Widget.
 *
 * @package A11yWidget
 */

if ( ! defined( 'WP_UNINSTALL_PLUGIN' ) ) {
    exit;
}

// Read the opt-in before deleting any option, including the opt-in itself.
$a11y_widget_delete_data = function_exists( 'get_option' )
    ? (bool) get_option( 'a11y_widget_delete_data_on_uninstall', false )
    : false;

// Scheduled maintenance is operational state and must not survive uninstall.
if ( function_exists( 'wp_clear_scheduled_hook' ) ) {
    wp_clear_scheduled_hook( 'a11y_widget_daily_feedback_retention' );
}

if ( ! $a11y_widget_delete_data ) {
    return;
}

$a11y_widget_production_file = __DIR__ . '/includes/production.php';

if ( ! is_readable( $a11y_widget_production_file ) ) {
    return;
}

require_once $a11y_widget_production_file;

if ( function_exists( 'a11y_widget_purge_plugin_data' ) ) {
    a11y_widget_purge_plugin_data();
}
