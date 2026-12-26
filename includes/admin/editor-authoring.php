<?php
/**
 * Gutenberg authoring-assistance sidebar assets.
 *
 * @package A11yWidget
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Enqueue the local, non-persistent authoring checks only in the block editor.
 */
function a11y_widget_enqueue_authoring_sidebar() {
	if ( ! current_user_can( 'edit_posts' ) ) {
		return;
	}

	$handle = 'a11y-widget-authoring';
	wp_enqueue_style(
		$handle,
		A11Y_WIDGET_URL . 'assets/editor-authoring.css',
		array( 'wp-components' ),
		a11y_widget_get_asset_version( 'assets/editor-authoring.css' )
	);
	wp_enqueue_script(
		$handle,
		A11Y_WIDGET_URL . 'assets/editor-authoring.js',
		array( 'wp-components', 'wp-data', 'wp-edit-post', 'wp-editor', 'wp-element', 'wp-i18n', 'wp-plugins' ),
		a11y_widget_get_asset_version( 'assets/editor-authoring.js' ),
		true
	);

	if ( function_exists( 'wp_set_script_translations' ) ) {
		wp_set_script_translations( $handle, 'a11y-widget', A11Y_WIDGET_PATH . 'languages' );
	}
}
add_action( 'enqueue_block_editor_assets', 'a11y_widget_enqueue_authoring_sidebar' );
