<?php
/**
 * Production data, uninstall and privacy helpers.
 *
 * @package A11yWidget
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Option name for the explicit uninstall data-cleanup preference.
 *
 * @return string
 */
function a11y_widget_get_delete_data_on_uninstall_option_name() {
	return 'a11y_widget_delete_data_on_uninstall';
}

/**
 * Sanitize the explicit uninstall data-cleanup preference.
 *
 * @param mixed $value Raw option value.
 *
 * @return bool
 */
function a11y_widget_sanitize_delete_data_on_uninstall( $value ) {
	return ! empty( $value );
}

/**
 * Whether uninstall may permanently remove plugin data.
 *
 * The default deliberately preserves data until an administrator opts in.
 *
 * @return bool
 */
function a11y_widget_delete_data_on_uninstall_enabled() {
	return a11y_widget_sanitize_delete_data_on_uninstall(
		get_option( a11y_widget_get_delete_data_on_uninstall_option_name(), false )
	);
}

/**
 * Option name for the page area that public transformations may modify.
 *
 * @return string
 */
function a11y_widget_get_content_scope_option_name() {
	return 'a11y_widget_content_scope';
}

/**
 * Option name for versioned contextual scope and exemption rules.
 *
 * @return string
 */
function a11y_widget_get_scope_rules_option_name() {
	return \MOBLS\A11yWidget\Runtime\Scope_Rules::OPTION_NAME;
}

/**
 * Shared scope-rule service.
 *
 * @return \MOBLS\A11yWidget\Runtime\Scope_Rules
 */
function a11y_widget_get_scope_rules_service() {
	static $service = null;

	if ( null === $service ) {
		$service = new \MOBLS\A11yWidget\Runtime\Scope_Rules();
	}

	return $service;
}

/**
 * Sanitize contextual scope rules.
 *
 * @param mixed $value Untrusted option value.
 * @return array
 */
function a11y_widget_sanitize_scope_rules( $value ) {
	return a11y_widget_get_scope_rules_service()->sanitize( $value );
}

/**
 * Return stored contextual scope rules.
 *
 * @return array
 */
function a11y_widget_get_scope_rules() {
	return a11y_widget_sanitize_scope_rules(
		get_option( a11y_widget_get_scope_rules_option_name(), \MOBLS\A11yWidget\Runtime\Scope_Rules::defaults() )
	);
}

/**
 * Current public request context used by contextual rules.
 *
 * @return array{is_front_page:bool,is_singular:bool,object_id:int}
 */
function a11y_widget_get_scope_request_context() {
	$is_front_page = function_exists( 'is_front_page' ) && is_front_page();
	$is_singular   = function_exists( 'is_singular' ) && is_singular();
	$object_id     = function_exists( 'get_queried_object_id' ) ? (int) get_queried_object_id() : 0;

	return array(
		'is_front_page' => $is_front_page,
		'is_singular'   => $is_singular,
		'object_id'     => max( 0, $object_id ),
	);
}

/**
 * Resolve contextual rules for the current request.
 *
 * @return array{version:int,scopes:array,exemptions:array}
 */
function a11y_widget_get_resolved_scope_rules() {
	return a11y_widget_get_scope_rules_service()->resolve(
		a11y_widget_get_scope_rules(),
		a11y_widget_get_scope_request_context()
	);
}

/**
 * Select one effective custom root by context specificity.
 *
 * @param array $resolved Resolved scope rules.
 * @return array|null
 */
function a11y_widget_get_effective_scope_rule( $resolved ) {
	$scopes = isset( $resolved['scopes'] ) && is_array( $resolved['scopes'] ) ? $resolved['scopes'] : array();
	$weight = array(
		'site'       => 1,
		'front_page' => 2,
		'singular'   => 3,
	);
	$best   = null;
	$score  = 0;

	foreach ( $scopes as $scope ) {
		$type  = isset( $scope['context']['type'] ) ? (string) $scope['context']['type'] : '';
		$value = isset( $weight[ $type ] ) ? $weight[ $type ] : 0;
		if ( $value >= $score ) {
			$best  = $scope;
			$score = $value;
		}
	}

	return is_array( $best ) ? $best : null;
}

/**
 * Option name for the public widget locale setting.
 *
 * @return string
 */
function a11y_widget_get_public_locale_option_name() {
	return 'a11y_widget_public_locale';
}

/**
 * Sanitize the public widget locale setting.
 *
 * @param mixed $value Untrusted setting.
 * @return string
 */
function a11y_widget_sanitize_public_locale( $value ) {
	return \MOBLS\A11yWidget\Runtime\Public_Locale::sanitize_setting( $value );
}

/**
 * Return the stored public widget locale setting.
 *
 * @return string
 */
function a11y_widget_get_public_locale_setting() {
	return a11y_widget_sanitize_public_locale(
		get_option( a11y_widget_get_public_locale_option_name(), 'auto' )
	);
}

/**
 * Shared public-locale service.
 *
 * @return \MOBLS\A11yWidget\Runtime\Public_Locale
 */
function a11y_widget_get_public_locale_service() {
	static $service = null;

	if ( null === $service ) {
		$service = new \MOBLS\A11yWidget\Runtime\Public_Locale();
	}

	return $service;
}

/**
 * Resolve the effective public widget locale.
 *
 * @return string
 */
function a11y_widget_get_public_locale() {
	return a11y_widget_get_public_locale_service()->resolve( a11y_widget_get_public_locale_setting() );
}

/**
 * Return the supported content-scope presets.
 *
 * @return array<string, string>
 */
function a11y_widget_get_content_scope_choices() {
	return array(
		'body'                => __( 'Full page (compatibility)', 'a11y-widget' ),
		'main'                => __( 'Main element', 'a11y-widget' ),
		'[role="main"]'       => __( 'Region with main role', 'a11y-widget' ),
		'main, [role="main"]' => __( 'Main element or region with main role', 'a11y-widget' ),
	);
}

/**
 * Sanitize a content-scope preset.
 *
 * @param mixed $value Raw selector preset.
 *
 * @return string
 */
function a11y_widget_sanitize_content_scope( $value ) {
	$value   = trim( (string) $value );
	$choices = a11y_widget_get_content_scope_choices();

	return isset( $choices[ $value ] ) ? $value : 'body';
}

/**
 * Return the stored content-scope preset before runtime filters.
 *
 * @return string
 */
function a11y_widget_get_stored_content_scope() {
	return a11y_widget_sanitize_content_scope(
		get_option( a11y_widget_get_content_scope_option_name(), 'body' )
	);
}

/**
 * Return the configured content selector, filterable for custom integrations.
 *
 * @return string
 */
function a11y_widget_get_content_scope() {
	$selector = a11y_widget_get_stored_content_scope();

	/**
	 * Filter the CSS selector that scopes public page transformations.
	 *
	 * Custom selectors must be valid for document.querySelector().
	 *
	 * @param string $selector Sanitized selector preset.
	 */
	$selector = (string) apply_filters( 'a11y_widget_content_scope', $selector );

	return '' !== trim( $selector ) ? trim( $selector ) : 'body';
}

/**
 * Migrate imported configuration options to the current schema defaults.
 *
 * Schema 1 did not contain a transformation scope. Its historical behaviour
 * targeted the full document body, which must remain the migration default.
 *
 * @param int   $schema_version Imported schema version.
 * @param array $options        Imported option payload.
 *
 * @return array Migrated option payload.
 */
function a11y_widget_migrate_configuration_options( $schema_version, $options ) {
	$options = is_array( $options ) ? $options : array();

	if ( 1 === (int) $schema_version && ! array_key_exists( 'content_scope', $options ) ) {
		$options['content_scope'] = 'body';
	}

	if ( (int) $schema_version < 3 ) {
		if ( ! array_key_exists( 'scope_rules', $options ) ) {
			$options['scope_rules'] = \MOBLS\A11yWidget\Runtime\Scope_Rules::defaults();
		}
		if ( ! array_key_exists( 'public_locale', $options ) ) {
			$options['public_locale'] = 'auto';
		}
	}

	return $options;
}

/**
 * Register production-specific settings.
 */
function a11y_widget_register_production_settings() {
	register_setting(
		'a11y_widget_settings',
		a11y_widget_get_delete_data_on_uninstall_option_name(),
		array(
			'type'              => 'boolean',
			'sanitize_callback' => 'a11y_widget_sanitize_delete_data_on_uninstall',
			'default'           => false,
		)
	);

	register_setting(
		'a11y_widget_settings',
		a11y_widget_get_content_scope_option_name(),
		array(
			'type'              => 'string',
			'sanitize_callback' => 'a11y_widget_sanitize_content_scope',
			'default'           => 'body',
		)
	);

	register_setting(
		'a11y_widget_settings',
		a11y_widget_get_scope_rules_option_name(),
		array(
			'type'              => 'array',
			'sanitize_callback' => 'a11y_widget_sanitize_scope_rules',
			'default'           => \MOBLS\A11yWidget\Runtime\Scope_Rules::defaults(),
		)
	);

	register_setting(
		'a11y_widget_settings',
		a11y_widget_get_public_locale_option_name(),
		array(
			'type'              => 'string',
			'sanitize_callback' => 'a11y_widget_sanitize_public_locale',
			'default'           => 'auto',
		)
	);
}

/**
 * Return the complete literal inventory of options owned by this plugin.
 *
 * Keep this list independent from runtime option helpers: uninstall.php loads
 * without booting the plugin and must still be able to remove every option.
 *
 * @return string[]
 */
function a11y_widget_get_registered_option_names() {
	return array(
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
	);
}

/**
 * Permanently remove all options owned by the current site's plugin instance.
 *
 * On multisite this intentionally acts only on the current site. It does not
 * enumerate or switch sites, so a network uninstall remains safe and bounded.
 *
 * @return int Number of options deleted.
 */
function a11y_widget_purge_registered_options() {
	if ( ! function_exists( 'delete_option' ) ) {
		return 0;
	}

	$deleted = 0;

	foreach ( a11y_widget_get_registered_option_names() as $option_name ) {
		if ( delete_option( $option_name ) ) {
			++$deleted;
		}
	}

	return $deleted;
}

/**
 * Permanently remove feedback posts and their associated metadata.
 *
 * Deleting in bounded batches avoids loading an unbounded feedback history into
 * memory. wp_delete_post() owns the cleanup of post metadata and comments.
 *
 * @return int Number of feedback posts deleted.
 */
function a11y_widget_purge_feedback_posts() {
	if ( ! function_exists( 'get_posts' ) || ! function_exists( 'wp_delete_post' ) ) {
		return 0;
	}

	$deleted_total = 0;

	do {
		$post_ids = get_posts(
			array(
				'post_type'              => 'a11y_widget_feedback',
				'post_status'            => 'any',
				'posts_per_page'         => 100,
				'fields'                 => 'ids',
				'orderby'                => 'ID',
				'order'                  => 'ASC',
				'no_found_rows'          => true,
				'cache_results'          => false,
				'update_post_meta_cache' => false,
				'update_post_term_cache' => false,
			)
		);

		if ( ! is_array( $post_ids ) || empty( $post_ids ) ) {
			break;
		}

		$deleted_batch = 0;

		foreach ( $post_ids as $post_id ) {
			if ( wp_delete_post( (int) $post_id, true ) ) {
				++$deleted_batch;
				++$deleted_total;
			}
		}

		// Avoid an endless loop if WordPress refuses every deletion in a batch.
		if ( 0 === $deleted_batch ) {
			break;
		}
	} while ( true );

	return $deleted_total;
}

/**
 * Permanently remove all data owned by the current site's plugin instance.
 *
 * @return array<string, int> Purge counts.
 */
function a11y_widget_purge_plugin_data() {
	return array(
		'feedback_posts' => a11y_widget_purge_feedback_posts(),
		'options'        => a11y_widget_purge_registered_options(),
	);
}

/**
 * Add cautious starter text to WordPress's privacy policy guide.
 */
function a11y_widget_add_privacy_policy_content() {
	if ( ! function_exists( 'wp_add_privacy_policy_content' ) ) {
		return;
	}

	$content  = '<p>' . esc_html__( 'The widget can save display preferences in the browser\'s local storage. These preferences remain on the device and browsing profile used and are not automatically sent to the site.', 'a11y-widget' ) . '</p>';
	$content .= '<p>' . esc_html__( 'If feedback collection is enabled and a person confirms sending, the site can keep their rating, their comment, the address of the page concerned, the active profile and the list of active settings. The plugin does not log the IP address itself, but the host or other site tools may log the request.', 'a11y-widget' ) . '</p>';
	$content .= '<p>' . esc_html__( 'The feedback retention period depends on the setting chosen by the administrators. This text is a writing aid: the site operator must adapt it to its configuration, its other data processing and its privacy policy.', 'a11y-widget' ) . '</p>';

	wp_add_privacy_policy_content(
		esc_html__( 'A11y Widget', 'a11y-widget' ),
		wp_kses_post( $content )
	);
}

if ( function_exists( 'add_action' ) ) {
	add_action( 'admin_init', 'a11y_widget_register_production_settings' );
	add_action( 'admin_init', 'a11y_widget_add_privacy_policy_content', 20 );
}
