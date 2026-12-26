<?php
/**
 * Runtime lifecycle callbacks.
 *
 * @package A11y_Widget
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Option name for the short-lived administrator onboarding invitation.
 *
 * @return string
 */
function a11y_widget_get_onboarding_option_name() {
	return 'a11y_widget_onboarding_status';
}

/**
 * Mark onboarding as pending for the current site only.
 */
function a11y_widget_mark_onboarding_pending() {
	update_option( a11y_widget_get_onboarding_option_name(), 'pending', false );
}

/**
 * Whether the current site still needs an onboarding decision.
 *
 * @return bool
 */
function a11y_widget_onboarding_is_pending() {
	return 'pending' === get_option( a11y_widget_get_onboarding_option_name(), '' );
}

/**
 * Close the current-site onboarding invitation after completion or rejection.
 */
function a11y_widget_complete_onboarding() {
	delete_option( a11y_widget_get_onboarding_option_name() );
}

/**
 * Register the bundled translations.
 *
 * WordPress 6.8 reads them from the Domain Path header. WordPress 6.6 and 6.7
 * need this call, otherwise a French site shows an English widget.
 */
function a11y_widget_load_translations() {
	// phpcs:ignore PluginCheck.CodeAnalysis.DiscouragedFunctions.load_plugin_textdomainFound -- Required for the bundled catalogue on WordPress 6.6 and 6.7.
	load_plugin_textdomain( 'a11y-widget', false, dirname( plugin_basename( A11Y_WIDGET_PATH . 'a11y-widget.php' ) ) . '/languages' );
}

/**
 * Return the shared cron lifecycle service.
 *
 * @return \MOBLS\A11yWidget\Runtime\Cron_Lifecycle
 */
function a11y_widget_get_cron_lifecycle() {
	static $lifecycle = null;

	if ( null === $lifecycle ) {
		$lifecycle = new \MOBLS\A11yWidget\Runtime\Cron_Lifecycle( A11Y_WIDGET_FEEDBACK_RETENTION_HOOK );
	}

	return $lifecycle;
}

/**
 * Schedule the daily retention purge for stored feedback entries.
 */
function a11y_widget_schedule_feedback_retention_event() {
	a11y_widget_get_cron_lifecycle()->ensure_scheduled();
}

/**
 * Clear the daily retention purge from WP-Cron.
 */
function a11y_widget_unschedule_feedback_retention_event() {
	a11y_widget_get_cron_lifecycle()->clear_scheduled();
}

/**
 * Activation callback.
 *
 * Network activation deliberately updates only the current site. WordPress
 * will keep the invitation local without an expensive site-network loop.
 *
 * @param bool $network_wide Whether WordPress is network-activating the plugin.
 */
function a11y_widget_activate( $network_wide = false ) {
	unset( $network_wide );
	a11y_widget_schedule_feedback_retention_event();
	a11y_widget_mark_onboarding_pending();
}

/**
 * Deactivation callback.
 */
function a11y_widget_deactivate() {
	a11y_widget_unschedule_feedback_retention_event();
}
