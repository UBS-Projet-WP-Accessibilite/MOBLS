<?php
/**
 * Public widget rendering, footer injection, and shortcode callbacks.
 *
 * @package A11y_Widget
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Build the widget HTML once per page render.
 *
 * @return string Rendered widget markup, or an empty string if it has already been printed.
 */
function a11y_widget_get_markup_once() {
	if ( did_action( 'a11y_widget_printed' ) ) {
		return '';
	}

	$render = static function ( $locale = '' ) {
		$a11y_widget_render_locale = is_string( $locale ) ? $locale : ''; // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedVariableFound -- Local template variable only.
		ob_start();
		include A11Y_WIDGET_PATH . 'templates/widget.php';
		return ob_get_clean();
	};

	$html = function_exists( 'a11y_widget_get_public_locale_service' )
		? a11y_widget_get_public_locale_service()->with_locale( a11y_widget_get_public_locale_setting(), $render )
		: $render();

	/**
	 * Filter: change/augment the HTML before output.
	 */
	$html = apply_filters( 'a11y_widget_markup', $html );

	do_action( 'a11y_widget_printed' );

	return (string) $html;
}

/**
 * Render the widget HTML.
 */
function a11y_widget_markup() {
	echo a11y_widget_get_markup_once(); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
}

/**
 * Auto-inject in footer unless disabled
 */
function a11y_widget_auto_inject() {
	$enable_auto = apply_filters( 'a11y_widget_enable_auto', true );
	if ( $enable_auto ) {
		a11y_widget_enqueue_assets();
		a11y_widget_markup();
	}
}

/**
 * Shortcode: [a11y_widget]
 */
function a11y_widget_shortcode() {
	a11y_widget_enqueue_assets();
	return a11y_widget_get_markup_once();
}
