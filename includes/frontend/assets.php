<?php
/**
 * Conditional public asset services and compatibility callbacks.
 *
 * @package A11y_Widget
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Return the browser preference keys that form the public v1 compatibility contract.
 *
 * @return string[]
 */
function a11y_widget_get_public_storage_keys() {
	return array(
		'a11y-widget-prefs:v1',
		'a11y-widget-launcher-pos:v1',
		'a11y-widget-panel-side:v1',
		'a11y-widget-info-dialog-pos:v1',
		'a11y-widget-profile-preset:v1',
		'a11y-widget-favorites:v1',
		'a11y-widget-active-history:v1',
		'a11y-widget-epilepsy-settings:v1',
		'a11y-widget-migraine-settings:v1',
		'a11y-widget-brightness-settings:v1',
		'a11y-widget-colorblind-settings:v1',
		'a11y-widget-braille-settings:v1',
		'a11y-widget-tts-settings:v1',
		'a11y-widget-dyslexie-settings:v1',
		'a11y-widget-reading-guide-settings:v1',
		'a11y-widget-reading-guide-summary-pos:v1',
		'a11y-widget-cursor-settings:v1',
		'a11y-widget-buttons-settings:v1',
	);
}

/**
 * Return the preference keys cleared by the explicit "erase all" action.
 *
 * Window placement is intentionally preserved: it is interface positioning,
 * not an active accessibility effect or a catalogue preference.
 *
 * @return string[]
 */
function a11y_widget_get_resettable_storage_keys() {
	return array_values(
		array_diff(
			a11y_widget_get_public_storage_keys(),
			array(
				'a11y-widget-launcher-pos:v1',
				'a11y-widget-panel-side:v1',
				'a11y-widget-info-dialog-pos:v1',
			)
		)
	);
}

/**
 * Return the translated catalogue consumed by the deferred public runtime.
 *
 * @return array<string, string>
 */
function a11y_widget_get_runtime_strings() {
	return array(
		'loading'                          => __( 'Loading the panel…', 'a11y-widget' ),
		'ready'                            => __( 'The panel is ready.', 'a11y-widget' ),
		'error'                            => __( 'The panel could not be loaded. Reload the page then try again.', 'a11y-widget' ),
		'active_summary_none'              => __( 'No active settings', 'a11y-widget' ),
		'active_summary_one'               => __( '1 active setting', 'a11y-widget' ),
		'active_summary_many'              => __( '{count} active settings', 'a11y-widget' ),
		'active_count_one'                 => __( '1 active', 'a11y-widget' ),
		'active_count_many'                => __( '{count} active', 'a11y-widget' ),
		'history_enabled'                  => __( 'Enabled', 'a11y-widget' ),
		'history_disabled'                 => __( 'Off', 'a11y-widget' ),
		'undo_last_change'                 => __( 'Undo last change: {label}', 'a11y-widget' ),
		'undo_empty'                       => __( 'No changes to undo', 'a11y-widget' ),
		'feature_enable'                   => __( 'Enable', 'a11y-widget' ),
		'feature_enabled'                  => __( 'Enabled', 'a11y-widget' ),
		'mobile_settings'                  => __( 'Settings', 'a11y-widget' ),
		'favorite_add'                     => __( 'Add to favorites', 'a11y-widget' ),
		'favorite_remove'                  => __( 'Remove from favorites', 'a11y-widget' ),
		'favorite_limit'                   => __( 'The limit of {limit} favorites has been reached.', 'a11y-widget' ),
		'favorite_action'                  => __( '{action}: {label}', 'a11y-widget' ),
		'favorite_move_up'                 => __( 'Move up', 'a11y-widget' ),
		'favorite_move_down'               => __( 'Move down', 'a11y-widget' ),
		'favorite_move_action'             => __( '{action} favorite: {label}', 'a11y-widget' ),
		'favorite_already_first'           => __( '{label} is already in first position', 'a11y-widget' ),
		'favorite_already_last'            => __( '{label} is already in last position', 'a11y-widget' ),
		'panel_side_left'                  => __( 'Left', 'a11y-widget' ),
		'panel_side_right'                 => __( 'Right', 'a11y-widget' ),
		'panel_side_left_status'           => __( 'The panel is placed on the left.', 'a11y-widget' ),
		'panel_side_right_status'          => __( 'The panel is placed on the right.', 'a11y-widget' ),
		// translators: %d is the number of help sections matching the search.
		'info_search_result_one'           => __( '%d topic found in help.', 'a11y-widget' ),
		// translators: %d is the number of help sections matching the search.
		'info_search_result_many'          => __( '%d topics found in help.', 'a11y-widget' ),
		'info_search_empty'                => __( 'No tutorial matches this search.', 'a11y-widget' ),
		'dialog_close'                     => __( 'Close', 'a11y-widget' ),
		'flash_dialog_title'               => __( 'Sudden visual change detected', 'a11y-widget' ),
		'braille_viewer_title'             => __( 'MOBLS Braille Viewer', 'a11y-widget' ),
		'braille_viewer_close'             => __( 'Close Detached Braille Viewer', 'a11y-widget' ),
		'braille_viewer_aria'              => __( 'Visual example of braille viewer', 'a11y-widget' ),
		'braille_copy'                     => __( 'Copy', 'a11y-widget' ),
		'braille_copy_aria'                => __( 'Copy braille transcription', 'a11y-widget' ),
		'braille_enlarge'                  => __( 'Enlarge', 'a11y-widget' ),
		'braille_enlarge_aria'             => __( 'Enlarge braille dots', 'a11y-widget' ),
		'braille_reduce'                   => __( 'Reduce', 'a11y-widget' ),
		'braille_reduce_aria'              => __( 'Reduce braille dots', 'a11y-widget' ),
		'braille_detach'                   => __( 'Detach', 'a11y-widget' ),
		'braille_detach_aria'              => __( 'Detach the Braille Viewer', 'a11y-widget' ),
		'tts_error'                        => __( 'Reading error', 'a11y-widget' ),
		'tts_voice_loading'                => __( 'Loading voices…', 'a11y-widget' ),
		'tts_no_text'                      => __( 'No text to read at the moment.', 'a11y-widget' ),
		'tts_unsupported'                  => __( 'Text-to-speech is not available on this browser.', 'a11y-widget' ),
		'feedback_sending'                 => __( 'Sending feedback…', 'a11y-widget' ),
		'feedback_submit_error'            => __( 'Unable to send your feedback at the moment.', 'a11y-widget' ),
		'structure_title'                  => __( 'Page structure', 'a11y-widget' ),
		'structure_refresh'                => __( 'Refresh', 'a11y-widget' ),
		'structure_landmarks'              => __( 'Landmarks', 'a11y-widget' ),
		'structure_headings'               => __( 'Headings', 'a11y-widget' ),
		'structure_heading_one'            => __( 'heading', 'a11y-widget' ),
		'structure_heading_many'           => __( 'headings', 'a11y-widget' ),
		'structure_landmark_one'           => __( 'page landmark', 'a11y-widget' ),
		'structure_landmark_many'          => __( 'landmarks', 'a11y-widget' ),
		'structure_heading_untitled'       => __( 'Untitled heading', 'a11y-widget' ),
		'structure_landmark_main'          => __( 'Main content', 'a11y-widget' ),
		'structure_landmark_navigation'    => __( 'Navigation', 'a11y-widget' ),
		'structure_landmark_banner'        => __( 'Header', 'a11y-widget' ),
		'structure_landmark_contentinfo'   => __( 'Footer', 'a11y-widget' ),
		'structure_landmark_complementary' => __( 'Complementary content', 'a11y-widget' ),
		'structure_landmark_search'        => __( 'Search area', 'a11y-widget' ),
		'structure_landmark_form'          => __( 'Form', 'a11y-widget' ),
		'structure_landmark_generic'       => __( 'Landmark', 'a11y-widget' ),
		'structure_summary_label'          => __( 'Structure summary', 'a11y-widget' ),
		'structure_summary'                => __( '{label}: {headings_count} {headings_word}, {landmarks_count} {landmarks_word}.', 'a11y-widget' ),
		'structure_empty_landmarks'        => __( 'No main landmarks found on the page.', 'a11y-widget' ),
		'structure_empty_headings'         => __( 'No headings found in the page content.', 'a11y-widget' ),
		'structure_go'                     => __( 'Go', 'a11y-widget' ),
		'structure_level'                  => __( '{label} {level}', 'a11y-widget' ),
		'structure_level_label'            => __( 'Level', 'a11y-widget' ),
		'glossary_title'                   => __( 'Dictionary/glossary', 'a11y-widget' ),
		'glossary_search_label'            => __( 'Term to search', 'a11y-widget' ),
		'glossary_use_selection'           => __( 'Use selection', 'a11y-widget' ),
		'glossary_clear'                   => __( 'Clear', 'a11y-widget' ),
		'glossary_builtin'                 => __( 'Built-in glossary', 'a11y-widget' ),
		'glossary_page_terms'              => __( 'Terms found on the page', 'a11y-widget' ),
		'glossary_empty'                   => __( 'No matching terms yet.', 'a11y-widget' ),
		'glossary_results_updated'         => __( 'Glossary results updated.', 'a11y-widget' ),
		'glossary_no_selection'            => __( 'Select a word on the page, then try again.', 'a11y-widget' ),
	);
}

/**
 * Whether the current request is expected to render the public widget.
 *
 * @return bool
 */
function a11y_widget_should_load_assets() {
	if ( is_admin() ) {
		return false;
	}

	return a11y_widget_get_render_intent()->should_enqueue();
}

/**
 * Return the shared frontend render-intent service.
 *
 * @return \MOBLS\A11yWidget\Runtime\Render_Intent
 */
function a11y_widget_get_render_intent() {
	static $intent = null;

	if ( null === $intent ) {
		$intent = new \MOBLS\A11yWidget\Runtime\Render_Intent(
			static function () {
				return ! empty( $GLOBALS['a11y_widget_force_assets'] ) || (bool) apply_filters( 'a11y_widget_enable_auto', true );
			},
			static function () {
				if ( ! is_singular() ) {
					return '';
				}

				$post = get_post();
				return $post instanceof WP_Post ? (string) $post->post_content : '';
			},
			static function ( $load, $context ) {
				/**
				 * Filter whether the public widget assets should be loaded for this request.
				 *
				 * @param bool  $load    Whether assets should be loaded.
				 * @param array $context Detection details for integrations and builders.
				 */
				return (bool) apply_filters( 'a11y_widget_should_load_assets', $load, $context );
			}
		);
	}

	return $intent;
}

/**
 * Return the shared frontend asset service.
 *
 * @return \MOBLS\A11yWidget\Runtime\Frontend_Assets
 */
function a11y_widget_get_frontend_assets() {
	static $assets = null;

	if ( null === $assets ) {
		$core_relative_path = file_exists( A11Y_WIDGET_PATH . 'assets/widget-core.js' )
			? 'assets/widget-core.js'
			: 'src/js/entry.mjs';
		$manifest           = new \MOBLS\A11yWidget\Runtime\Asset_Manifest(
			A11Y_WIDGET_URL,
			A11Y_WIDGET_PATH,
			A11Y_WIDGET_VERSION,
			'assets/widget.css',
			$core_relative_path
		);
		$assets             = new \MOBLS\A11yWidget\Runtime\Frontend_Assets( $manifest, a11y_widget_get_render_intent() );
	}

	return $assets;
}

/**
 * Add the administrator-defined visual variables after the public stylesheet.
 */
function a11y_widget_enqueue_visual_theme_css() {
	if ( ! function_exists( 'a11y_widget_get_visual_theme_inline_css' ) ) {
		return;
	}

	$visual_theme_css = a11y_widget_get_visual_theme_inline_css();

	if ( '' !== trim( $visual_theme_css ) ) {
		wp_add_inline_style( 'a11y-widget', $visual_theme_css );
	}
}

/**
 * Register and enqueue the public widget assets explicitly.
 *
 * Builders that render the shortcode outside post content can call this function
 * before `wp_head` to avoid late styles.
 */
function a11y_widget_enqueue_assets() {
	$GLOBALS['a11y_widget_force_assets'] = true;
	a11y_widget_get_frontend_assets()->maybe_enqueue();
	a11y_widget_enqueue_visual_theme_css();
}

/**
 * Backward-compatible alias for integrations that called the former enqueue callback.
 */
function a11y_widget_enqueue() {
	a11y_widget_enqueue_assets();
}

/**
 * Enqueue public assets only on requests that will render the widget.
 */
function a11y_widget_maybe_enqueue_assets() {
	a11y_widget_get_frontend_assets()->maybe_enqueue();

	if ( wp_style_is( 'a11y-widget', 'enqueued' ) ) {
		a11y_widget_enqueue_visual_theme_css();
	}
}
