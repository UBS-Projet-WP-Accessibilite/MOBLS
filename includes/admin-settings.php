<?php
/**
 * Administration settings for the accessibility widget.
 *
 * @package A11yWidget
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Normalize a list of feature slugs.
 *
 * @param mixed $items Slugs to sanitize.
 *
 * @return string[]
 */
if ( ! function_exists( 'a11y_widget_normalize_feature_slugs' ) ) {
	/**
	 * Normalize feature slugs while preserving their first occurrence order.
	 *
	 * @param mixed $items Slugs to sanitize.
	 * @return string[]
	 */
	function a11y_widget_normalize_feature_slugs( $items ) {
		if ( ! is_array( $items ) ) {
			$items = array( $items );
		}

		$normalized = array();

		foreach ( $items as $slug ) {
			$slug = sanitize_key( $slug );

			if ( '' === $slug ) {
				continue;
			}

			$normalized[ $slug ] = true;
		}

		return array_keys( $normalized );
	}
}

/**
 * Option name helper for disabled features.
 *
 * @return string
 */
function a11y_widget_get_disabled_features_option_name() {
	return 'a11y_widget_disabled_features';
}

/**
 * Option name helper for the "force all features" toggle.
 *
 * @return string
 */
function a11y_widget_get_force_all_features_option_name() {
	return 'a11y_widget_force_all_features';
}

/**
 * Option name helper for the custom feature layout.
 *
 * @return string
 */
function a11y_widget_get_feature_layout_option_name() {
	return 'a11y_widget_feature_layout';
}

/**
 * Option name helper for the custom sub-feature layout.
 *
 * @return string
 */
function a11y_widget_get_subfeature_layout_option_name() {
	return 'a11y_widget_subfeature_layout';
}

/**
 * Option name helper for the custom section order.
 *
 * @return string
 */
function a11y_widget_get_section_order_option_name() {
	return 'a11y_widget_section_order';
}

/**
 * Option name helper for the launcher logo scale.
 *
 * @return string
 */
function a11y_widget_get_launcher_logo_scale_option_name() {
	return 'a11y_widget_launcher_logo_scale';
}

/**
 * Option name helper for configurable profile presets.
 *
 * @return string
 */
function a11y_widget_get_profile_presets_option_name() {
	return 'a11y_widget_profile_presets';
}

/**
 * Feature choices that can be composed into admin-configurable comfort profiles.
 *
 * @return array<string, array<string, string>>
 */
function a11y_widget_get_profile_feature_choices() {
	return array(
		'luminosite-reglages'             => array(
			'label' => __( 'Brightness and contrast', 'a11y-widget' ),
			'group' => __( 'Vision', 'a11y-widget' ),
		),
		'vision-migraine'                 => array(
			'label' => __( 'Visual comfort', 'a11y-widget' ),
			'group' => __( 'Vision', 'a11y-widget' ),
		),
		'vision-daltonisme-deuteranopie'  => array(
			'label' => __( 'Color blindness: deuteranopia', 'a11y-widget' ),
			'group' => __( 'Vision', 'a11y-widget' ),
		),
		'vision-daltonisme-protanopie'    => array(
			'label' => __( 'Color blindness: protanopia', 'a11y-widget' ),
			'group' => __( 'Vision', 'a11y-widget' ),
		),
		'vision-daltonisme-tritanopie'    => array(
			'label' => __( 'Color blindness: tritanopia', 'a11y-widget' ),
			'group' => __( 'Vision', 'a11y-widget' ),
		),
		'cognitif-reading-guide'          => array(
			'label' => __( 'Reading guide and structure', 'a11y-widget' ),
			'group' => __( 'Reading', 'a11y-widget' ),
		),
		'cognitif-dyslexie'               => array(
			'label' => __( 'Reading layout and highlighting', 'a11y-widget' ),
			'group' => __( 'Reading', 'a11y-widget' ),
		),
		'lecture-texte-seul'              => array(
			'label' => __( 'Text only mode', 'a11y-widget' ),
			'group' => __( 'Reading', 'a11y-widget' ),
		),
		'lecture-structure-page'          => array(
			'label' => __( 'Page structure', 'a11y-widget' ),
			'group' => __( 'Reading', 'a11y-widget' ),
		),
		'lecture-masquer-images'          => array(
			'label' => __( 'Hide images', 'a11y-widget' ),
			'group' => __( 'Reading', 'a11y-widget' ),
		),
		'cognitif-dictionnaire-glossaire' => array(
			'label' => __( 'Dictionary/glossary', 'a11y-widget' ),
			'group' => __( 'Cognitive', 'a11y-widget' ),
		),
		'cognitif-reduire-distractions'   => array(
			'label' => __( 'Reduce distractions', 'a11y-widget' ),
			'group' => __( 'Cognitive', 'a11y-widget' ),
		),
		'moteur-boutons'                  => array(
			'label' => __( 'More visible buttons', 'a11y-widget' ),
			'group' => __( 'Engine', 'a11y-widget' ),
		),
		'moteur-curseur'                  => array(
			'label' => __( 'Custom cursor', 'a11y-widget' ),
			'group' => __( 'Engine', 'a11y-widget' ),
		),
		'epilepsie-protection'            => array(
			'label' => __( 'Reduction of visual triggers', 'a11y-widget' ),
			'group' => __( 'Movement', 'a11y-widget' ),
		),
		'audition-text-to-speech'         => array(
			'label' => __( 'Reading aloud', 'a11y-widget' ),
			'group' => __( 'Audio/video', 'a11y-widget' ),
		),
		'braille-contracte'               => array(
			'label' => __( 'Contracted visual braille', 'a11y-widget' ),
			'group' => __( 'Visual Braille', 'a11y-widget' ),
		),
		'braille-decontracte'             => array(
			'label' => __( 'Uncontracted visual braille', 'a11y-widget' ),
			'group' => __( 'Visual Braille', 'a11y-widget' ),
		),
	);
}

/**
 * Default configurable comfort profiles.
 *
 * @return array<string, array<string, mixed>>
 */
function a11y_widget_get_profile_preset_defaults() {
	return array(
		'reading' => array(
			'enabled'  => true,
			'label'    => __( 'Comfortable reading', 'a11y-widget' ),
			'hint'     => __( 'Reading guide, spacing, patterns and comfort audio playback.', 'a11y-widget' ),
			'features' => array( 'cognitif-reading-guide', 'cognitif-dyslexie', 'audition-text-to-speech' ),
		),
		'visual'  => array(
			'enabled'  => true,
			'label'    => __( 'Enhanced contrast', 'a11y-widget' ),
			'hint'     => __( 'Brightness, contrast and visual attenuation as a starting point.', 'a11y-widget' ),
			'features' => array( 'luminosite-reglages', 'vision-migraine' ),
		),
		'focus'   => array(
			'enabled'  => true,
			'label'    => __( 'Concentration', 'a11y-widget' ),
			'hint'     => __( 'Reduces distractions and helps with reading tracking.', 'a11y-widget' ),
			'features' => array( 'cognitif-reading-guide', 'cognitif-reduire-distractions' ),
		),
		'text'    => array(
			'enabled'  => true,
			'label'    => __( 'Text only', 'a11y-widget' ),
			'hint'     => __( 'Page refocused on the text, with images and media hidden.', 'a11y-widget' ),
			'features' => array( 'lecture-texte-seul', 'lecture-masquer-images', 'cognitif-reduire-distractions' ),
		),
		'motor'   => array(
			'enabled'  => true,
			'label'    => __( 'Easy navigation', 'a11y-widget' ),
			'hint'     => __( 'More visible buttons and reinforced slider.', 'a11y-widget' ),
			'features' => array( 'moteur-boutons', 'moteur-curseur' ),
		),
		'safety'  => array(
			'enabled'  => true,
			'label'    => __( 'Visual security', 'a11y-widget' ),
			'hint'     => __( 'Reduced animations, automatic videos and potential visual triggers.', 'a11y-widget' ),
			'features' => array( 'epilepsie-protection' ),
		),
	);
}

/**
 * Sanitize configurable comfort profiles.
 *
 * @param mixed $input Raw option value.
 *
 * @return array<string, array<string, mixed>>
 */
function a11y_widget_sanitize_profile_presets( $input ) {
	$defaults        = a11y_widget_get_profile_preset_defaults();
	$feature_choices = a11y_widget_get_profile_feature_choices();
	$allowed_slugs   = array_keys( $feature_choices );

	if ( ! is_array( $input ) ) {
		$input = array();
	}

	$profiles         = array();
	$enabled_profiles = 0;

	foreach ( $defaults as $profile_key => $default_profile ) {
		$raw_profile = isset( $input[ $profile_key ] ) && is_array( $input[ $profile_key ] )
			? $input[ $profile_key ]
			: array();

		$label = isset( $raw_profile['label'] ) ? sanitize_text_field( (string) $raw_profile['label'] ) : '';
		$hint  = isset( $raw_profile['hint'] ) ? sanitize_textarea_field( (string) $raw_profile['hint'] ) : '';

		if ( '' === trim( $label ) ) {
			$label = isset( $default_profile['label'] ) ? (string) $default_profile['label'] : $profile_key;
		}

		if ( '' === trim( $hint ) ) {
			$hint = isset( $default_profile['hint'] ) ? (string) $default_profile['hint'] : '';
		}

		$features = isset( $raw_profile['features'] ) ? $raw_profile['features'] : array();

		if ( is_string( $features ) ) {
			$features = preg_split( '/,/', $features );
		}

		if ( ! is_array( $features ) ) {
			$features = array();
		}

		$features = array_values( array_intersect( a11y_widget_normalize_feature_slugs( $features ), $allowed_slugs ) );

		if ( empty( $features ) ) {
			$features = isset( $default_profile['features'] ) && is_array( $default_profile['features'] )
				? array_values( array_intersect( a11y_widget_normalize_feature_slugs( $default_profile['features'] ), $allowed_slugs ) )
				: array();
		}

		$enabled = ! empty( $raw_profile['enabled'] );

		if ( $enabled ) {
			++$enabled_profiles;
		}

		$profiles[ $profile_key ] = array(
			'enabled'  => $enabled,
			'label'    => $label,
			'hint'     => $hint,
			'features' => $features,
		);
	}

	if ( 0 === $enabled_profiles && isset( $profiles['reading'] ) ) {
		$profiles['reading']['enabled'] = true;
	}

	return $profiles;
}

/**
 * Retrieve configured comfort profiles.
 *
 * @return array<string, array<string, mixed>>
 */
function a11y_widget_get_profile_presets() {
	return a11y_widget_sanitize_profile_presets(
		get_option(
			a11y_widget_get_profile_presets_option_name(),
			a11y_widget_get_profile_preset_defaults()
		)
	);
}

/**
 * Retrieve profiles exposed to the public widget.
 *
 * @return array<int, array<string, mixed>>
 */
function a11y_widget_get_enabled_profile_presets() {
	$profiles = array();

	foreach ( a11y_widget_get_profile_presets() as $profile_key => $profile ) {
		if ( empty( $profile['enabled'] ) ) {
			continue;
		}

		$profiles[] = array(
			'key'      => sanitize_key( (string) $profile_key ),
			'label'    => isset( $profile['label'] ) ? (string) $profile['label'] : '',
			'hint'     => isset( $profile['hint'] ) ? (string) $profile['hint'] : '',
			'features' => isset( $profile['features'] ) && is_array( $profile['features'] )
				? a11y_widget_normalize_feature_slugs( $profile['features'] )
				: array(),
		);
	}

	return $profiles;
}

/**
 * Default scale applied to the launcher logo preview.
 *
 * @return float
 */
function a11y_widget_get_launcher_logo_scale_default() {
	return 1.0;
}

/**
 * Sanitize the multiplier applied to the launcher logo preview.
 *
 * @param mixed $value Raw input value.
 *
 * @return float
 */
function a11y_widget_sanitize_launcher_logo_scale( $value ) {
	if ( is_array( $value ) ) {
		$value = reset( $value );
	}

	if ( is_scalar( $value ) ) {
		$value = (string) $value;
	} else {
		$value = '';
	}

	$normalized = str_replace( ',', '.', trim( $value ) );

	if ( '' !== $normalized ) {
		$normalized = rtrim( rtrim( $normalized, '0' ), '.' );
	}

	$allowed = array(
		'1'   => 1.0,
		'1.5' => 1.5,
		'2'   => 2.0,
		'3'   => 3.0,
		'5'   => 5.0,
	);

	if ( isset( $allowed[ $normalized ] ) ) {
		return $allowed[ $normalized ];
	}

	return $allowed['1'];
}

/**
 * Retrieve the sanitized launcher logo scale value.
 *
 * @return float
 */
function a11y_widget_get_launcher_logo_scale() {
	$option = get_option(
		a11y_widget_get_launcher_logo_scale_option_name(),
		a11y_widget_get_launcher_logo_scale_default()
	);

	return a11y_widget_sanitize_launcher_logo_scale( $option );
}

/**
 * Default heading levels used by the reading guide summary.
 *
 * @return string[]
 */
function a11y_widget_get_reading_guide_heading_levels_default() {
	return array( 'h2', 'h3' );
}

/**
 * Option name helper for the reading guide heading levels.
 *
 * @return string
 */
function a11y_widget_get_reading_guide_heading_levels_option_name() {
	return 'a11y_widget_reading_guide_heading_levels';
}

/**
 * Sanitize the heading levels stored for the reading guide summary.
 *
 * @param mixed $input Raw input.
 *
 * @return string[]
 */
function a11y_widget_sanitize_heading_levels( $input ) {
	if ( null === $input ) {
		return a11y_widget_get_reading_guide_heading_levels_default();
	}

	if ( is_string( $input ) ) {
		$input = preg_split( '/,/', $input );
	}

	if ( ! is_array( $input ) ) {
		$input = array();
	}

	$valid     = array( 'h1', 'h2', 'h3', 'h4', 'h5', 'h6' );
	$sanitized = array();

	foreach ( $input as $value ) {
		if ( is_array( $value ) ) {
			continue;
		}

		$value = strtolower( sanitize_key( $value ) );

		if ( in_array( $value, $valid, true ) ) {
			$sanitized[ $value ] = true;
		}
	}

	$levels = array();

	foreach ( $valid as $heading ) {
		if ( isset( $sanitized[ $heading ] ) ) {
			$levels[] = $heading;
		}
	}

	if ( empty( $levels ) ) {
		return a11y_widget_get_reading_guide_heading_levels_default();
	}

	return $levels;
}

/**
 * Retrieve the sanitized list of heading levels for the reading guide summary.
 *
 * @return string[]
 */
function a11y_widget_get_reading_guide_heading_levels() {
	$stored = get_option(
		a11y_widget_get_reading_guide_heading_levels_option_name(),
		a11y_widget_get_reading_guide_heading_levels_default()
	);

	return a11y_widget_sanitize_heading_levels( $stored );
}

/**
 * Build the CSS selector used to target headings for the reading guide summary.
 *
 * @return string
 */
function a11y_widget_get_reading_guide_heading_selector() {
	$levels = a11y_widget_get_reading_guide_heading_levels();

	if ( empty( $levels ) ) {
		$levels = a11y_widget_get_reading_guide_heading_levels_default();
	}

	$selectors = array();

	foreach ( $levels as $level ) {
		$selectors[] = 'main ' . $level;
	}

	return implode( ', ', $selectors );
}

/**
 * Default CSS selectors used to apply syllable separation.
 *
 * @return string
 */
function a11y_widget_get_reading_guide_syllable_selector_default() {
	return 'main p, main li';
}

/**
 * Option name helper for the reading guide syllable selector list.
 *
 * @return string
 */
function a11y_widget_get_reading_guide_syllable_selector_option_name() {
	return 'a11y_widget_reading_guide_syllable_selectors';
}

/**
 * Sanitize the CSS selectors stored for syllable separation.
 *
 * @param mixed $input Raw input.
 *
 * @return string
 */
function a11y_widget_sanitize_syllable_selectors( $input ) {
	if ( null === $input ) {
		return a11y_widget_get_reading_guide_syllable_selector_default();
	}

	if ( is_array( $input ) ) {
		$parts = $input;
	} else {
		$parts = preg_split( '/,/', (string) $input );
	}

	if ( ! is_array( $parts ) ) {
		return a11y_widget_get_reading_guide_syllable_selector_default();
	}

	$unique  = array();
	$ordered = array();

	foreach ( $parts as $selector ) {
		if ( is_array( $selector ) ) {
			continue;
		}

		$selector = trim( (string) $selector );

		if ( '' === $selector || isset( $unique[ $selector ] ) ) {
			continue;
		}

		$unique[ $selector ] = true;
		$ordered[]           = $selector;
	}

	if ( empty( $ordered ) ) {
		return a11y_widget_get_reading_guide_syllable_selector_default();
	}

	return implode( ', ', $ordered );
}

/**
 * Retrieve the sanitized CSS selectors used for syllable separation.
 *
 * @return string
 */
function a11y_widget_get_reading_guide_syllable_selector() {
	$stored = get_option(
		a11y_widget_get_reading_guide_syllable_selector_option_name(),
		a11y_widget_get_reading_guide_syllable_selector_default()
	);

	return a11y_widget_sanitize_syllable_selectors( $stored );
}

/**
 * Retrieve the list of disabled features stored in the database.
 *
 * @return string[]
 */
function a11y_widget_get_disabled_features() {
	$stored = get_option( a11y_widget_get_disabled_features_option_name(), array() );

	if ( empty( $stored ) ) {
		return array();
	}

	return a11y_widget_normalize_feature_slugs( $stored );
}

/**
 * Determine if all features should be displayed, regardless of customization.
 *
 * @return bool
 */
function a11y_widget_force_all_features_enabled() {
	return (bool) get_option( a11y_widget_get_force_all_features_option_name(), false );
}

/**
 * Retrieve the stored feature layout with sanitized slugs.
 *
 * @return array<string, string[]>
 */
function a11y_widget_get_feature_layout() {
	$layout = get_option( a11y_widget_get_feature_layout_option_name(), array() );

	return a11y_widget_sanitize_feature_layout( $layout );
}

/**
 * Retrieve the stored sub-feature layout with sanitized slugs.
 *
 * @return array<string, string[]>
 */
function a11y_widget_get_subfeature_layout() {
	$layout = get_option( a11y_widget_get_subfeature_layout_option_name(), array() );

	return a11y_widget_sanitize_subfeature_layout( $layout );
}

/**
 * Retrieve the stored section order.
 *
 * @return string[]
 */
function a11y_widget_get_section_order() {
	$order = get_option( a11y_widget_get_section_order_option_name(), array() );

	return a11y_widget_sanitize_section_order( $order );
}

/**
 * Sanitize disabled features before saving the option.
 *
 * @param mixed $input Raw input.
 *
 * @return string[]
 */
function a11y_widget_sanitize_disabled_features( $input ) {
	if ( null === $input ) {
		return array();
	}

	return a11y_widget_normalize_feature_slugs( $input );
}

/**
 * Sanitize the "force all features" option.
 *
 * @param mixed $input Raw input value.
 *
 * @return bool
 */
function a11y_widget_sanitize_force_all_features( $input ) {
	return ! empty( $input );
}

/**
 * Sanitize the custom feature layout option.
 *
 * @param mixed $input Raw input.
 *
 * @return array<string, string[]>
 */
function a11y_widget_sanitize_feature_layout( $input ) {
	if ( ! is_array( $input ) ) {
		return array();
	}

	$layout = array();

	foreach ( $input as $section_slug => $children ) {
		$section_slug = sanitize_title( $section_slug );

		if ( '' === $section_slug ) {
			continue;
		}

		if ( is_string( $children ) ) {
			$children = preg_split( '/,/', $children );
		}

		if ( ! is_array( $children ) ) {
			continue;
		}

		$child_lookup = array();

		foreach ( $children as $child_slug ) {
			if ( is_array( $child_slug ) ) {
				continue;
			}

			$child_slug = sanitize_key( $child_slug );

			if ( '' === $child_slug ) {
				continue;
			}

			$child_lookup[ $child_slug ] = true;
		}

		$layout[ $section_slug ] = array_keys( $child_lookup );
	}

	return $layout;
}

/**
 * Sanitize the custom sub-feature layout option.
 *
 * @param mixed $input Raw input.
 *
 * @return array<string, string[]>
 */
function a11y_widget_sanitize_subfeature_layout( $input ) {
	if ( ! is_array( $input ) ) {
		return array();
	}

	$layout = array();

	foreach ( $input as $feature_slug => $children ) {
		$feature_slug = sanitize_key( $feature_slug );

		if ( '' === $feature_slug ) {
			continue;
		}

		if ( is_string( $children ) ) {
			$children = preg_split( '/,/', $children );
		}

		if ( ! is_array( $children ) ) {
			continue;
		}

		$child_lookup = array();

		foreach ( $children as $child_slug ) {
			if ( is_array( $child_slug ) ) {
				continue;
			}

			$child_slug = sanitize_key( $child_slug );

			if ( '' === $child_slug ) {
				continue;
			}

			$child_lookup[ $child_slug ] = true;
		}

		$layout[ $feature_slug ] = array_keys( $child_lookup );
	}

	return $layout;
}

/**
 * Sanitize the custom section order option.
 *
 * @param mixed $input Raw input.
 *
 * @return string[]
 */
function a11y_widget_sanitize_section_order( $input ) {
	if ( null === $input ) {
		return array();
	}

	if ( is_string( $input ) ) {
		$input = preg_split( '/,/', $input );
	}

	if ( ! is_array( $input ) ) {
		return array();
	}

	$order = array();

	foreach ( $input as $slug ) {
		if ( is_array( $slug ) ) {
			continue;
		}

		$slug = sanitize_title( $slug );

		if ( '' === $slug || isset( $order[ $slug ] ) ) {
			continue;
		}

		$order[ $slug ] = true;
	}

	return array_keys( $order );
}

/**
 * Register plugin settings used by the admin screen.
 */
function a11y_widget_register_settings() {
	register_setting(
		'a11y_widget_settings',
		a11y_widget_get_disabled_features_option_name(),
		array(
			'type'              => 'array',
			'sanitize_callback' => 'a11y_widget_sanitize_disabled_features',
			'default'           => array(),
		)
	);

	register_setting(
		'a11y_widget_settings',
		a11y_widget_get_force_all_features_option_name(),
		array(
			'type'              => 'boolean',
			'sanitize_callback' => 'a11y_widget_sanitize_force_all_features',
			'default'           => true,
		)
	);

	register_setting(
		'a11y_widget_settings',
		a11y_widget_get_feature_layout_option_name(),
		array(
			'type'              => 'array',
			'sanitize_callback' => 'a11y_widget_sanitize_feature_layout',
			'default'           => array(),
		)
	);

	register_setting(
		'a11y_widget_settings',
		a11y_widget_get_subfeature_layout_option_name(),
		array(
			'type'              => 'array',
			'sanitize_callback' => 'a11y_widget_sanitize_subfeature_layout',
			'default'           => array(),
		)
	);

	register_setting(
		'a11y_widget_settings',
		a11y_widget_get_section_order_option_name(),
		array(
			'type'              => 'array',
			'sanitize_callback' => 'a11y_widget_sanitize_section_order',
			'default'           => array(),
		)
	);

	register_setting(
		'a11y_widget_settings',
		a11y_widget_get_launcher_logo_option_name(),
		array(
			'type'              => 'string',
			'sanitize_callback' => 'a11y_widget_sanitize_launcher_logo',
			'default'           => a11y_widget_get_launcher_logo_default(),
		)
	);

	register_setting(
		'a11y_widget_settings',
		a11y_widget_get_launcher_logo_scale_option_name(),
		array(
			'type'              => 'number',
			'sanitize_callback' => 'a11y_widget_sanitize_launcher_logo_scale',
			'default'           => a11y_widget_get_launcher_logo_scale_default(),
		)
	);

	register_setting(
		'a11y_widget_settings',
		a11y_widget_get_background_mode_option_name(),
		array(
			'type'              => 'string',
			'sanitize_callback' => 'a11y_widget_sanitize_background_mode',
			'default'           => a11y_widget_get_background_mode_default(),
		)
	);

	register_setting(
		'a11y_widget_settings',
		a11y_widget_get_reading_guide_heading_levels_option_name(),
		array(
			'type'              => 'array',
			'sanitize_callback' => 'a11y_widget_sanitize_heading_levels',
			'default'           => a11y_widget_get_reading_guide_heading_levels_default(),
		)
	);

	register_setting(
		'a11y_widget_settings',
		a11y_widget_get_reading_guide_syllable_selector_option_name(),
		array(
			'type'              => 'string',
			'sanitize_callback' => 'a11y_widget_sanitize_syllable_selectors',
			'default'           => a11y_widget_get_reading_guide_syllable_selector_default(),
		)
	);

	register_setting(
		'a11y_widget_settings',
		a11y_widget_get_visual_options_option_name(),
		array(
			'type'              => 'array',
			'sanitize_callback' => 'a11y_widget_sanitize_visual_options',
			'default'           => a11y_widget_get_visual_options_default(),
		)
	);

	register_setting(
		'a11y_widget_settings',
		a11y_widget_get_accessibility_statement_option_name(),
		array(
			'type'              => 'array',
			'sanitize_callback' => 'a11y_widget_sanitize_accessibility_statement_options',
			'default'           => a11y_widget_get_accessibility_statement_default(),
		)
	);

	register_setting(
		'a11y_widget_settings',
		a11y_widget_get_feedback_collection_option_name(),
		array(
			'type'              => 'boolean',
			'sanitize_callback' => 'a11y_widget_sanitize_feedback_collection_enabled',
			'default'           => false,
		)
	);

	register_setting(
		'a11y_widget_settings',
		a11y_widget_get_feedback_retention_option_name(),
		array(
			'type'              => 'string',
			'sanitize_callback' => 'a11y_widget_sanitize_feedback_retention_days',
			'default'           => '90',
		)
	);

	register_setting(
		'a11y_widget_profile_settings',
		a11y_widget_get_profile_presets_option_name(),
		array(
			'type'              => 'array',
			'sanitize_callback' => 'a11y_widget_sanitize_profile_presets',
			'default'           => a11y_widget_get_profile_preset_defaults(),
		)
	);

	register_setting(
		'a11y_widget_audit_settings',
		a11y_widget_get_accessibility_statement_option_name(),
		array(
			'type'              => 'array',
			'sanitize_callback' => 'a11y_widget_sanitize_accessibility_statement_options',
			'default'           => a11y_widget_get_accessibility_statement_default(),
		)
	);
}
add_action( 'admin_init', 'a11y_widget_register_settings' );

/**
 * Configuration export schema identifier.
 *
 * @return string
 */
function a11y_widget_get_configuration_export_schema() {
	return 'mobls/a11y-widget-configuration';
}

/**
 * Configuration export schema version.
 *
 * @return int
 */
function a11y_widget_get_configuration_export_schema_version() {
	return 3;
}

/**
 * Configuration options that may be exported and imported.
 *
 * Retours utilisateurs, notes de retour, critères RGAA_Audit et anomalies restent hors
 * périmètre : cette liste ne concerne que la configuration du widget.
 *
 * @return array<string, array<string, mixed>>
 */
function a11y_widget_get_configuration_option_definitions() {
	return array(
		'disabled_features'               => array(
			'option'   => a11y_widget_get_disabled_features_option_name(),
			'get'      => 'a11y_widget_get_disabled_features',
			'sanitize' => 'a11y_widget_sanitize_disabled_features',
		),
		'force_all_features'              => array(
			'option'   => a11y_widget_get_force_all_features_option_name(),
			'get'      => 'a11y_widget_force_all_features_enabled',
			'sanitize' => 'a11y_widget_sanitize_force_all_features',
		),
		'feature_layout'                  => array(
			'option'   => a11y_widget_get_feature_layout_option_name(),
			'get'      => 'a11y_widget_get_feature_layout',
			'sanitize' => 'a11y_widget_sanitize_feature_layout',
		),
		'subfeature_layout'               => array(
			'option'   => a11y_widget_get_subfeature_layout_option_name(),
			'get'      => 'a11y_widget_get_subfeature_layout',
			'sanitize' => 'a11y_widget_sanitize_subfeature_layout',
		),
		'section_order'                   => array(
			'option'   => a11y_widget_get_section_order_option_name(),
			'get'      => 'a11y_widget_get_section_order',
			'sanitize' => 'a11y_widget_sanitize_section_order',
		),
		'launcher_logo'                   => array(
			'option'   => a11y_widget_get_launcher_logo_option_name(),
			'get'      => 'a11y_widget_get_launcher_logo',
			'sanitize' => 'a11y_widget_sanitize_launcher_logo',
		),
		'launcher_logo_scale'             => array(
			'option'   => a11y_widget_get_launcher_logo_scale_option_name(),
			'get'      => 'a11y_widget_get_launcher_logo_scale',
			'sanitize' => 'a11y_widget_sanitize_launcher_logo_scale',
		),
		'background_mode'                 => array(
			'option'   => a11y_widget_get_background_mode_option_name(),
			'get'      => 'a11y_widget_get_background_mode',
			'sanitize' => 'a11y_widget_sanitize_background_mode',
		),
		'reading_guide_heading_levels'    => array(
			'option'   => a11y_widget_get_reading_guide_heading_levels_option_name(),
			'get'      => 'a11y_widget_get_reading_guide_heading_levels',
			'sanitize' => 'a11y_widget_sanitize_heading_levels',
		),
		'reading_guide_syllable_selector' => array(
			'option'   => a11y_widget_get_reading_guide_syllable_selector_option_name(),
			'get'      => 'a11y_widget_get_reading_guide_syllable_selector',
			'sanitize' => 'a11y_widget_sanitize_syllable_selectors',
		),
		'visual_options'                  => array(
			'option'   => a11y_widget_get_visual_options_option_name(),
			'get'      => 'a11y_widget_get_visual_options',
			'sanitize' => 'a11y_widget_sanitize_visual_options',
		),
		'profile_presets'                 => array(
			'option'   => a11y_widget_get_profile_presets_option_name(),
			'get'      => 'a11y_widget_get_profile_presets',
			'sanitize' => 'a11y_widget_sanitize_profile_presets',
		),
		'accessibility_statement'         => array(
			'option'   => a11y_widget_get_accessibility_statement_option_name(),
			'get'      => 'a11y_widget_get_configuration_accessibility_statement_options',
			'sanitize' => 'a11y_widget_sanitize_configuration_accessibility_statement_options',
		),
		'content_scope'                   => array(
			'option'   => a11y_widget_get_content_scope_option_name(),
			'get'      => 'a11y_widget_get_stored_content_scope',
			'sanitize' => 'a11y_widget_sanitize_content_scope',
		),
		'scope_rules'                     => array(
			'option'   => a11y_widget_get_scope_rules_option_name(),
			'get'      => 'a11y_widget_get_scope_rules',
			'sanitize' => 'a11y_widget_sanitize_scope_rules',
		),
		'public_locale'                   => array(
			'option'   => a11y_widget_get_public_locale_option_name(),
			'get'      => 'a11y_widget_get_public_locale_setting',
			'sanitize' => 'a11y_widget_sanitize_public_locale',
		),
	);
}

/**
 * Return accessibility statement values allowed in a configuration export.
 *
 * Internal follow-up notes are intentionally excluded.
 *
 * @return array<string, mixed>
 */
function a11y_widget_get_configuration_accessibility_statement_options() {
	$statement_options = a11y_widget_get_accessibility_statement_options();
	unset( $statement_options['notes'] );

	return $statement_options;
}

/**
 * Sanitize imported accessibility statement values while preserving internal notes.
 *
 * @param mixed $input Raw imported value.
 *
 * @return array<string, mixed>
 */
function a11y_widget_sanitize_configuration_accessibility_statement_options( $input ) {
	$existing = a11y_widget_get_accessibility_statement_options();

	if ( ! is_array( $input ) ) {
		$input = array();
	}

	$allowed_keys = array(
		'enabled',
		'declaration_url',
		'audit_url',
		'audit_date',
		'audit_scope',
		'audit_status',
		'compliance_rate',
		'auditor',
	);

	foreach ( $allowed_keys as $key ) {
		if ( array_key_exists( $key, $input ) ) {
			$existing[ $key ] = $input[ $key ];
		}
	}

	return a11y_widget_sanitize_accessibility_statement_options( $existing );
}

/**
 * Build the current configuration payload.
 *
 * @return array<string, mixed>
 */
function a11y_widget_get_configuration_export_payload() {
	$options = array();

	foreach ( a11y_widget_get_configuration_option_definitions() as $key => $definition ) {
		$getter = isset( $definition['get'] ) ? (string) $definition['get'] : '';

		if ( '' === $getter || ! function_exists( $getter ) ) {
			continue;
		}

		$options[ $key ] = call_user_func( $getter );
	}

	return array(
		'schema'         => a11y_widget_get_configuration_export_schema(),
		'schema_version' => a11y_widget_get_configuration_export_schema_version(),
		'plugin_version' => defined( 'A11Y_WIDGET_VERSION' ) ? A11Y_WIDGET_VERSION : '',
		'exported_at'    => gmdate( 'c' ),
		'site_url'       => home_url(),
		'options'        => $options,
		'excluded'       => array(
			'delete_data_on_uninstall',
			'feedback_items',
			'feedback_internal_notes',
			'audit_internal_notes',
			'rgaa_audit_criteria',
			'rgaa_audit_findings',
		),
	);
}

/**
 * Configuration admin URL with optional status message.
 *
 * @param string $message Optional message key.
 * @param array  $args    Additional query args.
 *
 * @return string
 */
function a11y_widget_get_configuration_admin_url( $message = '', $args = array() ) {
	$url = admin_url( 'admin.php?page=a11y-widget' );

	if ( '' !== $message ) {
		$args['a11y_config_message'] = sanitize_key( $message );
	}

	if ( ! empty( $args ) ) {
		$url = add_query_arg( $args, $url );
	}

	return $url . '#a11y-widget-settings-config';
}

/**
 * Export widget configuration as JSON.
 */
function a11y_widget_handle_configuration_export() {
	if ( ! current_user_can( 'manage_options' ) ) {
		wp_die( esc_html__( 'You do not have permission to export this configuration.', 'a11y-widget' ) );
	}

	check_admin_referer( 'a11y_widget_export_configuration' );

	$payload = a11y_widget_get_configuration_export_payload();
	$json    = wp_json_encode( $payload, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE );

	if ( ! is_string( $json ) ) {
		wp_die( esc_html__( 'The configuration could not be serialized.', 'a11y-widget' ) );
	}

	nocache_headers();
	header( 'Content-Type: application/json; charset=utf-8' );
	header( 'Content-Disposition: attachment; filename=a11y-widget-configuration-' . gmdate( 'Y-m-d' ) . '.json' );

	echo $json; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
	exit;
}
add_action( 'admin_post_a11y_widget_export_configuration', 'a11y_widget_handle_configuration_export' );

/**
 * Transient key for a user-bound import preview.
 *
 * @param int    $user_id Current administrator ID.
 * @param string $token   Random preview token.
 * @return string
 */
function a11y_widget_get_configuration_import_transient_key( $user_id, $token ) {
	return 'a11y_widget_import_' . md5( absint( $user_id ) . '|' . sanitize_key( $token ) );
}

/**
 * Validate, migrate and sanitize an import without mutating options.
 *
 * @param string $raw_json Untrusted JSON payload.
 * @return array<string, array<string, mixed>>|\WP_Error
 */
function a11y_widget_prepare_configuration_import( $raw_json ) {
	if ( ! is_string( $raw_json ) || '' === trim( $raw_json ) || strlen( $raw_json ) > 262144 ) {
		return new WP_Error( 'a11y_widget_import_file', __( 'No valid JSON was provided for the import.', 'a11y-widget' ) );
	}

	$payload = json_decode( trim( $raw_json ), true );

	if (
		! is_array( $payload )
		|| ! isset( $payload['schema'], $payload['schema_version'], $payload['options'] )
		|| a11y_widget_get_configuration_export_schema() !== (string) $payload['schema']
		|| ! in_array( (int) $payload['schema_version'], array( 1, 2, a11y_widget_get_configuration_export_schema_version() ), true )
		|| ! is_array( $payload['options'] )
	) {
		return new WP_Error( 'a11y_widget_import_invalid', __( 'The JSON provided is not compatible with this version of the export.', 'a11y-widget' ) );
	}

	$definitions      = a11y_widget_get_configuration_option_definitions();
	$imported_options = a11y_widget_migrate_configuration_options( (int) $payload['schema_version'], $payload['options'] );
	$unknown_keys     = array_diff( array_keys( $imported_options ), array_keys( $definitions ) );

	if ( ! empty( $unknown_keys ) ) {
		return new WP_Error( 'a11y_widget_import_unknown', __( 'The import contains unrecognized settings and was rejected.', 'a11y-widget' ) );
	}

	$changes = array();

	foreach ( $imported_options as $key => $raw_value ) {
		$definition  = $definitions[ $key ] ?? array();
		$option_name = isset( $definition['option'] ) ? (string) $definition['option'] : '';
		$sanitize    = isset( $definition['sanitize'] ) ? (string) $definition['sanitize'] : '';
		$getter      = isset( $definition['get'] ) ? (string) $definition['get'] : '';

		if ( '' === $option_name || '' === $sanitize || '' === $getter || ! function_exists( $sanitize ) || ! function_exists( $getter ) ) {
			return new WP_Error( 'a11y_widget_import_invalid', __( 'The import contains a setting that cannot be applied safely.', 'a11y-widget' ) );
		}

		$before = call_user_func( $getter );
		$after  = call_user_func( $sanitize, $raw_value );

		if ( wp_json_encode( $raw_value ) !== wp_json_encode( $after ) ) {
			return new WP_Error( 'a11y_widget_import_unknown_value', __( 'The import contains an unrecognized value and was rejected.', 'a11y-widget' ) );
		}

		if ( $before === $after ) {
			continue;
		}

		$changes[ $key ] = array(
			'option' => $option_name,
			'before' => $before,
			'after'  => $after,
		);
	}

	if ( empty( $changes ) ) {
		return new WP_Error( 'a11y_widget_import_no_changes', __( 'This configuration does not change any recognized setting.', 'a11y-widget' ) );
	}

	return $changes;
}

/**
 * Read a current-user import preview and fail closed after expiry.
 *
 * @param string $token Random preview token.
 * @return array<string, mixed>|false
 */
function a11y_widget_get_configuration_import_preview( $token ) {
	$token = sanitize_key( (string) $token );
	if ( '' === $token ) {
		return false;
	}

	$preview = get_transient( a11y_widget_get_configuration_import_transient_key( get_current_user_id(), $token ) );

	return is_array( $preview ) && isset( $preview['changes'] ) && is_array( $preview['changes'] ) ? $preview : false;
}

/**
 * Consume an import preview while holding an exclusive claim.
 *
 * The callbacks keep the atomicity contract independently testable from WordPress storage.
 *
 * @param callable $claim   Acquire the exclusive claim.
 * @param callable $read    Read the staged preview.
 * @param callable $remove  Remove the staged preview.
 * @param callable $release Release the exclusive claim.
 * @return array<string, mixed>|false
 */
function a11y_widget_claim_configuration_import_preview( $claim, $read, $remove, $release ) {
	if ( ! call_user_func( $claim ) ) {
		return false;
	}

	try {
		$preview = call_user_func( $read );

		if ( ! is_array( $preview ) || ! isset( $preview['changes'] ) || ! is_array( $preview['changes'] ) ) {
			return false;
		}

		call_user_func( $remove );

		return $preview;
	} finally {
		call_user_func( $release );
	}
}

/**
 * Atomically consume a current-user import preview exactly once.
 *
 * @param string $token Random preview token.
 * @return array<string, mixed>|false
 */
function a11y_widget_consume_configuration_import_preview( $token ) {
	$token = sanitize_key( (string) $token );
	if ( '' === $token ) {
		return false;
	}

	$key       = a11y_widget_get_configuration_import_transient_key( get_current_user_id(), $token );
	$claim_key = $key . '_claim';

	return a11y_widget_claim_configuration_import_preview(
		static function () use ( $claim_key ) {
			return add_option( $claim_key, time(), '', false );
		},
		static function () use ( $key ) {
			return get_transient( $key );
		},
		static function () use ( $key ) {
			delete_transient( $key );
		},
		static function () use ( $claim_key ) {
			delete_option( $claim_key );
		}
	);
}

/**
 * Stage widget configuration and redirect to a user-bound diff preview.
 */
function a11y_widget_handle_configuration_import() {
	if ( ! current_user_can( 'manage_options' ) ) {
		wp_die( esc_html__( 'You do not have permission to import this configuration.', 'a11y-widget' ) );
	}

	check_admin_referer( 'a11y_widget_import_configuration' );

	// phpcs:ignore WordPress.Security.ValidatedSanitizedInput.InputNotSanitized -- JSON is bounded, decoded, allowlisted and sanitized before staging.
	$raw_json = isset( $_POST['a11y_widget_config_json'] ) ? (string) wp_unslash( $_POST['a11y_widget_config_json'] ) : '';
	$changes  = a11y_widget_prepare_configuration_import( $raw_json );

	if ( is_wp_error( $changes ) ) {
		wp_safe_redirect( a11y_widget_get_configuration_admin_url( $changes->get_error_code() ) );
		exit;
	}

	$token = wp_generate_uuid4();
	set_transient(
		a11y_widget_get_configuration_import_transient_key( get_current_user_id(), $token ),
		array(
			'created_at' => time(),
			'changes'    => $changes,
		),
		10 * MINUTE_IN_SECONDS
	);

	wp_safe_redirect(
		a11y_widget_get_configuration_admin_url(
			'import_preview',
			array( 'a11y_config_token' => $token )
		)
	);
	exit;
}
add_action( 'admin_post_a11y_widget_import_configuration', 'a11y_widget_handle_configuration_import' );

/**
 * Confirm a staged import exactly once.
 */
function a11y_widget_handle_configuration_import_confirm() {
	if ( ! current_user_can( 'manage_options' ) ) {
		wp_die( esc_html__( 'You do not have permission to import this configuration.', 'a11y-widget' ) );
	}

	$token = isset( $_POST['a11y_widget_config_token'] ) ? sanitize_key( (string) wp_unslash( $_POST['a11y_widget_config_token'] ) ) : '';
	check_admin_referer( 'a11y_widget_confirm_configuration_import_' . $token );
	$preview = a11y_widget_consume_configuration_import_preview( $token );

	if ( false === $preview ) {
		wp_safe_redirect( a11y_widget_get_configuration_admin_url( 'a11y_widget_import_expired' ) );
		exit;
	}

	$definitions  = a11y_widget_get_configuration_option_definitions();
	$import_count = 0;

	foreach ( $preview['changes'] as $option_key => $change ) {
		$definition = $definitions[ $option_key ] ?? array();
		$sanitize   = isset( $definition['sanitize'] ) ? (string) $definition['sanitize'] : '';
		$option     = isset( $definition['option'] ) ? (string) $definition['option'] : '';

		if ( '' === $sanitize || '' === $option || ! function_exists( $sanitize ) || ( $change['option'] ?? '' ) !== $option ) {
			continue;
		}

		update_option( $option, call_user_func( $sanitize, $change['after'] ) );
		++$import_count;
	}

	wp_safe_redirect(
		a11y_widget_get_configuration_admin_url(
			$import_count > 0 ? 'imported' : 'a11y_widget_import_invalid',
			array( 'a11y_config_count' => (string) $import_count )
		)
	);
	exit;
}
add_action( 'admin_post_a11y_widget_confirm_configuration_import', 'a11y_widget_handle_configuration_import_confirm' );

/**
 * Cancel and delete a staged import.
 */
function a11y_widget_handle_configuration_import_cancel() {
	if ( ! current_user_can( 'manage_options' ) ) {
		wp_die( esc_html__( 'You do not have permission to import this configuration.', 'a11y-widget' ) );
	}

	$token = isset( $_POST['a11y_widget_config_token'] ) ? sanitize_key( (string) wp_unslash( $_POST['a11y_widget_config_token'] ) ) : '';
	check_admin_referer( 'a11y_widget_cancel_configuration_import_' . $token );
	$preview = a11y_widget_consume_configuration_import_preview( $token );
	wp_safe_redirect( a11y_widget_get_configuration_admin_url( false === $preview ? 'a11y_widget_import_expired' : 'import_cancelled' ) );
	exit;
}
add_action( 'admin_post_a11y_widget_cancel_configuration_import', 'a11y_widget_handle_configuration_import_cancel' );

/**
 * Render the revocable onboarding invitation for administrators.
 */
function a11y_widget_render_onboarding_notice() {
	if ( ! current_user_can( 'manage_options' ) || ! a11y_widget_onboarding_is_pending() ) {
		return;
	}
	?>
	<div class="notice notice-info a11y-widget-onboarding-notice">
		<p><strong><?php esc_html_e( 'Configure the MOBLS comfort widget', 'a11y-widget' ); ?></strong></p>
		<p><?php esc_html_e( 'A guided setup is available. It does not redirect automatically and can be ignored.', 'a11y-widget' ); ?></p>
		<div class="a11y-widget-onboarding-notice__actions">
			<a class="button button-primary" href="<?php echo esc_url( a11y_widget_get_setup_assistant_admin_url() ); ?>">
				<?php esc_html_e( 'Configure', 'a11y-widget' ); ?>
			</a>
			<form method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>">
				<input type="hidden" name="action" value="a11y_widget_dismiss_onboarding" />
				<?php wp_nonce_field( 'a11y_widget_dismiss_onboarding' ); ?>
				<button type="submit" class="button button-secondary"><?php esc_html_e( 'Ignore', 'a11y-widget' ); ?></button>
			</form>
		</div>
	</div>
	<?php
}
add_action( 'admin_notices', 'a11y_widget_render_onboarding_notice' );

/**
 * Reject the current-site onboarding invitation.
 */
function a11y_widget_handle_onboarding_dismiss() {
	if ( ! current_user_can( 'manage_options' ) ) {
		wp_die( esc_html__( 'You do not have permission to configure this widget.', 'a11y-widget' ) );
	}

	check_admin_referer( 'a11y_widget_dismiss_onboarding' );
	a11y_widget_complete_onboarding();
	wp_safe_redirect( admin_url() );
	exit;
}
add_action( 'admin_post_a11y_widget_dismiss_onboarding', 'a11y_widget_handle_onboarding_dismiss' );

/**
 * Admin URL for the guided setup assistant.
 *
 * @param string $message Optional message key.
 *
 * @return string
 */
function a11y_widget_get_setup_assistant_admin_url( $message = '' ) {
	$args = array(
		'page' => 'a11y-widget-setup',
	);

	if ( '' !== $message ) {
		$args['a11y_setup_message'] = sanitize_key( $message );
	}

	return add_query_arg( $args, admin_url( 'admin.php' ) );
}

/**
 * URL for the hidden, authenticated widget preview page.
 *
 * @return string
 */
function a11y_widget_get_admin_preview_url() {
	return add_query_arg(
		array( 'page' => 'a11y-widget-preview' ),
		admin_url( 'admin.php' )
	);
}

/**
 * URL for the isolated preview frame.
 *
 * @return string
 */
function a11y_widget_get_admin_preview_frame_url() {
	$url = add_query_arg(
		array( 'action' => 'a11y_widget_render_preview_frame' ),
		admin_url( 'admin-post.php' )
	);

	return wp_nonce_url( $url, 'a11y_widget_preview_frame' );
}

/**
 * Feature slugs handled by the setup assistant.
 *
 * @return string[]
 */
function a11y_widget_get_setup_assistant_known_feature_slugs() {
	$slugs = array(
		'profils-recommandes',
		'feedback-utilisateur',
		'vision-daltonisme-deuteranopie',
		'vision-daltonisme-protanopie',
		'vision-daltonisme-deuteranomalie',
		'vision-daltonisme-protanomalie',
		'vision-daltonisme-tritanopie',
		'vision-daltonisme-tritanomalie',
		'vision-daltonisme-achromatopsie',
		'vision-migraine',
		'luminosite-reglages',
		'cognitif-reading-guide',
		'lecture-structure-page',
		'cognitif-dyslexie',
		'lecture-texte-seul',
		'lecture-masquer-images',
		'cognitif-dictionnaire-glossaire',
		'cognitif-reduire-distractions',
		'moteur-boutons',
		'moteur-curseur',
		'epilepsie-protection',
		'braille-contracte',
		'braille-decontracte',
		'audition-text-to-speech',
		'declaration-accessibilite',
	);

	/**
	 * Filter the feature slugs known by the guided setup assistant.
	 *
	 * @param string[] $slugs Feature slugs.
	 */
	$slugs = apply_filters( 'a11y_widget_setup_assistant_known_feature_slugs', $slugs );

	return a11y_widget_normalize_feature_slugs( $slugs );
}

/**
 * Scenario choices proposed by the guided setup assistant.
 *
 * @return array<string, array<string, mixed>>
 */
function a11y_widget_get_setup_assistant_feature_scope_choices() {
	return array(
		'current'  => array(
			'label'             => __( 'Keep current scope', 'a11y-widget' ),
			'description'       => __( 'Does not modify the list of visible features. Useful if the panel has already been finely adjusted.', 'a11y-widget' ),
			'preserve_features' => true,
		),
		'complete' => array(
			'label'         => __( 'Complete', 'a11y-widget' ),
			'description'   => __( 'All features remain visible. Choose for a demo site or a complete recipe.', 'a11y-widget' ),
			'force_all'     => true,
			'visible_slugs' => array(),
		),
		'balanced' => array(
			'label'         => __( 'Common use', 'a11y-widget' ),
			'description'   => __( 'Keeps the most useful everyday aids and hides very specialized demonstrations or adjustments.', 'a11y-widget' ),
			'force_all'     => false,
			'visible_slugs' => array(
				'profils-recommandes',
				'feedback-utilisateur',
				'vision-migraine',
				'luminosite-reglages',
				'cognitif-reading-guide',
				'lecture-structure-page',
				'cognitif-dyslexie',
				'lecture-texte-seul',
				'lecture-masquer-images',
				'cognitif-dictionnaire-glossaire',
				'cognitif-reduire-distractions',
				'moteur-boutons',
				'moteur-curseur',
				'epilepsie-protection',
				'audition-text-to-speech',
				'declaration-accessibilite',
			),
		),
		'reading'  => array(
			'label'         => __( 'Reading and learning', 'a11y-widget' ),
			'description'   => __( 'Prioritizes location, text, comfort audio playback and reducing distractions.', 'a11y-widget' ),
			'force_all'     => false,
			'visible_slugs' => array(
				'profils-recommandes',
				'feedback-utilisateur',
				'cognitif-reading-guide',
				'lecture-structure-page',
				'cognitif-dyslexie',
				'lecture-texte-seul',
				'lecture-masquer-images',
				'cognitif-dictionnaire-glossaire',
				'cognitif-reduire-distractions',
				'audition-text-to-speech',
				'declaration-accessibilite',
			),
		),
	);
}

/**
 * Return the setup assistant scope closest to the current settings.
 *
 * @return string
 */
function a11y_widget_get_current_setup_assistant_scope() {
	if ( a11y_widget_force_all_features_enabled() ) {
		return 'complete';
	}

	$known_slugs = a11y_widget_get_setup_assistant_known_feature_slugs();
	$disabled    = a11y_widget_get_disabled_features();
	$visible     = array_values( array_diff( $known_slugs, $disabled ) );
	$visible     = a11y_widget_normalize_feature_slugs( $visible );
	$choices     = a11y_widget_get_setup_assistant_feature_scope_choices();

	foreach ( $choices as $scope => $choice ) {
		if ( ! empty( $choice['force_all'] ) || ! empty( $choice['preserve_features'] ) ) {
			continue;
		}

		$choice_visible = isset( $choice['visible_slugs'] ) ? a11y_widget_normalize_feature_slugs( $choice['visible_slugs'] ) : array();

		sort( $choice_visible );
		sort( $visible );

		if ( $choice_visible === $visible ) {
			return $scope;
		}
	}

	return 'current';
}

/**
 * Build disabled feature slugs for a setup assistant scope.
 *
 * @param string $scope Scope key.
 *
 * @return string[]
 */
function a11y_widget_get_setup_assistant_disabled_features_for_scope( $scope ) {
	$scope   = sanitize_key( (string) $scope );
	$choices = a11y_widget_get_setup_assistant_feature_scope_choices();

	if ( ! isset( $choices[ $scope ] ) || ! empty( $choices[ $scope ]['force_all'] ) || ! empty( $choices[ $scope ]['preserve_features'] ) ) {
		return array();
	}

	$known_slugs    = a11y_widget_get_setup_assistant_known_feature_slugs();
	$visible_slugs  = isset( $choices[ $scope ]['visible_slugs'] ) ? a11y_widget_normalize_feature_slugs( $choices[ $scope ]['visible_slugs'] ) : array();
	$visible_lookup = array_fill_keys( $visible_slugs, true );
	$disabled       = array();

	foreach ( $known_slugs as $slug ) {
		if ( ! isset( $visible_lookup[ $slug ] ) ) {
			$disabled[] = $slug;
		}
	}

	return $disabled;
}

/**
 * Save settings submitted from the setup assistant.
 */
function a11y_widget_handle_setup_assistant_save() {
	if ( ! current_user_can( 'manage_options' ) ) {
		wp_die( esc_html__( 'You do not have permission to configure this widget.', 'a11y-widget' ) );
	}

	check_admin_referer( 'a11y_widget_setup_assistant' );

	$background_mode = isset( $_POST['a11y_widget_setup_background_mode'] )
		? a11y_widget_sanitize_background_mode( sanitize_key( wp_unslash( $_POST['a11y_widget_setup_background_mode'] ) ) )
		: a11y_widget_get_background_mode_default();
	update_option( a11y_widget_get_background_mode_option_name(), $background_mode );

	$scope   = isset( $_POST['a11y_widget_setup_feature_scope'] ) ? sanitize_key( (string) wp_unslash( $_POST['a11y_widget_setup_feature_scope'] ) ) : 'balanced';
	$choices = a11y_widget_get_setup_assistant_feature_scope_choices();

	if ( ! isset( $choices[ $scope ] ) ) {
		$scope = 'balanced';
	}

	if ( empty( $choices[ $scope ]['preserve_features'] ) ) {
		$force_all = ! empty( $choices[ $scope ]['force_all'] );
		update_option( a11y_widget_get_force_all_features_option_name(), $force_all );
		update_option(
			a11y_widget_get_disabled_features_option_name(),
			a11y_widget_sanitize_disabled_features( a11y_widget_get_setup_assistant_disabled_features_for_scope( $scope ) )
		);
	}

	// phpcs:disable WordPress.Security.ValidatedSanitizedInput.InputNotSanitized -- The value may be an array; its scalar value is normalized then passed through esc_url_raw() below.
	$current_statement_options = a11y_widget_get_accessibility_statement_options();
	$statement_url_raw         = isset( $_POST['a11y_widget_setup_declaration_url'] )
		? wp_unslash( $_POST['a11y_widget_setup_declaration_url'] )
		: ( $current_statement_options['declaration_url'] ?? '' );
	// phpcs:enable WordPress.Security.ValidatedSanitizedInput.InputNotSanitized

	if ( is_array( $statement_url_raw ) ) {
		$statement_url_raw = reset( $statement_url_raw );
	}

	$statement_options                    = $current_statement_options;
	$statement_options['enabled']         = ! empty( $_POST['a11y_widget_setup_statement_enabled'] );
	$statement_options['declaration_url'] = esc_url_raw( trim( (string) $statement_url_raw ) );
	update_option(
		a11y_widget_get_accessibility_statement_option_name(),
		a11y_widget_sanitize_accessibility_statement_options( $statement_options )
	);

	$feedback_enabled = ! empty( $_POST['a11y_widget_setup_feedback_enabled'] );
	update_option( a11y_widget_get_feedback_collection_option_name(), $feedback_enabled );

	// phpcs:disable WordPress.Security.ValidatedSanitizedInput.InputNotSanitized -- The value may be an array; its scalar value is validated against the retention allowlist below.
	$feedback_retention_raw = isset( $_POST['a11y_widget_setup_feedback_retention'] )
		? wp_unslash( $_POST['a11y_widget_setup_feedback_retention'] )
		: a11y_widget_get_feedback_retention_days();
	// phpcs:enable WordPress.Security.ValidatedSanitizedInput.InputNotSanitized

	if ( is_array( $feedback_retention_raw ) ) {
		$feedback_retention_raw = reset( $feedback_retention_raw );
	}

	$feedback_retention = a11y_widget_sanitize_feedback_retention_days( $feedback_retention_raw );
	update_option( a11y_widget_get_feedback_retention_option_name(), $feedback_retention );
	a11y_widget_complete_onboarding();

	$submit_action = isset( $_POST['a11y_widget_setup_submit'] )
		? sanitize_key( (string) wp_unslash( $_POST['a11y_widget_setup_submit'] ) )
		: 'save';

	if ( 'preview' === $submit_action ) {
		wp_safe_redirect( a11y_widget_get_admin_preview_url() );
		exit;
	}

	wp_safe_redirect( a11y_widget_get_setup_assistant_admin_url( 'saved' ) );
	exit;
}
add_action( 'admin_post_a11y_widget_save_setup_assistant', 'a11y_widget_handle_setup_assistant_save' );

/**
 * Add the "Accessibility" menu entry in the WordPress administration.
 */
function a11y_widget_register_admin_menu() {
	add_menu_page(
		__( 'Accessibility widget settings', 'a11y-widget' ),
		__( 'Accessibility', 'a11y-widget' ),
		'manage_options',
		'a11y-widget',
		'a11y_widget_render_admin_page',
		'dashicons-universal-access-alt',
		58
	);

	add_submenu_page(
		'a11y-widget',
		__( 'Widget Settings', 'a11y-widget' ),
		__( 'Widget Settings', 'a11y-widget' ),
		'manage_options',
		'a11y-widget',
		'a11y_widget_render_admin_page'
	);

	add_submenu_page(
		'a11y-widget',
		__( 'Setup Wizard', 'a11y-widget' ),
		__( 'Setup Wizard', 'a11y-widget' ),
		'manage_options',
		'a11y-widget-setup',
		'a11y_widget_render_setup_assistant_page'
	);

	add_submenu_page(
		'a11y-widget',
		__( 'Comfort profiles', 'a11y-widget' ),
		__( 'Comfort profiles', 'a11y-widget' ),
		'manage_options',
		'a11y-widget-profiles',
		'a11y_widget_render_profile_presets_page'
	);

	add_submenu_page(
		'a11y-widget',
		__( 'Widget health', 'a11y-widget' ),
		__( 'Widget health', 'a11y-widget' ),
		'manage_options',
		'a11y-widget-health',
		'a11y_widget_render_health_page'
	);

	add_submenu_page(
		'a11y-widget',
		__( 'Audit and monitoring', 'a11y-widget' ),
		__( 'Audit and monitoring', 'a11y-widget' ),
		'manage_options',
		'a11y-widget-audit',
		'a11y_widget_render_audit_page'
	);

	add_submenu_page(
		'a11y-widget',
		__( 'Credits', 'a11y-widget' ),
		__( 'Credits', 'a11y-widget' ),
		'manage_options',
		'a11y-widget-credits',
		'a11y_widget_render_credits_page'
	);

	$feedback_new_count  = a11y_widget_get_feedback_new_count();
	$feedback_menu_title = __( 'User feedback', 'a11y-widget' );

	if ( $feedback_new_count > 0 ) {
		/* translators: %d: number of new feedback entries. */
		$feedback_menu_count_label = sprintf( _n( '%d new return.', '%d new returns.', $feedback_new_count, 'a11y-widget' ), $feedback_new_count );
		$feedback_menu_title      .= sprintf(
			' <span class="awaiting-mod count-%1$d"><span class="pending-count" aria-hidden="true">%2$s</span><span class="screen-reader-text">%3$s</span></span>',
			min( 99, $feedback_new_count ),
			esc_html( a11y_widget_get_feedback_new_badge_label( $feedback_new_count ) ),
			esc_html( $feedback_menu_count_label )
		);
	}

	add_submenu_page(
		'a11y-widget',
		__( 'User feedback', 'a11y-widget' ),
		$feedback_menu_title,
		'manage_options',
		'a11y-widget-feedback',
		'a11y_widget_render_feedback_page'
	);

	add_submenu_page(
		null,
		__( 'Widget preview', 'a11y-widget' ),
		__( 'Widget preview', 'a11y-widget' ),
		'manage_options',
		'a11y-widget-preview',
		'a11y_widget_render_admin_preview_page'
	);
}
add_action( 'admin_menu', 'a11y_widget_register_admin_menu' );

/**
 * Enqueue styles for the admin settings screen.
 *
 * @param string $hook Current admin page.
 */
function a11y_widget_enqueue_admin_assets( $hook ) {
	if ( false === strpos( (string) $hook, 'a11y-widget' ) ) {
		return;
	}

	wp_enqueue_style(
		'a11y-widget-admin',
		A11Y_WIDGET_URL . 'assets/admin.css',
		array(),
		a11y_widget_get_asset_version( 'assets/admin.css' )
	);

	wp_enqueue_script(
		'a11y-widget-admin',
		A11Y_WIDGET_URL . 'assets/admin.js',
		array(),
		a11y_widget_get_asset_version( 'assets/admin.js' ),
		true
	);
}
add_action( 'admin_enqueue_scripts', 'a11y_widget_enqueue_admin_assets' );

/**
 * Explicitly enqueue the real public runtime inside the authenticated frame.
 */
function a11y_widget_enqueue_admin_preview_public_assets() {
	$GLOBALS['a11y_widget_force_assets'] = true;
	a11y_widget_enqueue_assets();
}

/**
 * Render a standalone same-origin document containing the real public widget.
 */
function a11y_widget_render_admin_preview_frame() {
	if ( ! current_user_can( 'manage_options' ) ) {
		wp_die( esc_html__( 'You do not have permission to preview this widget.', 'a11y-widget' ) );
	}

	check_admin_referer( 'a11y_widget_preview_frame' );
	a11y_widget_enqueue_admin_preview_public_assets();
	nocache_headers();
	?>
	<!doctype html>
	<html <?php language_attributes(); ?>>
	<head>
		<meta charset="<?php echo esc_attr( get_bloginfo( 'charset' ) ); ?>" />
		<meta name="viewport" content="width=device-width, initial-scale=1" />
		<?php wp_head(); ?>
	</head>
	<body <?php body_class( 'a11y-widget-preview-frame' ); ?>>
		<main id="a11y-widget-preview-content">
			<h1 class="screen-reader-text"><?php esc_html_e( 'MOBLS widget preview', 'a11y-widget' ); ?></h1>
			<?php echo a11y_widget_get_markup_once(); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- The public renderer owns escaped markup. ?>
		</main>
		<?php wp_footer(); ?>
	</body>
	</html>
	<?php
	exit;
}
add_action( 'admin_post_a11y_widget_render_preview_frame', 'a11y_widget_render_admin_preview_frame' );

/**
 * Return the local audit and follow-up admin URL.
 *
 * @return string
 */
function a11y_widget_get_audit_admin_url() {
	return admin_url( 'admin.php?page=a11y-widget-audit' );
}

/**
 * Return the RGAA_Audit companion integration status for the audit screen.
 *
 * @return array<string, mixed>
 */
function a11y_widget_get_rgaa_audit_integration_status() {
	$admin_url = a11y_widget_get_rgaa_audit_admin_url();
	$version   = defined( 'RGAA_AUDIT_VERSION' ) ? (string) constant( 'RGAA_AUDIT_VERSION' ) : '';
	$detected  = defined( 'RGAA_AUDIT_VERSION' ) || '' !== $admin_url;

	return array(
		'detected'       => $detected,
		'version'        => $version,
		'admin_url'      => $admin_url,
		'link_available' => '' !== $admin_url,
		'mode'           => defined( 'RGAA_AUDIT_VERSION' )
			? __( 'Extension detected', 'a11y-widget' )
			: __( 'Link provided by filter or not detected', 'a11y-widget' ),
	);
}

/**
 * Return a human-readable label for a widget health level.
 *
 * @param string $level Health level.
 *
 * @return string
 */
function a11y_widget_get_health_level_label( $level ) {
	switch ( sanitize_key( (string) $level ) ) {
		case 'error':
			return __( 'Action required', 'a11y-widget' );
		case 'warning':
			return __( 'To watch', 'a11y-widget' );
		case 'info':
			return __( 'Information', 'a11y-widget' );
		case 'ok':
		default:
			return __( 'Okay', 'a11y-widget' );
	}
}

/**
 * Return the severity weight used to summarize health checks.
 *
 * @param string $level Health level.
 *
 * @return int
 */
function a11y_widget_get_health_level_weight( $level ) {
	switch ( sanitize_key( (string) $level ) ) {
		case 'error':
			return 3;
		case 'warning':
			return 2;
		case 'info':
			return 1;
		case 'ok':
		default:
			return 0;
	}
}

/**
 * Collect feature slugs that map to user-facing controls.
 *
 * @param array<int, array<string, mixed>> $sections Widget sections.
 *
 * @return string[]
 */
function a11y_widget_collect_health_feature_slugs( $sections ) {
	$slugs = array();

	if ( ! is_array( $sections ) ) {
		return array();
	}

	foreach ( $sections as $section ) {
		if ( empty( $section['children'] ) || ! is_array( $section['children'] ) ) {
			continue;
		}

		foreach ( $section['children'] as $feature ) {
			if ( empty( $feature['slug'] ) ) {
				continue;
			}

			if ( ! empty( $feature['children'] ) && is_array( $feature['children'] ) ) {
				foreach ( $feature['children'] as $subfeature ) {
					$subfeature_slug = isset( $subfeature['slug'] ) ? sanitize_key( (string) $subfeature['slug'] ) : '';

					if ( '' !== $subfeature_slug ) {
						$slugs[ $subfeature_slug ] = true;
					}
				}

				continue;
			}

			$feature_slug = sanitize_key( (string) $feature['slug'] );

			if ( '' !== $feature_slug ) {
				$slugs[ $feature_slug ] = true;
			}
		}
	}

	return array_keys( $slugs );
}

/**
 * Return local front-end asset budget limits.
 *
 * @return array<string, int>
 */
function a11y_widget_get_performance_budget_limits() {
	$limits = apply_filters(
		'a11y_widget_performance_budget_limits',
		array(
			'frontend_js'    => 700 * 1024,
			'frontend_css'   => 180 * 1024,
			'frontend_total' => 900 * 1024,
		)
	);

	if ( ! is_array( $limits ) ) {
		$limits = array();
	}

	foreach ( array( 'frontend_js', 'frontend_css', 'frontend_total' ) as $key ) {
		$limits[ $key ] = isset( $limits[ $key ] ) ? max( 1, absint( $limits[ $key ] ) ) : 1;
	}

	return $limits;
}

/**
 * Format an asset size for administration reports.
 *
 * @param int $bytes File size in bytes.
 *
 * @return string
 */
function a11y_widget_format_asset_size( $bytes ) {
	$bytes = max( 0, absint( $bytes ) );

	if ( function_exists( 'size_format' ) ) {
		return size_format( $bytes, 1 );
	}

	if ( $bytes >= 1024 * 1024 ) {
		return number_format_i18n( $bytes / ( 1024 * 1024 ), 1 ) . ' MB';
	}

	if ( $bytes >= 1024 ) {
		return number_format_i18n( $bytes / 1024, 1 ) . ' KB';
	}

	return number_format_i18n( $bytes ) . ' B';
}

/**
 * Build a local performance budget report from shipped front-end assets.
 *
 * @return array<string, mixed>
 */
function a11y_widget_get_performance_budget_report() {
	$limits = a11y_widget_get_performance_budget_limits();
	$assets = array(
		'frontend_js'  => array(
			'path'  => 'assets/widget.js',
			'label' => __( 'Public JavaScript', 'a11y-widget' ),
		),
		'frontend_css' => array(
			'path'  => 'assets/widget.css',
			'label' => __( 'Public CSS', 'a11y-widget' ),
		),
	);
	$items  = array();
	$total  = 0;

	foreach ( $assets as $key => $asset ) {
		$asset_path = A11Y_WIDGET_PATH . ltrim( $asset['path'], '/\\' );
		$bytes      = ( file_exists( $asset_path ) && is_readable( $asset_path ) ) ? (int) filesize( $asset_path ) : 0;
		$total     += $bytes;

		$items[ $key ] = array(
			'label' => $asset['label'],
			'bytes' => $bytes,
			'limit' => $limits[ $key ],
		);
	}

	$ratios    = array(
		$limits['frontend_total'] > 0 ? $total / $limits['frontend_total'] : 0,
		$limits['frontend_js'] > 0 ? $items['frontend_js']['bytes'] / $limits['frontend_js'] : 0,
		$limits['frontend_css'] > 0 ? $items['frontend_css']['bytes'] / $limits['frontend_css'] : 0,
	);
	$max_ratio = max( $ratios );
	$level     = 'ok';

	if ( $max_ratio > 1 ) {
		$level = 'warning';
	} elseif ( $max_ratio >= 0.85 ) {
		$level = 'info';
	}

	$status_labels = array(
		'ok'      => __( 'In the budget', 'a11y-widget' ),
		'info'    => __( 'Close to budget', 'a11y-widget' ),
		'warning' => __( 'Over budget', 'a11y-widget' ),
	);

	return array(
		'level'             => $level,
		'status_label'      => $status_labels[ $level ],
		'total_bytes'       => $total,
		'total_label'       => a11y_widget_format_asset_size( $total ),
		'total_limit'       => $limits['frontend_total'],
		'total_limit_label' => a11y_widget_format_asset_size( $limits['frontend_total'] ),
		'items'             => $items,
		'text'              => sprintf(
			/* translators: 1: current total size, 2: total budget, 3: JS size, 4: JS budget, 5: CSS size, 6: CSS budget */
			__( 'Uncompressed front weight: total %1$s / %2$s, JS %3$s / %4$s, CSS %5$s / %6$s.', 'a11y-widget' ),
			a11y_widget_format_asset_size( $total ),
			a11y_widget_format_asset_size( $limits['frontend_total'] ),
			a11y_widget_format_asset_size( $items['frontend_js']['bytes'] ),
			a11y_widget_format_asset_size( $limits['frontend_js'] ),
			a11y_widget_format_asset_size( $items['frontend_css']['bytes'] ),
			a11y_widget_format_asset_size( $limits['frontend_css'] )
		),
	);
}

/**
 * Build the local health report for the widget administration.
 *
 * This diagnostic is intentionally local-only. It does not call external services and it does
 * not inspect RGAA_Audit criteria, proofs or anomalies.
 *
 * @return array<string, mixed>
 */
function a11y_widget_get_widget_health_report() {
	$checks               = array();
	$sections             = a11y_widget_get_sections();
	$feature_slugs        = a11y_widget_collect_health_feature_slugs( $sections );
	$total_features       = count( $feature_slugs );
	$disabled_features    = a11y_widget_get_disabled_features();
	$disabled_lookup      = array_fill_keys( $disabled_features, true );
	$known_disabled_count = 0;
	$force_all_features   = a11y_widget_force_all_features_enabled();

	foreach ( $feature_slugs as $feature_slug ) {
		if ( isset( $disabled_lookup[ $feature_slug ] ) ) {
			++$known_disabled_count;
		}
	}

	$visible_features = $force_all_features ? $total_features : max( 0, $total_features - $known_disabled_count );

	$asset_checks   = array(
		'assets/widget.js'     => __( 'Widget front script', 'a11y-widget' ),
		'assets/widget.css'    => __( 'Widget front styles', 'a11y-widget' ),
		'templates/widget.php' => __( 'Public widget template', 'a11y-widget' ),
		'assets/admin.js'      => __( 'Admin script', 'a11y-widget' ),
		'assets/admin.css'     => __( 'Admin Styles', 'a11y-widget' ),
	);
	$missing_assets = array();

	foreach ( $asset_checks as $relative_path => $asset_label ) {
		$asset_path = A11Y_WIDGET_PATH . ltrim( $relative_path, '/\\' );

		if ( ! file_exists( $asset_path ) || ! is_readable( $asset_path ) || 0 === (int) filesize( $asset_path ) ) {
			$missing_assets[] = $asset_label;
		}
	}

	if ( empty( $missing_assets ) ) {
		$checks[] = array(
			'level' => 'ok',
			'title' => __( 'Local assets present', 'a11y-widget' ),
			'text'  => __( 'The expected front, admin and template files are available in the plugin.', 'a11y-widget' ),
		);
	} else {
		$checks[] = array(
			'level'        => 'error',
			'title'        => __( 'Incomplete local assets', 'a11y-widget' ),
			'text'         => sprintf(
				/* translators: %s: missing asset labels */
				__( 'Files missing or unreadable: %s.', 'a11y-widget' ),
				implode( ', ', $missing_assets )
			),
			'action_label' => __( 'Check plugin files', 'a11y-widget' ),
		);
	}

	$performance_budget = a11y_widget_get_performance_budget_report();
	$checks[]           = array(
		'level' => isset( $performance_budget['level'] ) ? (string) $performance_budget['level'] : 'ok',
		'title' => __( 'Public performance budget', 'a11y-widget' ),
		'text'  => isset( $performance_budget['text'] ) ? (string) $performance_budget['text'] : '',
	);

	if ( 0 === $total_features ) {
		$checks[] = array(
			'level'        => 'error',
			'title'        => __( 'No features found', 'a11y-widget' ),
			'text'         => __( 'The sections template does not return any displayable functionality.', 'a11y-widget' ),
			'action_label' => __( 'Check settings', 'a11y-widget' ),
			'action_url'   => admin_url( 'admin.php?page=a11y-widget#a11y-widget-settings-features' ),
		);
	} elseif ( 0 === $visible_features ) {
		$checks[] = array(
			'level'        => 'error',
			'title'        => __( 'All features are hidden', 'a11y-widget' ),
			'text'         => __( 'The widget may open without useful action for users.', 'a11y-widget' ),
			'action_label' => __( 'Re-enable features', 'a11y-widget' ),
			'action_url'   => admin_url( 'admin.php?page=a11y-widget#a11y-widget-settings-features' ),
		);
	} elseif ( ! $force_all_features && $visible_features < max( 3, (int) floor( $total_features * 0.2 ) ) ) {
		$checks[] = array(
			'level'        => 'warning',
			'title'        => __( 'Very few visible features', 'a11y-widget' ),
			'text'         => sprintf(
				/* translators: 1: visible feature count, 2: total feature count */
				__( '%1$d feature(s) visible on %2$d. Check that this perimeter corresponds to the needs of the site.', 'a11y-widget' ),
				$visible_features,
				$total_features
			),
			'action_label' => __( 'See features', 'a11y-widget' ),
			'action_url'   => admin_url( 'admin.php?page=a11y-widget#a11y-widget-settings-features' ),
		);
	} else {
		$checks[] = array(
			'level' => $force_all_features || 0 === $known_disabled_count ? 'ok' : 'info',
			'title' => __( 'Viewable Features', 'a11y-widget' ),
			'text'  => sprintf(
				/* translators: 1: visible feature count, 2: total feature count */
				__( '%1$d feature(s) visible on %2$d in the public panel.', 'a11y-widget' ),
				$visible_features,
				$total_features
			),
		);
	}

	$background_mode   = a11y_widget_get_background_mode();
	$background_labels = array(
		'modal'       => __( 'Modal', 'a11y-widget' ),
		'interactive' => __( 'Interactive', 'a11y-widget' ),
	);
	$background_label  = isset( $background_labels[ $background_mode ] ) ? $background_labels[ $background_mode ] : $background_mode;

	if ( 'interactive' === $background_mode ) {
		$checks[] = array(
			'level'        => 'warning',
			'title'        => __( 'Interactive background mode', 'a11y-widget' ),
			'text'         => __( 'The site can still be manipulated behind the panel. Validate this choice using the keyboard before putting it into production.', 'a11y-widget' ),
			'action_label' => __( 'Change behavior', 'a11y-widget' ),
			'action_url'   => admin_url( 'admin.php?page=a11y-widget#a11y-widget-settings-behavior' ),
		);
	} else {
		$checks[] = array(
			'level' => 'ok',
			'title' => __( 'Modal background mode', 'a11y-widget' ),
			'text'  => __( 'The panel isolates the focus and avoids accidental interactions with the page behind the widget.', 'a11y-widget' ),
		);
	}

	$auto_inject_enabled = (bool) apply_filters( 'a11y_widget_enable_auto', true );

	$checks[] = array(
		'level'        => $auto_inject_enabled ? 'ok' : 'info',
		'title'        => $auto_inject_enabled ? __( 'Active automatic injection', 'a11y-widget' ) : __( 'Automatic injection disabled', 'a11y-widget' ),
		'text'         => $auto_inject_enabled
			? __( 'The widget is injected via the WordPress footer if the theme calls wp_footer().', 'a11y-widget' )
			: __( 'The widget will have to be placed manually, for example with the shortcode [a11y_widget].', 'a11y-widget' ),
		'action_label' => $auto_inject_enabled ? '' : __( 'Open public site', 'a11y-widget' ),
		'action_url'   => $auto_inject_enabled ? '' : home_url( '/' ),
	);

	$feedback_enabled   = a11y_widget_feedback_collection_enabled();
	$feedback_retention = a11y_widget_get_feedback_retention_days();

	if ( $feedback_enabled && 0 === $feedback_retention ) {
		$checks[] = array(
			'level'        => 'warning',
			'title'        => __( 'Returns enabled without shelf life', 'a11y-widget' ),
			'text'         => __( 'Collection is active and retention is unlimited. Validate this choice with the team that processes returns.', 'a11y-widget' ),
			'action_label' => __( 'Set retention', 'a11y-widget' ),
			'action_url'   => admin_url( 'admin.php?page=a11y-widget#a11y-widget-settings-feedback' ),
		);
	} elseif ( $feedback_enabled ) {
		$checks[] = array(
			'level' => 'ok',
			'title' => __( 'Configured user feedback', 'a11y-widget' ),
			'text'  => sprintf(
				/* translators: %d: retention duration in days */
				__( 'Collection is active with retention of %d days.', 'a11y-widget' ),
				$feedback_retention
			),
		);
	} else {
		$checks[] = array(
			'level' => 'info',
			'title' => __( 'User feedback disabled', 'a11y-widget' ),
			'text'  => __( 'No feedback cards are displayed in the public widget.', 'a11y-widget' ),
		);
	}

	$statement_options = a11y_widget_get_accessibility_statement_options();
	$statement_enabled = ! empty( $statement_options['enabled'] );
	$statement_url     = isset( $statement_options['declaration_url'] ) ? trim( (string) $statement_options['declaration_url'] ) : '';

	if ( $statement_enabled && '' === $statement_url ) {
		$checks[] = array(
			'level'        => 'warning',
			'title'        => __( 'Declaration enabled without URL', 'a11y-widget' ),
			'text'         => __( 'The widget should only display the declaration when a public verifiable page is populated.', 'a11y-widget' ),
			'action_label' => __( 'Configure the declaration', 'a11y-widget' ),
			'action_url'   => admin_url( 'admin.php?page=a11y-widget-audit' ),
		);
	} elseif ( $statement_enabled ) {
		$checks[] = array(
			'level' => 'ok',
			'title' => __( 'Related public statement', 'a11y-widget' ),
			'text'  => __( 'A declaration URL can be proposed from the public widget.', 'a11y-widget' ),
		);
	} else {
		$checks[] = array(
			'level' => 'info',
			'title' => __( 'Hidden declaration', 'a11y-widget' ),
			'text'  => __( 'The Accessibility Statement card is not displayed in the widget.', 'a11y-widget' ),
		);
	}

	$rgaa_integration = a11y_widget_get_rgaa_audit_integration_status();
	$rgaa_detected    = ! empty( $rgaa_integration['detected'] );

	$checks[] = array(
		'level'        => $rgaa_detected ? 'ok' : 'info',
		'title'        => $rgaa_detected ? __( 'RGAA_Audit detected', 'a11y-widget' ) : __( 'RGAA_Audit not detected', 'a11y-widget' ),
		'text'         => $rgaa_detected
			? __( 'The admin connection is available, without reading the RGAA_Audit criteria, evidence or anomalies by the widget.', 'a11y-widget' )
			: __( 'The widget works in standalone mode. Audits, criteria, evidence and anomalies remain outside this diagnosis.', 'a11y-widget' ),
		'action_label' => $rgaa_detected && ! empty( $rgaa_integration['admin_url'] ) ? __( 'Open RGAA_Audit', 'a11y-widget' ) : '',
		'action_url'   => $rgaa_detected && ! empty( $rgaa_integration['admin_url'] ) ? (string) $rgaa_integration['admin_url'] : '',
	);

	$checks[] = array(
		'level' => 'ok',
		'title' => __( 'Local diagnosis only', 'a11y-widget' ),
		'text'  => __( 'This page does not transmit any data to an external service and does not create any additional user collection.', 'a11y-widget' ),
	);

	$summary_level = 'ok';
	$max_weight    = 0;

	foreach ( $checks as $check ) {
		$level  = isset( $check['level'] ) ? (string) $check['level'] : 'ok';
		$weight = a11y_widget_get_health_level_weight( $level );

		if ( $weight > $max_weight ) {
			$max_weight    = $weight;
			$summary_level = sanitize_key( $level );
		}
	}

	$summary_text = __( 'No blocking points detected on the local configuration of the widget.', 'a11y-widget' );

	if ( 'warning' === $summary_level ) {
		$summary_text = __( 'The widget is usable, with at least one point to validate before putting it into production.', 'a11y-widget' );
	} elseif ( 'error' === $summary_level ) {
		$summary_text = __( 'A point blocks or seriously weakens the display of the public widget.', 'a11y-widget' );
	}

	return array(
		'status'       => $summary_level,
		'status_label' => a11y_widget_get_health_level_label( $summary_level ),
		'summary'      => $summary_text,
		'metrics'      => array(
			array(
				'label' => __( 'Version', 'a11y-widget' ),
				'value' => defined( 'A11Y_WIDGET_VERSION' ) ? A11Y_WIDGET_VERSION : __( 'Not provided', 'a11y-widget' ),
			),
			array(
				'label' => __( 'Front weight', 'a11y-widget' ),
				'value' => sprintf(
					/* translators: 1: current asset size, 2: asset budget */
					__( '%1$s / %2$s', 'a11y-widget' ),
					isset( $performance_budget['total_label'] ) ? (string) $performance_budget['total_label'] : '',
					isset( $performance_budget['total_limit_label'] ) ? (string) $performance_budget['total_limit_label'] : ''
				),
			),
			array(
				'label' => __( 'Budget perf.', 'a11y-widget' ),
				'value' => isset( $performance_budget['status_label'] ) ? (string) $performance_budget['status_label'] : '',
			),
			array(
				'label' => __( 'Visible features', 'a11y-widget' ),
				'value' => sprintf(
					/* translators: 1: visible feature count, 2: total feature count */
					__( '%1$d / %2$d', 'a11y-widget' ),
					$visible_features,
					$total_features
				),
			),
			array(
				'label' => __( 'Background mode', 'a11y-widget' ),
				'value' => $background_label,
			),
			array(
				'label' => __( 'Returns', 'a11y-widget' ),
				'value' => $feedback_enabled ? __( 'Activated', 'a11y-widget' ) : __( 'Disabled', 'a11y-widget' ),
			),
			array(
				'label' => __( 'RGAA_Audit', 'a11y-widget' ),
				'value' => $rgaa_detected ? __( 'Detected', 'a11y-widget' ) : __( 'Standalone mode', 'a11y-widget' ),
			),
		),
		'checks'       => $checks,
	);
}

/**
 * Build audit follow-up notices from the stored declaration metadata.
 *
 * @param array<string, mixed> $statement_options Stored statement metadata.
 *
 * @return array<int, array<string, string>>
 */
function a11y_widget_get_audit_followup_notices( $statement_options ) {
	$notices        = array();
	$status         = isset( $statement_options['audit_status'] ) ? sanitize_key( (string) $statement_options['audit_status'] ) : 'not_assessed';
	$audit_url      = isset( $statement_options['audit_url'] ) ? trim( (string) $statement_options['audit_url'] ) : '';
	$audit_date     = isset( $statement_options['audit_date'] ) ? trim( (string) $statement_options['audit_date'] ) : '';
	$rate           = isset( $statement_options['compliance_rate'] ) ? trim( (string) $statement_options['compliance_rate'] ) : '';
	$has_audit_data = ( 'not_assessed' !== $status ) || '' !== $audit_url || '' !== $audit_date || '' !== $rate;

	if ( ! empty( $statement_options['enabled'] ) && empty( $statement_options['declaration_url'] ) ) {
		$notices[] = array(
			'level' => 'warning',
			'title' => __( 'Declaration enabled without public URL', 'a11y-widget' ),
			'text'  => __( 'The widget should only display the declaration when a public verifiable page is populated.', 'a11y-widget' ),
		);
	}

	if ( $has_audit_data && '' === $audit_url ) {
		$notices[] = array(
			'level' => 'warning',
			'title' => __( 'Unrelated audit data', 'a11y-widget' ),
			'text'  => __( 'Add a link to the report, audit tool, or verifiable summary before posting detailed status.', 'a11y-widget' ),
		);
	}

	if ( '' !== $rate && 'not_assessed' === $status ) {
		$notices[] = array(
			'level' => 'warning',
			'title' => __( 'Rate entered with an unassessed status', 'a11y-widget' ),
			'text'  => __( 'The rate should come from an actual audit and be consistent with the declared status.', 'a11y-widget' ),
		);
	}

	if ( '' !== $audit_date ) {
		$timestamp = strtotime( $audit_date . ' 00:00:00' );

		if ( false !== $timestamp ) {
			$now = function_exists( 'current_datetime' )
				? current_datetime()->getTimestamp()
				: time();

			if ( $timestamp > $now ) {
				$notices[] = array(
					'level' => 'warning',
					'title' => __( 'Audit date in the future', 'a11y-widget' ),
					'text'  => __( 'Check the date before displaying the information as audit data.', 'a11y-widget' ),
				);
			} elseif ( $timestamp < strtotime( '-1 year', $now ) ) {
				$notices[] = array(
					'level' => 'info',
					'title' => __( 'Possibly old audit', 'a11y-widget' ),
					'text'  => __( 'Plan a review if the site, theme or content has evolved since this audit.', 'a11y-widget' ),
				);
			}
		}
	}

	if ( empty( $notices ) ) {
		$notices[] = array(
			'level' => 'ok',
			'title' => __( 'No tracking alerts detected', 'a11y-widget' ),
			'text'  => __( 'The information provided is consistent for summary public display.', 'a11y-widget' ),
		);
	}

	return $notices;
}

/**
 * Return the admin URL for the user feedback page.
 *
 * @param array<string, string> $args Optional query arguments.
 *
 * @return string
 */
function a11y_widget_get_feedback_admin_url( $args = array() ) {
	$url = admin_url( 'admin.php?page=a11y-widget-feedback' );

	if ( ! empty( $args ) ) {
		$url = add_query_arg( $args, $url );
	}

	return $url;
}

/**
 * Return the admin URL for one feedback detail view.
 *
 * @param int                   $feedback_id Feedback post ID.
 * @param array<string, string> $args        Optional query arguments.
 *
 * @return string
 */
function a11y_widget_get_feedback_detail_admin_url( $feedback_id, $args = array() ) {
	$args['feedback_id'] = (string) absint( $feedback_id );

	return a11y_widget_get_feedback_admin_url( $args );
}

/**
 * Redirect back to the feedback page with a short status message.
 *
 * @param string                $message Message key.
 * @param array<string, string> $args    Optional query arguments.
 */
function a11y_widget_redirect_feedback_admin( $message, $args = array() ) {
	$args['a11y_feedback_message'] = sanitize_key( $message );

	wp_safe_redirect(
		a11y_widget_get_feedback_admin_url( $args )
	);
	exit;
}

/**
 * Return a stored feedback post if it belongs to the widget.
 *
 * @param int $feedback_id Feedback post ID.
 *
 * @return WP_Post|null
 */
function a11y_widget_get_feedback_item( $feedback_id ) {
	$post = $feedback_id ? get_post( $feedback_id ) : null;

	if ( ! $post || a11y_widget_get_feedback_post_type() !== $post->post_type ) {
		return null;
	}

	if ( 'private' !== get_post_status( $post ) ) {
		return null;
	}

	return $post;
}

/**
 * Build feedback admin redirect arguments from a submitted admin form.
 *
 * @param int $feedback_id Feedback post ID.
 *
 * @return array<string, string>
 */
function a11y_widget_get_feedback_redirect_args_from_post( $feedback_id = 0 ) {
	$redirect_args = array();
	$status_filter = a11y_widget_get_feedback_status_filter_from_post();

	if ( '' !== $status_filter ) {
		$redirect_args['feedback_status'] = $status_filter;
	}

	// phpcs:ignore WordPress.Security.NonceVerification.Missing -- Called only after the feedback admin handler has verified its action nonce.
	$search = isset( $_POST['feedback_search'] ) ? sanitize_text_field( (string) wp_unslash( $_POST['feedback_search'] ) ) : '';

	if ( '' !== $search ) {
		$redirect_args['s'] = $search;
	}

	// phpcs:ignore WordPress.Security.NonceVerification.Missing -- Called only after the feedback admin handler has verified its action nonce.
	$paged = isset( $_POST['feedback_paged'] ) ? max( 1, absint( wp_unslash( $_POST['feedback_paged'] ) ) ) : 1;

	if ( $paged > 1 ) {
		$redirect_args['paged'] = (string) $paged;
	}

	// phpcs:ignore WordPress.Security.NonceVerification.Missing -- Called only after the feedback admin handler has verified its action nonce.
	if ( $feedback_id && ! empty( $_POST['feedback_detail'] ) ) {
		$redirect_args['feedback_id'] = (string) absint( $feedback_id );
	}

	return $redirect_args;
}

/**
 * Return a valid status filter from the current request.
 *
 * @return string
 */
function a11y_widget_get_feedback_status_filter_from_request() {
	// phpcs:ignore WordPress.Security.NonceVerification.Recommended -- Read-only list filter; no state is changed.
	$status  = isset( $_GET['feedback_status'] ) ? sanitize_key( (string) wp_unslash( $_GET['feedback_status'] ) ) : '';
	$choices = a11y_widget_get_feedback_status_choices();

	return isset( $choices[ $status ] ) ? $status : '';
}

/**
 * Return a sanitized feedback search query from the current list request.
 *
 * @return string
 */
function a11y_widget_get_feedback_search_from_request() {
	// phpcs:ignore WordPress.Security.NonceVerification.Recommended -- Read-only list search; no state is changed.
	return isset( $_GET['s'] ) ? sanitize_text_field( (string) wp_unslash( $_GET['s'] ) ) : '';
}

/**
 * Return the current feedback list page number.
 *
 * @return int
 */
function a11y_widget_get_feedback_paged_from_request() {
	// phpcs:ignore WordPress.Security.NonceVerification.Recommended -- Read-only pagination; no state is changed.
	return isset( $_GET['paged'] ) ? max( 1, absint( wp_unslash( $_GET['paged'] ) ) ) : 1;
}

/**
 * Build the safe query arguments that keep feedback list context.
 *
 * @param string $status_filter Status filter.
 * @param string $search        Search query.
 * @param int    $paged         Page number.
 *
 * @return array<string, string>
 */
function a11y_widget_get_feedback_list_args( $status_filter, $search, $paged ) {
	$args = array();

	if ( '' !== $status_filter ) {
		$args['feedback_status'] = $status_filter;
	}

	if ( '' !== $search ) {
		$args['s'] = $search;
	}

	if ( $paged > 1 ) {
		$args['paged'] = (string) $paged;
	}

	return $args;
}

/**
 * Build the bounded feedback list query from its safe list context.
 *
 * @param string $status_filter Status filter.
 * @param string $search        Search query.
 * @param int    $paged         Page number.
 *
 * @return array<string, mixed>
 */
function a11y_widget_get_feedback_list_query_args( $status_filter, $search, $paged ) {
	$status_filter  = sanitize_key( $status_filter );
	$search         = sanitize_text_field( $search );
	$paged          = max( 1, absint( $paged ) );
	$status_choices = a11y_widget_get_feedback_status_choices();
	$query_args     = array(
		'post_type'      => a11y_widget_get_feedback_post_type(),
		'post_status'    => 'private',
		'posts_per_page' => 20,
		'paged'          => $paged,
		'orderby'        => 'date',
		'order'          => 'DESC',
		'no_found_rows'  => false,
	);

	if ( isset( $status_choices[ $status_filter ] ) ) {
		$meta_query = a11y_widget_get_feedback_status_meta_query( $status_filter );

		if ( ! empty( $meta_query ) ) {
			// phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_query -- Required to render the selected bounded feedback status.
			$query_args['meta_query'] = $meta_query;
		}
	}

	if ( '' !== $search ) {
		$query_args['s'] = $search;
	}

	return $query_args;
}

/**
 * Return a valid status filter submitted by an admin form.
 *
 * @return string
 */
function a11y_widget_get_feedback_status_filter_from_post() {
	// phpcs:ignore WordPress.Security.NonceVerification.Missing -- Called only by feedback handlers after their action nonce is verified.
	$status  = isset( $_POST['feedback_status_filter'] ) ? sanitize_key( (string) wp_unslash( $_POST['feedback_status_filter'] ) ) : '';
	$choices = a11y_widget_get_feedback_status_choices();

	return isset( $choices[ $status ] ) ? $status : '';
}

/**
 * Build a meta query for feedback status filtering.
 *
 * @param string $status Status filter slug.
 *
 * @return array<int|string, mixed>
 */
function a11y_widget_get_feedback_status_meta_query( $status ) {
	if ( '' === $status ) {
		return array();
	}

	if ( 'new' === $status ) {
		return array(
			'relation' => 'OR',
			array(
				'key'     => '_a11y_widget_feedback_status',
				'value'   => 'new',
				'compare' => '=',
			),
			array(
				'key'     => '_a11y_widget_feedback_status',
				'compare' => 'NOT EXISTS',
			),
		);
	}

	return array(
		array(
			'key'     => '_a11y_widget_feedback_status',
			'value'   => $status,
			'compare' => '=',
		),
	);
}

/**
 * Count feedback entries by workflow status.
 *
 * @return array<string, int>
 */
function a11y_widget_get_feedback_status_counts() {
	$status_choices = a11y_widget_get_feedback_status_choices();
	$counts         = array_fill_keys( array_keys( $status_choices ), 0 );
	$counts['all']  = 0;
	$feedback_ids   = get_posts(
		array(
			'post_type'      => a11y_widget_get_feedback_post_type(),
			'post_status'    => 'private',
			'posts_per_page' => -1,
			'fields'         => 'ids',
			'no_found_rows'  => true,
		)
	);

	foreach ( $feedback_ids as $feedback_id ) {
		$status = get_post_meta( (int) $feedback_id, '_a11y_widget_feedback_status', true );

		if ( ! isset( $status_choices[ $status ] ) ) {
			$status = 'new';
		}

		++$counts[ $status ];
		++$counts['all'];
	}

	return $counts;
}

/**
 * Count new feedback for the administration menu badge.
 *
 * @return int
 */
function a11y_widget_get_feedback_new_count() {
	$feedback_query = new WP_Query(
		array(
			'post_type'      => a11y_widget_get_feedback_post_type(),
			'post_status'    => 'private',
			'posts_per_page' => 1,
			'fields'         => 'ids',
			// phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_query -- This bounded private status count is displayed only to administrators.
			'meta_query'     => a11y_widget_get_feedback_status_meta_query( 'new' ),
			'no_found_rows'  => false,
		)
	);

	return (int) $feedback_query->found_posts;
}

/**
 * Return the compact visible label for a new-feedback menu badge.
 *
 * @param int $count New feedback count.
 *
 * @return string
 */
function a11y_widget_get_feedback_new_badge_label( $count ) {
	$count = max( 0, absint( $count ) );

	if ( 0 === $count ) {
		return '';
	}

	if ( $count > 99 ) {
		return '99+';
	}

	return number_format_i18n( $count );
}

/**
 * Archive a submitted list of private widget feedback IDs.
 *
 * The caller remains responsible for capabilities and nonce verification.
 *
 * @param mixed $submitted_ids Submitted feedback IDs.
 *
 * @return array{updated: int[], invalid: int[]}
 */
function a11y_widget_archive_feedback_items( $submitted_ids ) {
	$feedback_ids = is_array( $submitted_ids ) ? array_unique( array_filter( array_map( 'absint', $submitted_ids ) ) ) : array();
	$result       = array(
		'updated' => array(),
		'invalid' => array(),
	);

	foreach ( $feedback_ids as $feedback_id ) {
		$feedback_item = a11y_widget_get_feedback_item( $feedback_id );

		if ( ! $feedback_item ) {
			$result['invalid'][] = $feedback_id;
			continue;
		}

		update_post_meta( $feedback_id, '_a11y_widget_feedback_status', 'archived' );
		$result['updated'][] = $feedback_id;
	}

	return $result;
}

/**
 * Delete feedback entries matching a private admin query.
 *
 * @param array<string, mixed> $query_args Additional query arguments.
 *
 * @return int
 */
function a11y_widget_delete_feedback_posts( $query_args ) {
	$feedback_ids = get_posts(
		array_merge(
			$query_args,
			array(
				'post_type'      => a11y_widget_get_feedback_post_type(),
				'post_status'    => 'private',
				'posts_per_page' => -1,
				'fields'         => 'ids',
				'no_found_rows'  => true,
			)
		)
	);
	$deleted      = 0;

	foreach ( $feedback_ids as $feedback_id ) {
		$result = wp_delete_post( (int) $feedback_id, true );

		if ( $result ) {
			++$deleted;
		}
	}

	return $deleted;
}

/**
 * Permanently delete feedback entries older than the configured retention.
 *
 * @return int Number of deleted entries.
 */
function a11y_widget_purge_expired_feedback_posts() {
	$retention = a11y_widget_get_feedback_retention_days();

	if ( 'unlimited' === $retention ) {
		return 0;
	}

	return a11y_widget_delete_feedback_posts(
		array(
			'date_query' => array(
				array(
					'column'    => 'post_date',
					'before'    => absint( $retention ) . ' days ago',
					'inclusive' => false,
				),
			),
		)
	);
}

/**
 * Handle feedback status changes from the administration.
 */
function a11y_widget_handle_feedback_status_update() {
	if ( ! current_user_can( 'manage_options' ) ) {
		wp_die( esc_html__( 'You do not have permission to modify these returns.', 'a11y-widget' ) );
	}

	$feedback_id = isset( $_POST['feedback_id'] ) ? absint( wp_unslash( $_POST['feedback_id'] ) ) : 0;

	check_admin_referer( 'a11y_widget_update_feedback_status_' . $feedback_id );

	$post = a11y_widget_get_feedback_item( $feedback_id );

	if ( ! $post ) {
		a11y_widget_redirect_feedback_admin( 'invalid_feedback' );
	}

	$statuses = a11y_widget_get_feedback_status_choices();
	$status   = isset( $_POST['feedback_status'] ) ? sanitize_key( (string) wp_unslash( $_POST['feedback_status'] ) ) : 'new';

	if ( ! isset( $statuses[ $status ] ) ) {
		$status = 'new';
	}

	update_post_meta( $feedback_id, '_a11y_widget_feedback_status', $status );
	$redirect_args = a11y_widget_get_feedback_redirect_args_from_post( $feedback_id );

	a11y_widget_redirect_feedback_admin( 'status_updated', $redirect_args );
}
add_action( 'admin_post_a11y_widget_update_feedback_status', 'a11y_widget_handle_feedback_status_update' );

/**
 * Update the private internal note attached to a feedback entry.
 */
function a11y_widget_handle_feedback_note_update() {
	if ( ! current_user_can( 'manage_options' ) ) {
		wp_die( esc_html__( 'You do not have permission to modify these returns.', 'a11y-widget' ) );
	}

	$feedback_id = isset( $_POST['feedback_id'] ) ? absint( wp_unslash( $_POST['feedback_id'] ) ) : 0;

	check_admin_referer( 'a11y_widget_update_feedback_note_' . $feedback_id );

	$post = a11y_widget_get_feedback_item( $feedback_id );

	if ( ! $post ) {
		a11y_widget_redirect_feedback_admin( 'invalid_feedback' );
	}

	$note = isset( $_POST['feedback_internal_note'] )
		? sanitize_textarea_field( (string) wp_unslash( $_POST['feedback_internal_note'] ) )
		: '';

	if ( '' === $note ) {
		delete_post_meta( $feedback_id, '_a11y_widget_feedback_internal_note' );
	} else {
		update_post_meta( $feedback_id, '_a11y_widget_feedback_internal_note', $note );
	}

	a11y_widget_redirect_feedback_admin(
		'note_updated',
		a11y_widget_get_feedback_redirect_args_from_post( $feedback_id )
	);
}
add_action( 'admin_post_a11y_widget_update_feedback_note', 'a11y_widget_handle_feedback_note_update' );

/**
 * Permanently delete a feedback entry from the administration.
 */
function a11y_widget_handle_feedback_delete() {
	if ( ! current_user_can( 'manage_options' ) ) {
		wp_die( esc_html__( 'You do not have permission to delete these returns.', 'a11y-widget' ) );
	}

	$feedback_id = isset( $_POST['feedback_id'] ) ? absint( wp_unslash( $_POST['feedback_id'] ) ) : 0;

	check_admin_referer( 'a11y_widget_delete_feedback_' . $feedback_id );

	$post = a11y_widget_get_feedback_item( $feedback_id );

	if ( ! $post ) {
		a11y_widget_redirect_feedback_admin( 'invalid_feedback' );
	}

	wp_delete_post( $feedback_id, true );
	$redirect_args = a11y_widget_get_feedback_redirect_args_from_post();

	a11y_widget_redirect_feedback_admin( 'deleted', $redirect_args );
}
add_action( 'admin_post_a11y_widget_delete_feedback', 'a11y_widget_handle_feedback_delete' );

/**
 * Archive selected private feedback entries.
 */
function a11y_widget_handle_feedback_bulk_archive() {
	if ( ! current_user_can( 'manage_options' ) ) {
		wp_die( esc_html__( 'You do not have permission to modify these returns.', 'a11y-widget' ) );
	}

	check_admin_referer( 'a11y_widget_bulk_archive_feedback' );

	// phpcs:ignore WordPress.Security.ValidatedSanitizedInput.InputNotSanitized -- The helper converts the submitted array to unique positive IDs before using it.
	$submitted_ids = isset( $_POST['feedback_ids'] ) && is_array( $_POST['feedback_ids'] ) ? wp_unslash( $_POST['feedback_ids'] ) : array();
	// phpcs:ignore WordPress.Security.ValidatedSanitizedInput.InputNotSanitized -- The helper converts the submitted array to unique positive IDs before using it.
	$result   = a11y_widget_archive_feedback_items( $submitted_ids );
	$archived = count( $result['updated'] );
	$ignored  = count( $result['invalid'] );

	$redirect_args                        = a11y_widget_get_feedback_redirect_args_from_post();
	$redirect_args['a11y_feedback_count'] = (string) $archived;

	if ( $ignored > 0 ) {
		$redirect_args['a11y_feedback_ignored'] = (string) $ignored;
	}

	a11y_widget_redirect_feedback_admin( 'bulk_archived', $redirect_args );
}
add_action( 'admin_post_a11y_widget_bulk_archive_feedback', 'a11y_widget_handle_feedback_bulk_archive' );

/**
 * Permanently delete archived feedback entries.
 */
function a11y_widget_handle_feedback_purge_archived() {
	if ( ! current_user_can( 'manage_options' ) ) {
		wp_die( esc_html__( 'You do not have permission to purge these returns.', 'a11y-widget' ) );
	}

	check_admin_referer( 'a11y_widget_purge_archived_feedback' );

	$deleted = a11y_widget_delete_feedback_posts(
		array(
			// phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_query -- Status is stored as bounded feedback metadata and this maintenance query is administrator-triggered.
			'meta_query' => array(
				array(
					'key'     => '_a11y_widget_feedback_status',
					'value'   => 'archived',
					'compare' => '=',
				),
			),
		)
	);

	a11y_widget_redirect_feedback_admin(
		'purged_archived',
		array_merge( a11y_widget_get_feedback_redirect_args_from_post(), array( 'a11y_feedback_count' => (string) $deleted ) )
	);
}
add_action( 'admin_post_a11y_widget_purge_archived_feedback', 'a11y_widget_handle_feedback_purge_archived' );

/**
 * Permanently delete feedback entries older than the configured retention.
 */
function a11y_widget_handle_feedback_purge_old() {
	if ( ! current_user_can( 'manage_options' ) ) {
		wp_die( esc_html__( 'You do not have permission to purge these returns.', 'a11y-widget' ) );
	}

	check_admin_referer( 'a11y_widget_purge_old_feedback' );

	$retention = a11y_widget_get_feedback_retention_days();

	if ( 'unlimited' === $retention ) {
		a11y_widget_redirect_feedback_admin( 'retention_unlimited' );
	}

	$deleted = a11y_widget_purge_expired_feedback_posts();

	a11y_widget_redirect_feedback_admin(
		'purged_old',
		array_merge( a11y_widget_get_feedback_redirect_args_from_post(), array( 'a11y_feedback_count' => (string) $deleted ) )
	);
}
add_action( 'admin_post_a11y_widget_purge_old_feedback', 'a11y_widget_handle_feedback_purge_old' );

/**
 * Prefix CSV cells that spreadsheet tools may interpret as formulas.
 *
 * @param mixed $value Raw cell value.
 *
 * @return string
 */
function a11y_widget_escape_feedback_csv_cell( $value ) {
	$value = (string) $value;

	if ( preg_match( '/^\s*[=+\-@]/', $value ) ) {
		return "'" . $value;
	}

	return $value;
}

/**
 * Write one sanitized CSV row.
 *
 * @param resource     $output Output stream.
 * @param array<mixed> $row    Row cells.
 */
function a11y_widget_put_feedback_csv_row( $output, $row ) {
	fputcsv(
		$output,
		array_map( 'a11y_widget_escape_feedback_csv_cell', $row ),
		';'
	);
}

/**
 * Export stored feedback as a CSV file for internal follow-up.
 */
function a11y_widget_handle_feedback_export() {
	if ( ! current_user_can( 'manage_options' ) ) {
		wp_die( esc_html__( 'You do not have permission to export these returns.', 'a11y-widget' ) );
	}

	check_admin_referer( 'a11y_widget_export_feedback' );

	$rating_choices = a11y_widget_get_feedback_rating_choices();
	$status_choices = a11y_widget_get_feedback_status_choices();
	$status_filter  = a11y_widget_get_feedback_status_filter_from_request();
	$search         = a11y_widget_get_feedback_search_from_request();
	$query_args     = array(
		'post_type'      => a11y_widget_get_feedback_post_type(),
		'post_status'    => 'private',
		'posts_per_page' => -1,
		'orderby'        => 'date',
		'order'          => 'DESC',
		'no_found_rows'  => true,
	);
	$meta_query     = a11y_widget_get_feedback_status_meta_query( $status_filter );

	if ( ! empty( $meta_query ) ) {
		// phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_query -- Required to export the selected bounded feedback status.
		$query_args['meta_query'] = $meta_query;
	}

	if ( '' !== $search ) {
		$query_args['s'] = $search;
	}

	$feedback_items = get_posts( $query_args );
	$filename_part  = '' !== $status_filter ? '-' . sanitize_file_name( $status_filter ) : '';

	nocache_headers();
	header( 'Content-Type: text/csv; charset=utf-8' );
	header( 'Content-Disposition: attachment; filename=a11y-widget-retours' . $filename_part . '-' . gmdate( 'Y-m-d' ) . '.csv' );

	$output = fopen( 'php://output', 'w' );

	if ( false === $output ) {
		exit;
	}

	// phpcs:ignore WordPress.WP.AlternativeFunctions.file_system_operations_fwrite -- Writes the UTF-8 BOM to the response stream, not to the server filesystem.
	fwrite( $output, "\xEF\xBB\xBF" );
	a11y_widget_put_feedback_csv_row(
		$output,
		array(
			'date',
			'statut',
			'aide_percue',
			'page',
			'commentaire',
			'note_interne',
			'profil',
			'fonctions_actives',
		)
	);

	foreach ( $feedback_items as $feedback_item ) {
		$rating   = get_post_meta( $feedback_item->ID, '_a11y_widget_feedback_rating', true );
		$status   = get_post_meta( $feedback_item->ID, '_a11y_widget_feedback_status', true );
		$page     = get_post_meta( $feedback_item->ID, '_a11y_widget_feedback_page_url', true );
		$profile  = get_post_meta( $feedback_item->ID, '_a11y_widget_feedback_profile', true );
		$features = get_post_meta( $feedback_item->ID, '_a11y_widget_feedback_features', true );
		$note     = get_post_meta( $feedback_item->ID, '_a11y_widget_feedback_internal_note', true );

		if ( ! is_array( $features ) ) {
			$features = array();
		}

		a11y_widget_put_feedback_csv_row(
			$output,
			array(
				get_the_date( 'Y-m-d H:i:s', $feedback_item ),
				isset( $status_choices[ $status ] ) ? $status_choices[ $status ] : $status_choices['new'],
				isset( $rating_choices[ $rating ] ) ? $rating_choices[ $rating ] : __( 'Not specified', 'a11y-widget' ),
				(string) $page,
				(string) $feedback_item->post_content,
				(string) $note,
				(string) $profile,
				implode( ', ', array_map( 'sanitize_key', $features ) ),
			)
		);
	}

	// phpcs:ignore WordPress.WP.AlternativeFunctions.file_system_operations_fclose -- Closes the response stream opened above.
	fclose( $output );
	exit;
}
add_action( 'admin_post_a11y_widget_export_feedback', 'a11y_widget_handle_feedback_export' );

/**
 * Render the admin page that lets site administrators hide specific features.
 */
function a11y_widget_render_admin_page() {
	if ( ! current_user_can( 'manage_options' ) ) {
		return;
	}

	$sections                 = a11y_widget_get_sections();
	$disabled                 = a11y_widget_get_disabled_features();
	$disabled_lookup          = array_fill_keys( $disabled, true );
	$force_all_features       = a11y_widget_force_all_features_enabled();
	$force_all_option_key     = a11y_widget_get_force_all_features_option_name();
	$layout_option_key        = a11y_widget_get_feature_layout_option_name();
	$subfeature_layout_key    = a11y_widget_get_subfeature_layout_option_name();
	$stored_subfeature_layout = a11y_widget_get_subfeature_layout();
	$section_order_option     = a11y_widget_get_section_order_option_name();
	$section_order_slugs      = array_filter( array_map( 'sanitize_title', wp_list_pluck( $sections, 'slug' ) ) );
	$section_order_value      = implode( ',', $section_order_slugs );
	$heading_option_key       = a11y_widget_get_reading_guide_heading_levels_option_name();
	$heading_levels           = a11y_widget_get_reading_guide_heading_levels();
	$available_headings       = array( 'h1', 'h2', 'h3', 'h4', 'h5', 'h6' );
	$syllable_option_key      = a11y_widget_get_reading_guide_syllable_selector_option_name();
	$syllable_selectors       = a11y_widget_get_reading_guide_syllable_selector();
	$logo_option_key          = a11y_widget_get_launcher_logo_option_name();
	$logo_variants            = a11y_widget_get_launcher_logo_variants();
	$selected_logo            = a11y_widget_get_launcher_logo();
	$logo_scale_option_key    = a11y_widget_get_launcher_logo_scale_option_name();
	$logo_scale_value         = a11y_widget_get_launcher_logo_scale();
	$logo_scale_choices       = array( 1, 1.5, 2, 3, 5 );
	$logo_preview_scale       = (float) $logo_scale_value;

	if ( $logo_preview_scale <= 0 ) {
		$logo_preview_scale = a11y_widget_get_launcher_logo_scale_default();
	}

	$logo_preview_scale_css      = rtrim( rtrim( number_format( $logo_preview_scale, 2, '.', '' ), '0' ), '.' );
	$logo_preview_style          = sprintf(
		'--a11y-launcher-preview-scale: %s;',
		$logo_preview_scale_css
	);
	$background_mode_option      = a11y_widget_get_background_mode_option_name();
	$background_mode_value       = a11y_widget_get_background_mode();
	$content_scope_option        = a11y_widget_get_content_scope_option_name();
	$content_scope_value         = a11y_widget_get_stored_content_scope();
	$content_scope_choices       = a11y_widget_get_content_scope_choices();
	$public_locale_option        = a11y_widget_get_public_locale_option_name();
	$public_locale_value         = a11y_widget_get_public_locale_setting();
	$public_locale_choices       = array(
		'auto'  => __( 'Site language (automatic)', 'a11y-widget' ),
		'fr_FR' => __( 'French', 'a11y-widget' ),
		'en_US' => __( 'English', 'a11y-widget' ),
	);
	$delete_data_option          = a11y_widget_get_delete_data_on_uninstall_option_name();
	$delete_data_enabled         = a11y_widget_delete_data_on_uninstall_enabled();
	$visual_option_key           = a11y_widget_get_visual_options_option_name();
	$visual_options              = a11y_widget_get_visual_options();
	$visual_presets              = a11y_widget_get_visual_theme_presets();
	$statement_option_key        = a11y_widget_get_accessibility_statement_option_name();
	$statement_options           = a11y_widget_get_accessibility_statement_options();
	$statement_status_choices    = a11y_widget_get_accessibility_statement_status_choices();
	$audit_admin_url             = a11y_widget_get_audit_admin_url();
	$rgaa_audit_admin_url        = a11y_widget_get_rgaa_audit_admin_url();
	$feedback_collection_key     = a11y_widget_get_feedback_collection_option_name();
	$feedback_collection_enabled = a11y_widget_feedback_collection_enabled();
	$feedback_retention_key      = a11y_widget_get_feedback_retention_option_name();
	$feedback_retention_value    = a11y_widget_get_feedback_retention_days();
	$feedback_retention_choices  = a11y_widget_get_feedback_retention_choices();
	$configuration_export_url    = wp_nonce_url(
		add_query_arg(
			array( 'action' => 'a11y_widget_export_configuration' ),
			admin_url( 'admin-post.php' )
		),
		'a11y_widget_export_configuration'
	);
	// phpcs:ignore WordPress.Security.NonceVerification.Recommended -- Read-only redirect notice key produced by the nonce-protected import handler.
	$configuration_message_key = isset( $_GET['a11y_config_message'] ) ? sanitize_key( (string) wp_unslash( $_GET['a11y_config_message'] ) ) : '';
	// phpcs:ignore WordPress.Security.NonceVerification.Recommended -- Read-only redirect notice count produced by the nonce-protected import handler.
	$configuration_import_count = isset( $_GET['a11y_config_count'] ) ? absint( wp_unslash( $_GET['a11y_config_count'] ) ) : 0;
	// phpcs:ignore WordPress.Security.NonceVerification.Recommended -- Random user-bound token only reads a short-lived preview; mutations require dedicated nonces.
	$configuration_import_token = isset( $_GET['a11y_config_token'] ) ? sanitize_key( (string) wp_unslash( $_GET['a11y_config_token'] ) ) : '';
	$configuration_preview      = '' !== $configuration_import_token ? a11y_widget_get_configuration_import_preview( $configuration_import_token ) : false;
	$configuration_messages     = array(
		'imported'                         => sprintf(
			/* translators: %d: imported setting count */
			_n( 'Configuration imported. %d setting updated.', 'Configuration imported. %d settings updated.', max( 1, $configuration_import_count ), 'a11y-widget' ),
			$configuration_import_count
		),
		'a11y_widget_import_invalid'       => __( 'The JSON provided is not compatible with this version of the export.', 'a11y-widget' ),
		'a11y_widget_import_file'          => __( 'No valid JSON was provided for the import.', 'a11y-widget' ),
		'a11y_widget_import_unknown'       => __( 'The import contains unrecognized settings and was rejected.', 'a11y-widget' ),
		'a11y_widget_import_unknown_value' => __( 'The import contains an unrecognized value and was rejected.', 'a11y-widget' ),
		'a11y_widget_import_no_changes'    => __( 'This configuration does not change any recognized setting.', 'a11y-widget' ),
		'a11y_widget_import_expired'       => __( 'This import preview has expired or has already been used. Start again.', 'a11y-widget' ),
		'import_cancelled'                 => __( 'The pending import was cancelled without changing settings.', 'a11y-widget' ),
	);

	if ( 'import_preview' === $configuration_message_key && false === $configuration_preview ) {
		$configuration_message_key = 'a11y_widget_import_expired';
	}
	$visual_color_fields     = array(
		'primary'          => array(
			'label'       => __( 'Main color', 'a11y-widget' ),
			'description' => __( 'Used for button, main actions and panel accents.', 'a11y-widget' ),
		),
		'primary_contrast' => array(
			'label'       => __( 'Text on main color', 'a11y-widget' ),
			'description' => __( 'Color of text or icons displayed on the main color.', 'a11y-widget' ),
		),
		'surface'          => array(
			'label'       => __( 'Panel surface', 'a11y-widget' ),
			'description' => __( 'Main background of the widget panel.', 'a11y-widget' ),
		),
		'surface_elev'     => array(
			'label'       => __( 'Secondary surface', 'a11y-widget' ),
			'description' => __( 'Background of headers, panel footers and slightly highlighted areas.', 'a11y-widget' ),
		),
		'text'             => array(
			'label'       => __( 'Main text', 'a11y-widget' ),
			'description' => __( 'Main color of labels in the panel.', 'a11y-widget' ),
		),
		'text_subtle'      => array(
			'label'       => __( 'Secondary text', 'a11y-widget' ),
			'description' => __( 'Color of descriptions and less priority information.', 'a11y-widget' ),
		),
		'border'           => array(
			'label'       => __( 'Borders', 'a11y-widget' ),
			'description' => __( 'Color of separators, borders and internal cards.', 'a11y-widget' ),
		),
	);
	$background_mode_choices = array(
		'modal'       => array(
			'label'       => __( 'Modal mode (site in frozen background)', 'a11y-widget' ),
			'description' => __( 'Hides the background, locks scrolling, and traps the focus in the module.', 'a11y-widget' ),
		),
		'interactive' => array(
			'label'       => __( 'Interactive mode (manipulatable site)', 'a11y-widget' ),
			'description' => __( 'Leaves the page active: no mask, no scroll lock and no focus trap.', 'a11y-widget' ),
		),
	);
	?>
	<div class="wrap a11y-widget-admin">
		<h1><?php esc_html_e( 'Accessibility widget settings', 'a11y-widget' ); ?></h1>
		<p class="a11y-widget-admin__intro">
			<?php esc_html_e( 'All features are active by default. Uncheck the ones you want to hide from end users.', 'a11y-widget' ); ?>
		</p>

		<?php if ( isset( $configuration_messages[ $configuration_message_key ] ) ) : ?>
			<div class="notice <?php echo in_array( $configuration_message_key, array( 'imported', 'import_cancelled' ), true ) ? 'notice-success' : 'notice-error'; ?> is-dismissible">
				<p><?php echo esc_html( $configuration_messages[ $configuration_message_key ] ); ?></p>
			</div>
		<?php endif; ?>

		<nav class="nav-tab-wrapper a11y-widget-admin-tabs" aria-label="<?php echo esc_attr__( 'Widget settings sections', 'a11y-widget' ); ?>" data-a11y-settings-tabs>
			<a id="a11y-widget-tab-behavior" class="nav-tab" href="#a11y-widget-settings-behavior" data-a11y-settings-tab data-a11y-settings-owner="behavior"><?php esc_html_e( 'Behavior', 'a11y-widget' ); ?></a>
			<a id="a11y-widget-tab-visual" class="nav-tab" href="#a11y-widget-settings-visual" data-a11y-settings-tab data-a11y-settings-owner="visual"><?php esc_html_e( 'Personalization', 'a11y-widget' ); ?></a>
			<a id="a11y-widget-tab-features" class="nav-tab" href="#a11y-widget-settings-features" data-a11y-settings-tab data-a11y-settings-owner="features"><?php esc_html_e( 'Features', 'a11y-widget' ); ?></a>
			<a id="a11y-widget-tab-reading" class="nav-tab" href="#a11y-widget-settings-reading" data-a11y-settings-tab data-a11y-settings-owner="reading"><?php esc_html_e( 'Reading', 'a11y-widget' ); ?></a>
			<a id="a11y-widget-tab-statement" class="nav-tab" href="#a11y-widget-settings-statement" data-a11y-settings-tab data-a11y-settings-owner="statement"><?php esc_html_e( 'Statement', 'a11y-widget' ); ?></a>
			<a id="a11y-widget-tab-feedback" class="nav-tab" href="#a11y-widget-settings-feedback" data-a11y-settings-tab data-a11y-settings-owner="feedback"><?php esc_html_e( 'Returns', 'a11y-widget' ); ?></a>
			<a id="a11y-widget-tab-config" class="nav-tab" href="#a11y-widget-settings-config" data-a11y-settings-tab data-a11y-settings-owner="config"><?php esc_html_e( 'Configuration', 'a11y-widget' ); ?></a>
		</nav>

		<form method="post" action="options.php" class="a11y-widget-admin-settings-form" data-a11y-widget-settings-form>
			<?php settings_fields( 'a11y_widget_settings' ); ?>
			<p
				class="screen-reader-text"
				data-a11y-widget-reorder-status
				data-moved-to-position="<?php echo esc_attr__( 'moved to position', 'a11y-widget' ); ?>"
				data-of="<?php echo esc_attr__( 'of', 'a11y-widget' ); ?>"
				aria-live="polite"
				aria-atomic="true"
			></p>

			<fieldset id="a11y-widget-settings-behavior" class="a11y-widget-admin-card a11y-widget-admin-background" data-a11y-settings-panel-owner="behavior">
				<legend><?php esc_html_e( 'Background Site Behavior', 'a11y-widget' ); ?></legend>
				<p class="description">
					<?php esc_html_e( 'Choose whether opening the module should freeze the site or leave it accessible.', 'a11y-widget' ); ?>
				</p>
				<?php
				foreach ( $background_mode_choices as $mode_slug => $mode_data ) :
					$mode_slug = sanitize_key( $mode_slug );
					$input_id  = 'a11y-widget-background-mode-' . $mode_slug;
					$label     = isset( $mode_data['label'] ) ? (string) $mode_data['label'] : '';
					$help      = isset( $mode_data['description'] ) ? (string) $mode_data['description'] : '';
					?>
					<div class="a11y-widget-admin-background__option">
						<label for="<?php echo esc_attr( $input_id ); ?>">
							<input
								type="radio"
								name="<?php echo esc_attr( $background_mode_option ); ?>"
								id="<?php echo esc_attr( $input_id ); ?>"
								value="<?php echo esc_attr( $mode_slug ); ?>"
								<?php checked( $background_mode_value, $mode_slug ); ?>
							/>
							<span class="a11y-widget-admin-background__label"><?php echo esc_html( $label ); ?></span>
						</label>
						<?php if ( '' !== trim( $help ) ) : ?>
							<p class="description"><?php echo esc_html( $help ); ?></p>
						<?php endif; ?>
					</div>
				<?php endforeach; ?>
			</fieldset>

			<fieldset class="a11y-widget-admin-card" data-a11y-settings-panel-owner="behavior">
				<legend><?php esc_html_e( 'Scope of transformations', 'a11y-widget' ); ?></legend>
				<label for="a11y-widget-content-scope"><?php esc_html_e( 'Editable content area', 'a11y-widget' ); ?></label>
				<select id="a11y-widget-content-scope" name="<?php echo esc_attr( $content_scope_option ); ?>">
					<?php foreach ( $content_scope_choices as $scope_selector => $scope_label ) : ?>
						<option value="<?php echo esc_attr( $scope_selector ); ?>" <?php selected( $content_scope_value, $scope_selector ); ?>>
							<?php echo esc_html( $scope_label ); ?>
						</option>
					<?php endforeach; ?>
				</select>
				<p class="description">
					<?php esc_html_e( '"Whole Page" preserves historical behavior. Limiting to main content reduces conflicts with header, footer, and third-party tools. Items marked data-a11y-exempt always remain excluded.', 'a11y-widget' ); ?>
				</p>
				<p>
					<a class="button button-secondary" href="<?php echo esc_url( admin_url( 'admin.php?page=a11y-widget-scope' ) ); ?>">
						<?php esc_html_e( 'Open the scope and exclusions wizard', 'a11y-widget' ); ?>
					</a>
				</p>
			</fieldset>

			<fieldset class="a11y-widget-admin-card" data-a11y-settings-panel-owner="behavior">
				<legend><?php esc_html_e( 'Public widget language', 'a11y-widget' ); ?></legend>
				<label for="a11y-widget-public-locale"><?php esc_html_e( 'Interface language', 'a11y-widget' ); ?></label>
				<select id="a11y-widget-public-locale" name="<?php echo esc_attr( $public_locale_option ); ?>">
					<?php foreach ( $public_locale_choices as $locale_value => $locale_label ) : ?>
						<option value="<?php echo esc_attr( $locale_value ); ?>" <?php selected( $public_locale_value, $locale_value ); ?>>
							<?php echo esc_html( $locale_label ); ?>
						</option>
					<?php endforeach; ?>
				</select>
				<p class="description">
					<?php esc_html_e( 'This choice only translates the widget interface. It never translates the content of the site.', 'a11y-widget' ); ?>
				</p>
			</fieldset>

			<fieldset class="a11y-widget-admin-card a11y-widget-admin-launcher" data-a11y-settings-panel-owner="behavior">
				<?php $launcher_legend_id = 'a11y-widget-launcher-logo-legend'; ?>
				<legend id="<?php echo esc_attr( $launcher_legend_id ); ?>"><?php esc_html_e( 'Launcher button logo', 'a11y-widget' ); ?></legend>
				<p class="description">
					<?php esc_html_e( 'Choose the logo displayed on the floating button and in the module header.', 'a11y-widget' ); ?>
				</p>
				<div class="a11y-widget-admin-launcher__field">
					<label for="a11y-widget-launcher-logo-scale"><?php esc_html_e( 'Logo size', 'a11y-widget' ); ?></label>
					<select
						id="a11y-widget-launcher-logo-scale"
						name="<?php echo esc_attr( $logo_scale_option_key ); ?>"
					>
						<?php
						foreach ( $logo_scale_choices as $scale_choice ) :
							$precision     = floor( $scale_choice ) === (float) $scale_choice ? 0 : 1;
							$display_value = number_format_i18n( $scale_choice, $precision );
							?>
							<option value="<?php echo esc_attr( $scale_choice ); ?>" <?php selected( $logo_scale_value, $scale_choice ); ?>>
								<?php
								// translators: %s is the configured launcher logo scale.
								echo esc_html( sprintf( __( '×%s', 'a11y-widget' ), $display_value ) );
								?>
							</option>
						<?php endforeach; ?>
					</select>
				</div>
				<?php if ( empty( $logo_variants ) ) : ?>
					<p class="description a11y-widget-admin-launcher__empty">
						<?php esc_html_e( 'No logo variations are available at this time.', 'a11y-widget' ); ?>
					</p>
				<?php else : ?>
					<div
						class="a11y-widget-admin-launcher__choices"
						role="group"
						aria-labelledby="<?php echo esc_attr( $launcher_legend_id ); ?>"
						data-launcher-choice-group
					>
						<?php
						foreach ( $logo_variants as $logo_slug => $logo_data ) :
							$input_id = 'a11y-widget-launcher-logo-' . $logo_slug;
							$label    = isset( $logo_data['label'] ) ? $logo_data['label'] : '';
							$svg      = isset( $logo_data['svg'] ) ? (string) $logo_data['svg'] : '';

							if ( function_exists( 'a11y_widget_get_launcher_logo_image_markup' ) ) {
								$preview_markup = a11y_widget_get_launcher_logo_image_markup( $logo_slug, 'admin' );
							} else {
								$preview_markup = $svg;

								if ( '' !== $preview_markup && function_exists( 'a11y_widget_prepare_logo_svg_markup' ) ) {
									$preview_markup = a11y_widget_prepare_logo_svg_markup( $preview_markup, $logo_slug, 'admin' );
								}
							}
							?>
							<div class="a11y-widget-admin-launcher__option">
								<label class="a11y-widget-admin-launcher__label" for="<?php echo esc_attr( $input_id ); ?>">
									<input
										type="radio"
										name="<?php echo esc_attr( $logo_option_key ); ?>"
										id="<?php echo esc_attr( $input_id ); ?>"
										value="<?php echo esc_attr( $logo_slug ); ?>"
										<?php checked( $logo_slug === $selected_logo ); ?>
										data-launcher-choice
									/>
									<span class="a11y-widget-admin-launcher__details">
										<span class="a11y-widget-admin-launcher__preview" aria-hidden="true" style="<?php echo esc_attr( $logo_preview_style ); ?>"><?php echo $preview_markup; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?></span>
										<span class="a11y-widget-admin-launcher__name"><?php echo esc_html( $label ); ?></span>
									</span>
								</label>
							</div>
						<?php endforeach; ?>
					</div>
				<?php endif; ?>
			</fieldset>

			<fieldset id="a11y-widget-settings-visual" class="a11y-widget-admin-card a11y-widget-admin-appearance" data-a11y-settings-panel-owner="visual">
				<legend><?php esc_html_e( 'Visual customization', 'a11y-widget' ); ?></legend>
				<p class="description">
					<?php esc_html_e( 'Customize the appearance of the widget on the site side. The name and positioning of the application remain unchanged.', 'a11y-widget' ); ?>
				</p>

				<div class="a11y-widget-admin-appearance__presets" role="radiogroup" data-visual-theme-group aria-label="<?php echo esc_attr__( 'Widget visual theme', 'a11y-widget' ); ?>">
					<?php
					foreach ( $visual_presets as $preset_slug => $preset_data ) :
						$preset_slug        = sanitize_key( $preset_slug );
						$preset_id          = 'a11y-widget-visual-theme-' . $preset_slug;
						$preset_label       = isset( $preset_data['label'] ) ? (string) $preset_data['label'] : $preset_slug;
						$preset_description = isset( $preset_data['description'] ) ? (string) $preset_data['description'] : '';
						?>
						<?php
						$preset_checked = ( isset( $visual_options['theme'] ) ? $visual_options['theme'] : 'mobls' ) === $preset_slug;
						?>
						<label class="a11y-widget-admin-appearance__preset<?php echo $preset_checked ? ' a11y-widget-admin-appearance__preset--checked' : ''; ?>" for="<?php echo esc_attr( $preset_id ); ?>">
							<input
								type="radio"
								id="<?php echo esc_attr( $preset_id ); ?>"
								name="<?php echo esc_attr( $visual_option_key ); ?>[theme]"
								value="<?php echo esc_attr( $preset_slug ); ?>"
								<?php checked( $preset_checked ); ?>
								data-visual-theme-choice
							/>
							<span class="a11y-widget-admin-appearance__preset-body">
								<span class="a11y-widget-admin-appearance__preset-name"><?php echo esc_html( $preset_label ); ?></span>
								<?php if ( '' !== trim( $preset_description ) ) : ?>
									<span class="description"><?php echo esc_html( $preset_description ); ?></span>
								<?php endif; ?>
							</span>
						</label>
					<?php endforeach; ?>
				</div>

				<div class="a11y-widget-admin-appearance__fields">
					<?php
					foreach ( $visual_color_fields as $field_key => $field_data ) :
						$field_key = sanitize_key( $field_key );
						$field_id  = 'a11y-widget-visual-' . $field_key;
						$value     = isset( $visual_options[ $field_key ] ) ? (string) $visual_options[ $field_key ] : '';
						?>
						<div class="a11y-widget-admin-appearance__field">
							<label for="<?php echo esc_attr( $field_id ); ?>"><?php echo esc_html( $field_data['label'] ); ?></label>
							<div class="a11y-widget-admin-appearance__color-control">
								<input
									type="color"
									id="<?php echo esc_attr( $field_id ); ?>"
									name="<?php echo esc_attr( $visual_option_key ); ?>[<?php echo esc_attr( $field_key ); ?>]"
									value="<?php echo esc_attr( $value ); ?>"
								/>
								<code><?php echo esc_html( $value ); ?></code>
							</div>
							<p class="description"><?php echo esc_html( $field_data['description'] ); ?></p>
						</div>
					<?php endforeach; ?>

					<div class="a11y-widget-admin-appearance__field">
						<label for="a11y-widget-visual-radius"><?php esc_html_e( 'Corner radius', 'a11y-widget' ); ?></label>
						<input
							type="number"
							id="a11y-widget-visual-radius"
							name="<?php echo esc_attr( $visual_option_key ); ?>[radius]"
							value="<?php echo esc_attr( isset( $visual_options['radius'] ) ? absint( $visual_options['radius'] ) : 16 ); ?>"
							min="0"
							max="32"
							step="1"
						/>
						<p class="description"><?php esc_html_e( 'Value in pixels, limited to 32 to avoid shapes that are difficult to read.', 'a11y-widget' ); ?></p>
					</div>
				</div>
			</fieldset>

			<fieldset id="a11y-widget-settings-features" class="a11y-widget-admin-card a11y-widget-admin-force-all" data-a11y-settings-panel-owner="features">
				<legend class="screen-reader-text"><?php esc_html_e( 'Feature View', 'a11y-widget' ); ?></legend>
				<label for="a11y-widget-force-all">
					<input type="hidden" name="<?php echo esc_attr( $force_all_option_key ); ?>" value="0" />
					<input
						type="checkbox"
						id="a11y-widget-force-all"
						name="<?php echo esc_attr( $force_all_option_key ); ?>"
						value="1"
						<?php checked( $force_all_features ); ?>
					/>
					<?php esc_html_e( 'Show all widget features', 'a11y-widget' ); ?>
				</label>
				<p class="description">
					<?php esc_html_e( 'When this option is active, all features are displayed and the customization below is ignored.', 'a11y-widget' ); ?>
				</p>
			</fieldset>

			<fieldset id="a11y-widget-settings-reading" class="a11y-widget-admin-card a11y-widget-admin-reading-guide" data-a11y-settings-panel-owner="reading">
				<legend><?php esc_html_e( 'Reading guide: heading levels', 'a11y-widget' ); ?></legend>
				<p class="description">
					<?php esc_html_e( 'Choose the heading levels included in the automatic reading guide summary.', 'a11y-widget' ); ?>
				</p>
				<div class="a11y-widget-admin-reading-guide__choices">
					<?php foreach ( $available_headings as $heading_level ) : ?>
						<label>
							<input
								type="checkbox"
								name="<?php echo esc_attr( $heading_option_key ); ?>[]"
								value="<?php echo esc_attr( $heading_level ); ?>"
								<?php checked( in_array( $heading_level, $heading_levels, true ) ); ?>
							/>
							<?php
							// translators: %s is an HTML heading level such as H2.
							echo esc_html( sprintf( __( 'Titles %s', 'a11y-widget' ), strtoupper( $heading_level ) ) );
							?>
						</label>
					<?php endforeach; ?>
				</div>
				<div class="a11y-widget-admin-reading-guide__field">
					<label for="a11y-widget-reading-guide-syllable-selector"><?php esc_html_e( 'Areas to syllable', 'a11y-widget' ); ?></label>
					<input
						type="text"
						id="a11y-widget-reading-guide-syllable-selector"
						class="regular-text"
						name="<?php echo esc_attr( $syllable_option_key ); ?>"
						value="<?php echo esc_attr( $syllable_selectors ); ?>"
					/>
					<p class="description">
						<?php esc_html_e( 'Specify CSS selectors, separated by commas, to define the elements affected by syllabic separation.', 'a11y-widget' ); ?>
					</p>
				</div>
			</fieldset>

			<fieldset id="a11y-widget-settings-statement" class="a11y-widget-admin-card a11y-widget-admin-statement" data-a11y-settings-panel-owner="statement">
				<legend><?php esc_html_e( 'Accessibility statement', 'a11y-widget' ); ?></legend>
				<p class="description">
					<?php esc_html_e( 'Keep here only what should remain visible in the widget. Detailed compliance monitoring remains on the RGAA_Audit side or in the Audit and monitoring submenu.', 'a11y-widget' ); ?>
				</p>

				<label class="a11y-widget-admin-statement__toggle" for="a11y-widget-statement-enabled">
					<input type="hidden" name="<?php echo esc_attr( $statement_option_key ); ?>[enabled]" value="0" />
					<input
						type="checkbox"
						id="a11y-widget-statement-enabled"
						name="<?php echo esc_attr( $statement_option_key ); ?>[enabled]"
						value="1"
						<?php checked( ! empty( $statement_options['enabled'] ) ); ?>
					/>
					<?php esc_html_e( 'Show declaration in widget', 'a11y-widget' ); ?>
				</label>

				<div class="a11y-widget-admin-statement__fields">
					<div class="a11y-widget-admin-statement__field a11y-widget-admin-statement__field--wide">
						<label for="a11y-widget-statement-declaration-url"><?php esc_html_e( 'URL of published statement', 'a11y-widget' ); ?></label>
						<input
							type="url"
							id="a11y-widget-statement-declaration-url"
							class="regular-text"
							name="<?php echo esc_attr( $statement_option_key ); ?>[declaration_url]"
							value="<?php echo esc_attr( isset( $statement_options['declaration_url'] ) ? $statement_options['declaration_url'] : '' ); ?>"
							placeholder="<?php echo esc_attr( home_url( '/declaration-accessibilite/' ) ); ?>"
						/>
						<p class="description"><?php esc_html_e( 'Public link to the site\'s accessibility statement page.', 'a11y-widget' ); ?></p>
					</div>
				</div>

				<input type="hidden" name="<?php echo esc_attr( $statement_option_key ); ?>[audit_url]" value="<?php echo esc_attr( isset( $statement_options['audit_url'] ) ? $statement_options['audit_url'] : '' ); ?>" />
				<input type="hidden" name="<?php echo esc_attr( $statement_option_key ); ?>[audit_date]" value="<?php echo esc_attr( isset( $statement_options['audit_date'] ) ? $statement_options['audit_date'] : '' ); ?>" />
				<input type="hidden" name="<?php echo esc_attr( $statement_option_key ); ?>[audit_status]" value="<?php echo esc_attr( isset( $statement_options['audit_status'] ) ? $statement_options['audit_status'] : 'not_assessed' ); ?>" />
				<input type="hidden" name="<?php echo esc_attr( $statement_option_key ); ?>[compliance_rate]" value="<?php echo esc_attr( isset( $statement_options['compliance_rate'] ) ? $statement_options['compliance_rate'] : '' ); ?>" />
				<input type="hidden" name="<?php echo esc_attr( $statement_option_key ); ?>[auditor]" value="<?php echo esc_attr( isset( $statement_options['auditor'] ) ? $statement_options['auditor'] : '' ); ?>" />
				<input type="hidden" name="<?php echo esc_attr( $statement_option_key ); ?>[audit_scope]" value="<?php echo esc_attr( isset( $statement_options['audit_scope'] ) ? $statement_options['audit_scope'] : '' ); ?>" />
				<input type="hidden" name="<?php echo esc_attr( $statement_option_key ); ?>[notes]" value="<?php echo esc_attr( isset( $statement_options['notes'] ) ? $statement_options['notes'] : '' ); ?>" />

				<p class="a11y-widget-admin-statement__tool">
					<a href="<?php echo esc_url( $audit_admin_url ); ?>" class="button button-secondary">
						<?php esc_html_e( 'Open Audit and monitoring', 'a11y-widget' ); ?>
					</a>
					<span class="description"><?php esc_html_e( 'The detailed audit information remains in the admin and does not load the widget menu.', 'a11y-widget' ); ?></span>
				</p>
			</fieldset>

			<fieldset id="a11y-widget-settings-feedback" class="a11y-widget-admin-card a11y-widget-admin-feedback-settings" data-a11y-settings-panel-owner="feedback">
				<legend><?php esc_html_e( 'User feedback', 'a11y-widget' ); ?></legend>
				<p class="description">
					<?php esc_html_e( 'Activate this collection only if the site team actually processes the feedback received. Otherwise, no feedback card is displayed in the widget.', 'a11y-widget' ); ?>
				</p>

				<label class="a11y-widget-admin-statement__toggle" for="a11y-widget-feedback-collection-enabled">
					<input type="hidden" name="<?php echo esc_attr( $feedback_collection_key ); ?>" value="0" />
					<input
						type="checkbox"
						id="a11y-widget-feedback-collection-enabled"
						name="<?php echo esc_attr( $feedback_collection_key ); ?>"
						value="1"
						<?php checked( $feedback_collection_enabled ); ?>
					/>
					<?php esc_html_e( 'Collect feedback in WordPress', 'a11y-widget' ); ?>
				</label>

				<div class="a11y-widget-admin-feedback-settings__field">
					<label for="a11y-widget-feedback-retention-days"><?php esc_html_e( 'Shelf life of returns', 'a11y-widget' ); ?></label>
					<select
						id="a11y-widget-feedback-retention-days"
						name="<?php echo esc_attr( $feedback_retention_key ); ?>"
					>
						<?php foreach ( $feedback_retention_choices as $retention_value => $retention_label ) : ?>
							<option value="<?php echo esc_attr( $retention_value ); ?>" <?php selected( $feedback_retention_value, $retention_value ); ?>>
								<?php echo esc_html( $retention_label ); ?>
							</option>
						<?php endforeach; ?>
					</select>
					<p class="description">
						<?php esc_html_e( 'This duration powers the daily auto purge and the manual purge button for expired returns.', 'a11y-widget' ); ?>
					</p>
				</div>

				<p class="a11y-widget-admin-statement__tool">
					<a href="<?php echo esc_url( admin_url( 'admin.php?page=a11y-widget-feedback' ) ); ?>" class="button button-secondary">
						<?php esc_html_e( 'Open received returns', 'a11y-widget' ); ?>
					</a>
					<span class="description"><?php esc_html_e( 'Returns are stored privately in the administration. The widget asks for consent before sending.', 'a11y-widget' ); ?></span>
				</p>
			</fieldset>

			<fieldset class="a11y-widget-admin-card" data-a11y-settings-panel-owner="feedback">
				<legend><?php esc_html_e( 'Retention during uninstallation', 'a11y-widget' ); ?></legend>
				<input type="hidden" name="<?php echo esc_attr( $delete_data_option ); ?>" value="0" />
				<label for="a11y-widget-delete-data-on-uninstall">
					<input
						type="checkbox"
						id="a11y-widget-delete-data-on-uninstall"
						name="<?php echo esc_attr( $delete_data_option ); ?>"
						value="1"
						<?php checked( $delete_data_enabled ); ?>
					/>
					<?php esc_html_e( 'Permanently delete settings and returns during uninstallation', 'a11y-widget' ); ?>
				</label>
				<p class="description">
					<?php esc_html_e( 'Option disabled by default. If checked, uninstallation removes plugin options and all private returns; this action is irreversible.', 'a11y-widget' ); ?>
				</p>
			</fieldset>

			<p class="a11y-widget-admin__hint" data-a11y-settings-panel-owner="features">
				<?php esc_html_e( 'Drag and drop categories and features to rearrange or move them. You can also use the Move up and Move down buttons.', 'a11y-widget' ); ?>
			</p>

			<div class="a11y-widget-admin-feature-tools" data-a11y-feature-tools data-a11y-settings-panel-owner="features">
				<div class="a11y-widget-admin-feature-tools__search">
					<label for="a11y-widget-feature-search"><?php esc_html_e( 'Search features', 'a11y-widget' ); ?></label>
					<input type="search" id="a11y-widget-feature-search" data-a11y-feature-search autocomplete="off" />
				</div>
				<div class="a11y-widget-admin-feature-tools__filters" role="group" aria-label="<?php esc_attr_e( 'Filter features by state', 'a11y-widget' ); ?>">
					<button type="button" class="button button-primary" data-a11y-feature-filter="all" aria-pressed="true"><?php esc_html_e( 'All', 'a11y-widget' ); ?> <span data-a11y-feature-count="all">0</span></button>
					<button type="button" class="button" data-a11y-feature-filter="active" aria-pressed="false"><?php esc_html_e( 'Active', 'a11y-widget' ); ?> <span data-a11y-feature-count="active">0</span></button>
					<button type="button" class="button" data-a11y-feature-filter="inactive" aria-pressed="false"><?php esc_html_e( 'Inactive', 'a11y-widget' ); ?> <span data-a11y-feature-count="inactive">0</span></button>
				</div>
				<p class="a11y-widget-admin-feature-tools__status" data-a11y-feature-filter-status aria-live="polite"></p>
			</div>
			<p class="a11y-widget-admin-empty-state" data-a11y-feature-filter-empty data-a11y-settings-panel-owner="features" hidden><?php esc_html_e( 'No feature matches this search and filter.', 'a11y-widget' ); ?></p>

			<?php if ( empty( $sections ) ) : ?>
				<p class="a11y-widget-admin-empty" data-a11y-settings-panel-owner="features">
					<?php esc_html_e( 'No features are available at the moment.', 'a11y-widget' ); ?>
				</p>
			<?php else : ?>
				<input
					type="hidden"
					data-a11y-settings-panel-owner="features"
					class="a11y-widget-admin-section-order"
					data-section-order-input="true"
					name="<?php echo esc_attr( $section_order_option ); ?>"
					value="<?php echo esc_attr( $section_order_value ); ?>"
				/>
				<div class="a11y-widget-admin-grid" data-a11y-settings-panel-owner="features">
					<?php
					foreach ( $sections as $section ) :
						$section_title = isset( $section['title'] ) ? $section['title'] : '';
						$section_slug  = isset( $section['slug'] ) ? sanitize_title( $section['slug'] ) : '';
						$section_icon  = isset( $section['icon'] ) ? sanitize_key( $section['icon'] ) : '';
						$icon_markup   = '';
						$children      = isset( $section['children'] ) && is_array( $section['children'] ) ? $section['children'] : array();

						if ( '' !== $section_icon && function_exists( 'a11y_widget_get_icon_markup' ) ) {
							$icon_markup = a11y_widget_get_icon_markup(
								$section_icon,
								array(
									'class' => 'a11y-widget-admin-section__icon-svg',
								)
							);
						}

						if ( '' === $section_slug ) {
							continue;
						}
						?>
						<?php
						$section_classes = array(
							'a11y-widget-admin-section',
							'a11y-widget-admin-section--' . $section_slug,
						);
						?>
						<fieldset
							class="<?php echo esc_attr( implode( ' ', $section_classes ) ); ?>"
							data-section="<?php echo esc_attr( $section_slug ); ?>"
							data-reorder-label="<?php echo esc_attr( '' !== $section_title ? wp_strip_all_tags( $section_title ) : $section_slug ); ?>"
						>
							<legend class="a11y-widget-admin-section__title">
								<?php
								$handle_label = sprintf(
									/* translators: %s is the widget category label. */
									__( 'Reorder category %s', 'a11y-widget' ),
									'' !== $section_title ? wp_strip_all_tags( $section_title ) : $section_slug
								);
								$section_move_up_label = sprintf(
									/* translators: %s is the widget category label. */
									__( 'Move category %s up', 'a11y-widget' ),
									'' !== $section_title ? wp_strip_all_tags( $section_title ) : $section_slug
								);
								$section_move_down_label = sprintf(
									/* translators: %s is the widget category label. */
									__( 'Move category %s down', 'a11y-widget' ),
									'' !== $section_title ? wp_strip_all_tags( $section_title ) : $section_slug
								);
								?>
								<button
									type="button"
									class="a11y-widget-admin-section__handle"
									aria-label="<?php echo esc_attr( $handle_label ); ?>"
								>
									<span aria-hidden="true" class="a11y-widget-admin-section__handle-icon">⋮⋮</span>
									<span class="screen-reader-text"><?php echo esc_html( $handle_label ); ?></span>
								</button>
								<div class="a11y-widget-admin-reorder-actions" role="group" aria-label="<?php echo esc_attr( $handle_label ); ?>">
									<button
										type="button"
										class="button button-secondary a11y-widget-admin-reorder-action"
										data-a11y-widget-reorder-action="up"
										data-a11y-widget-reorder-kind="section"
									aria-label="<?php echo esc_attr( $section_move_up_label ); ?>"
									>
										<?php esc_html_e( 'Move up', 'a11y-widget' ); ?>
									</button>
									<button
										type="button"
										class="button button-secondary a11y-widget-admin-reorder-action"
										data-a11y-widget-reorder-action="down"
										data-a11y-widget-reorder-kind="section"
									aria-label="<?php echo esc_attr( $section_move_down_label ); ?>"
									>
										<?php esc_html_e( 'Move down', 'a11y-widget' ); ?>
									</button>
								</div>
								<?php if ( '' !== $icon_markup ) : ?>
									<span class="a11y-widget-admin-section__icon" aria-hidden="true"><?php echo $icon_markup; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?></span>
								<?php endif; ?>
								<span class="a11y-widget-admin-section__title-text"><?php echo esc_html( $section_title ); ?></span>
							</legend>

							<?php
							$layout_input_id = 'a11y-widget-layout-' . $section_slug;
							?>
							<input
								type="hidden"
								id="<?php echo esc_attr( $layout_input_id ); ?>"
								class="a11y-widget-admin-layout"
								name="<?php echo esc_attr( $layout_option_key ); ?>[<?php echo esc_attr( $section_slug ); ?>]"
								value="<?php echo esc_attr( implode( ',', wp_list_pluck( $children, 'slug' ) ) ); ?>"
							/>

							<div
								class="a11y-widget-admin-section__content"
								data-section="<?php echo esc_attr( $section_slug ); ?>"
								data-layout-input="#<?php echo esc_attr( $layout_input_id ); ?>"
							>
								<p class="a11y-widget-admin-empty a11y-widget-admin-section__empty-message"
								<?php
								if ( ! empty( $children ) ) :
									?>
									hidden<?php endif; ?>>
									<em><?php esc_html_e( 'No features in this category.', 'a11y-widget' ); ?></em>
								</p>

								<?php
								foreach ( $children as $feature ) :
									$feature_slug     = isset( $feature['slug'] ) ? sanitize_key( $feature['slug'] ) : '';
									$feature_label    = isset( $feature['label'] ) ? $feature['label'] : '';
									$feature_hint     = isset( $feature['hint'] ) ? $feature['hint'] : '';
									$feature_children = array();

									if ( isset( $feature['children'] ) && is_array( $feature['children'] ) ) {
										foreach ( $feature['children'] as $sub_feature ) {
											if ( empty( $sub_feature['slug'] ) || empty( $sub_feature['label'] ) ) {
												continue;
											}

											$sub_slug  = sanitize_key( $sub_feature['slug'] );
											$sub_label = wp_strip_all_tags( $sub_feature['label'] );

											if ( '' === $sub_slug || '' === $sub_label ) {
												continue;
											}

											$feature_children[] = array(
												'slug'  => $sub_slug,
												'label' => $sub_label,
												'hint'  => isset( $sub_feature['hint'] ) ? wp_strip_all_tags( $sub_feature['hint'] ) : '',
												'aria_label' => isset( $sub_feature['aria_label'] ) ? wp_strip_all_tags( $sub_feature['aria_label'] ) : $sub_label,
											);
										}
									}

									if ( '' === $feature_slug || '' === $feature_label ) {
										continue;
									}

									if ( ! empty( $feature_children ) && isset( $stored_subfeature_layout[ $feature_slug ] ) && is_array( $stored_subfeature_layout[ $feature_slug ] ) ) {
										$ordered_children = array();
										$assigned         = array();

										foreach ( $stored_subfeature_layout[ $feature_slug ] as $stored_sub_slug ) {
											$stored_sub_slug = sanitize_key( $stored_sub_slug );

											if ( '' === $stored_sub_slug || isset( $assigned[ $stored_sub_slug ] ) ) {
												continue;
											}

											foreach ( $feature_children as $child ) {
												$child_slug = isset( $child['slug'] ) ? sanitize_key( $child['slug'] ) : '';

												if ( '' === $child_slug || $child_slug !== $stored_sub_slug || isset( $assigned[ $child_slug ] ) ) {
													continue;
												}

												$ordered_children[]      = $child;
												$assigned[ $child_slug ] = true;
												break;
											}
										}

										if ( count( $ordered_children ) !== count( $feature_children ) ) {
											foreach ( $feature_children as $child ) {
												$child_slug = isset( $child['slug'] ) ? sanitize_key( $child['slug'] ) : '';

												if ( '' === $child_slug || isset( $assigned[ $child_slug ] ) ) {
													continue;
												}

												$ordered_children[]      = $child;
												$assigned[ $child_slug ] = true;
											}
										}

										$feature_children = $ordered_children;
									}

									$is_disabled           = isset( $disabled_lookup[ $feature_slug ] );
									$input_id              = 'a11y-widget-toggle-' . ( $section_slug ? $section_slug . '-' : '' ) . $feature_slug;
									$group_label_id        = 'a11y-widget-feature-label-' . $feature_slug;
									$has_children          = ! empty( $feature_children );
									$feature_reorder_label = sprintf(
										/* translators: %s is the widget feature label. */
										__( 'Reorder feature %s', 'a11y-widget' ),
										wp_strip_all_tags( $feature_label )
									);
									$feature_move_up_label = sprintf(
										/* translators: %s is the widget feature label. */
										__( 'Move feature %s up', 'a11y-widget' ),
										wp_strip_all_tags( $feature_label )
									);
									$feature_move_down_label = sprintf(
										/* translators: %s is the widget feature label. */
										__( 'Move feature %s down', 'a11y-widget' ),
										wp_strip_all_tags( $feature_label )
									);
									?>
									<div class="a11y-widget-admin-feature<?php echo $has_children ? ' a11y-widget-admin-feature--group' : ''; ?>" data-feature-slug="<?php echo esc_attr( $feature_slug ); ?>" data-reorder-label="<?php echo esc_attr( wp_strip_all_tags( $feature_label ) ); ?>">
										<button type="button" class="a11y-widget-admin-feature__handle">
											<span class="screen-reader-text">
												<?php
												printf(
													/* translators: %s: feature label */
													esc_html__( 'Move feature “%s”', 'a11y-widget' ),
													esc_html( wp_strip_all_tags( $feature_label ) )
												);
												?>
											</span>
											<span class="dashicons dashicons-move" aria-hidden="true"></span>
										</button>
										<div class="a11y-widget-admin-reorder-actions" role="group" aria-label="<?php echo esc_attr( $feature_reorder_label ); ?>">
											<button type="button" class="button button-secondary a11y-widget-admin-reorder-action" data-a11y-widget-reorder-action="up" data-a11y-widget-reorder-kind="feature" aria-label="<?php echo esc_attr( $feature_move_up_label ); ?>"><?php esc_html_e( 'Move up', 'a11y-widget' ); ?></button>
											<button type="button" class="button button-secondary a11y-widget-admin-reorder-action" data-a11y-widget-reorder-action="down" data-a11y-widget-reorder-kind="feature" aria-label="<?php echo esc_attr( $feature_move_down_label ); ?>"><?php esc_html_e( 'Move down', 'a11y-widget' ); ?></button>
										</div>

										<div class="a11y-widget-admin-feature__main">
											<div class="a11y-widget-admin-feature__description">
															<?php if ( $has_children ) : ?>
													<span class="a11y-widget-admin-feature__label" id="<?php echo esc_attr( $group_label_id ); ?>"><?php echo esc_html( $feature_label ); ?></span>
												<?php else : ?>
													<label for="<?php echo esc_attr( $input_id ); ?>">
														<span class="a11y-widget-admin-feature__label"><?php echo esc_html( $feature_label ); ?></span>
													</label>
												<?php endif; ?>
											</div>
														<?php if ( ! $has_children ) : ?>
												<div class="a11y-widget-admin-toggle">
													<label class="a11y-widget-switch" for="<?php echo esc_attr( $input_id ); ?>">
														<span class="screen-reader-text">
															<?php
															printf(
																/* translators: %s: feature label */
																esc_html__( 'Hide “%s” functionality from users', 'a11y-widget' ),
																esc_html( wp_strip_all_tags( $feature_label ) )
															);
															?>
														</span>
														<input
															type="checkbox"
															id="<?php echo esc_attr( $input_id ); ?>"
															name="<?php echo esc_attr( a11y_widget_get_disabled_features_option_name() ); ?>[]"
															value="<?php echo esc_attr( $feature_slug ); ?>"
															<?php checked( $is_disabled ); ?>
															data-a11y-feature-toggle="true"
														/>
														<span class="a11y-widget-switch__ui">
															<span
																class="a11y-widget-switch__state"
																data-state-visible="<?php echo esc_attr_x( 'Visible', 'feature state', 'a11y-widget' ); ?>"
																data-state-hidden="<?php echo esc_attr_x( 'Mask', 'feature state', 'a11y-widget' ); ?>"
															></span>
														</span>
													</label>
												</div>
											<?php endif; ?>
										</div>

													<?php
													if ( $has_children ) :
														$subfeatures_input_id = 'a11y-widget-subfeatures-' . $feature_slug;
														$subfeature_slugs     = implode( ',', wp_list_pluck( $feature_children, 'slug' ) );
														?>
											<input
												type="hidden"
												id="<?php echo esc_attr( $subfeatures_input_id ); ?>"
												class="a11y-widget-admin-subfeatures-layout"
												name="<?php echo esc_attr( $subfeature_layout_key ); ?>[<?php echo esc_attr( $feature_slug ); ?>]"
												value="<?php echo esc_attr( $subfeature_slugs ); ?>"
											/>
											<div
												class="a11y-widget-admin-subfeatures"
												role="group"
												aria-labelledby="<?php echo esc_attr( $group_label_id ); ?>"
												data-subfeatures-input="#<?php echo esc_attr( $subfeatures_input_id ); ?>"
											>
														<?php
														foreach ( $feature_children as $sub_feature ) :
															$sub_slug        = $sub_feature['slug'];
															$sub_label       = $sub_feature['label'];
															$sub_hint        = $sub_feature['hint'];
															$sub_aria_label  = $sub_feature['aria_label'];
															$sub_is_disabled = isset( $disabled_lookup[ $sub_slug ] );
															$sub_input_id    = 'a11y-widget-toggle-' . $sub_slug;
															$sub_label_id    = $sub_input_id . '-label';
															$sub_can_reorder = ( 'vision-daltonisme' !== $feature_slug );
															$sub_classes     = array( 'a11y-widget-admin-subfeature' );

															if ( ! $sub_can_reorder ) {
																$sub_classes[] = 'a11y-widget-admin-subfeature--static';
															}

															$sub_handle_label = sprintf(
																/* translators: %s: sub-feature label */
																esc_html__( 'Move subfeature “%s”', 'a11y-widget' ),
																esc_html( wp_strip_all_tags( $sub_label ) )
															);
															$subfeature_move_up_label = sprintf(
																/* translators: %s is the widget sub-feature label. */
																__( 'Move subfeature %s up', 'a11y-widget' ),
																wp_strip_all_tags( $sub_label )
															);
															$subfeature_move_down_label = sprintf(
																/* translators: %s is the widget sub-feature label. */
																__( 'Move subfeature %s down', 'a11y-widget' ),
																wp_strip_all_tags( $sub_label )
															);
															?>
															<div class="<?php echo esc_attr( implode( ' ', $sub_classes ) ); ?>" data-subfeature-slug="<?php echo esc_attr( $sub_slug ); ?>" data-reorder-label="<?php echo esc_attr( wp_strip_all_tags( $sub_label ) ); ?>">
															<?php if ( $sub_can_reorder ) : ?>
															<button type="button" class="a11y-widget-admin-subfeature__handle" aria-label="<?php echo esc_attr( $sub_handle_label ); ?>">
																<span class="dashicons dashicons-move" aria-hidden="true"></span>
																<span class="screen-reader-text"><?php echo esc_html( $sub_handle_label ); ?></span>
															</button>
															<div class="a11y-widget-admin-reorder-actions" role="group" aria-label="<?php echo esc_attr( $sub_handle_label ); ?>">
																<button type="button" class="button button-secondary a11y-widget-admin-reorder-action" data-a11y-widget-reorder-action="up" data-a11y-widget-reorder-kind="subfeature" aria-label="<?php echo esc_attr( $subfeature_move_up_label ); ?>"><?php esc_html_e( 'Move up', 'a11y-widget' ); ?></button>
																<button type="button" class="button button-secondary a11y-widget-admin-reorder-action" data-a11y-widget-reorder-action="down" data-a11y-widget-reorder-kind="subfeature" aria-label="<?php echo esc_attr( $subfeature_move_down_label ); ?>"><?php esc_html_e( 'Move down', 'a11y-widget' ); ?></button>
															</div>
														<?php endif; ?>
														<div class="a11y-widget-admin-subfeature__description">
															<label for="<?php echo esc_attr( $sub_input_id ); ?>" id="<?php echo esc_attr( $sub_label_id ); ?>">
																<span class="a11y-widget-admin-subfeature__label"><?php echo esc_html( $sub_label ); ?></span>
															</label>
														</div>
														<div class="a11y-widget-admin-toggle">
															<label class="a11y-widget-switch" for="<?php echo esc_attr( $sub_input_id ); ?>">
																<span class="screen-reader-text">
															<?php
															printf(
																/* translators: %s: feature label */
																esc_html__( 'Hide “%s” functionality from users', 'a11y-widget' ),
																esc_html( wp_strip_all_tags( $sub_label ) )
															);
															?>
																</span>
																<input
																	type="checkbox"
																	id="<?php echo esc_attr( $sub_input_id ); ?>"
																	name="<?php echo esc_attr( a11y_widget_get_disabled_features_option_name() ); ?>[]"
																	value="<?php echo esc_attr( $sub_slug ); ?>"
																<?php checked( $sub_is_disabled ); ?>
																	aria-label="<?php echo esc_attr( $sub_aria_label ); ?>"
																	data-a11y-feature-toggle="true"
																/>
																<span class="a11y-widget-switch__ui">
																	<span
																		class="a11y-widget-switch__state"
																		data-state-visible="<?php echo esc_attr_x( 'Visible', 'feature state', 'a11y-widget' ); ?>"
																		data-state-hidden="<?php echo esc_attr_x( 'Mask', 'feature state', 'a11y-widget' ); ?>"
																	></span>
																</span>
															</label>
														</div>
													</div>
												<?php endforeach; ?>
											</div>
													<?php endif; ?>
									</div>
											<?php endforeach; ?>
							</div>
						</fieldset>
					<?php endforeach; ?>
				</div>
			<?php endif; ?>

			<div
				class="a11y-widget-admin-save-bar"
				data-a11y-widget-save-bar
				data-unsaved-text="<?php echo esc_attr__( 'Changes not saved.', 'a11y-widget' ); ?>"
				data-saved-text="<?php echo esc_attr__( 'Changes saved.', 'a11y-widget' ); ?>"
				hidden
				aria-hidden="true"
			>
				<p class="a11y-widget-admin-save-bar__status" data-a11y-widget-save-status role="status">
					<?php esc_html_e( 'Changes not saved.', 'a11y-widget' ); ?>
				</p>
				<?php submit_button( __( 'Save changes', 'a11y-widget' ), 'primary', 'submit', false ); ?>
			</div>
		</form>

		<section id="a11y-widget-settings-config" class="a11y-widget-admin-card a11y-widget-admin-config-transfer" data-a11y-settings-panel-owner="config">
			<div class="a11y-widget-admin-config-transfer__header">
				<h2 id="a11y-widget-settings-config-title"><?php esc_html_e( 'Import/export configuration', 'a11y-widget' ); ?></h2>
				<p class="description">
					<?php esc_html_e( 'Transfer widget configuration between environments without exporting user feedback, internal notes, or detailed RGAA_Audit data.', 'a11y-widget' ); ?>
				</p>
			</div>

			<?php if ( false !== $configuration_preview ) : ?>
				<div class="a11y-widget-admin-config-preview" data-a11y-config-preview>
					<h3><?php esc_html_e( 'Review changes before import', 'a11y-widget' ); ?></h3>
					<p class="description"><?php esc_html_e( 'No setting has been changed yet. The preview is private, short-lived and can only be confirmed once.', 'a11y-widget' ); ?></p>
					<div class="a11y-widget-admin-config-preview__table-wrap" tabindex="0" role="region" aria-label="<?php esc_attr_e( 'Configuration differences', 'a11y-widget' ); ?>">
						<table class="widefat striped a11y-widget-admin-config-preview__table">
							<thead>
								<tr>
									<th scope="col"><?php esc_html_e( 'Setting', 'a11y-widget' ); ?></th>
									<th scope="col"><?php esc_html_e( 'Current value', 'a11y-widget' ); ?></th>
									<th scope="col"><?php esc_html_e( 'Imported value', 'a11y-widget' ); ?></th>
								</tr>
							</thead>
							<tbody>
								<?php foreach ( $configuration_preview['changes'] as $option_key => $change ) : ?>
									<tr>
										<th scope="row"><code><?php echo esc_html( (string) $option_key ); ?></code></th>
										<td><code><?php echo esc_html( (string) wp_json_encode( $change['before'], JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE ) ); ?></code></td>
										<td><code><?php echo esc_html( (string) wp_json_encode( $change['after'], JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE ) ); ?></code></td>
									</tr>
								<?php endforeach; ?>
							</tbody>
						</table>
					</div>
					<div class="a11y-widget-admin-config-preview__actions">
						<a class="button button-secondary" href="<?php echo esc_url( $configuration_export_url ); ?>"><?php esc_html_e( 'Export a backup first', 'a11y-widget' ); ?></a>
						<form method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>">
							<input type="hidden" name="action" value="a11y_widget_confirm_configuration_import" />
							<input type="hidden" name="a11y_widget_config_token" value="<?php echo esc_attr( $configuration_import_token ); ?>" />
							<?php wp_nonce_field( 'a11y_widget_confirm_configuration_import_' . $configuration_import_token ); ?>
							<button type="submit" class="button button-primary"><?php esc_html_e( 'Confirm import', 'a11y-widget' ); ?></button>
						</form>
						<form method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>">
							<input type="hidden" name="action" value="a11y_widget_cancel_configuration_import" />
							<input type="hidden" name="a11y_widget_config_token" value="<?php echo esc_attr( $configuration_import_token ); ?>" />
							<?php wp_nonce_field( 'a11y_widget_cancel_configuration_import_' . $configuration_import_token ); ?>
							<button type="submit" class="button button-secondary"><?php esc_html_e( 'Cancel import', 'a11y-widget' ); ?></button>
						</form>
					</div>
				</div>
			<?php else : ?>
			<div class="a11y-widget-admin-config-transfer__grid">
				<div class="a11y-widget-admin-config-transfer__panel">
					<h3><?php esc_html_e( 'JSON export', 'a11y-widget' ); ?></h3>
					<p class="description">
						<?php esc_html_e( 'The file contains settings for the panel, appearance, summary declaration, scope, and feature order.', 'a11y-widget' ); ?>
					</p>
					<a class="button button-secondary" href="<?php echo esc_url( $configuration_export_url ); ?>">
						<?php esc_html_e( 'Export configuration', 'a11y-widget' ); ?>
					</a>
				</div>

				<form class="a11y-widget-admin-config-transfer__panel" method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>">
					<h3><?php esc_html_e( 'Import JSON', 'a11y-widget' ); ?></h3>
					<p class="description">
						<?php esc_html_e( 'Paste the contents of a JSON export generated by this widget. Existing internal audit notes are retained.', 'a11y-widget' ); ?>
					</p>
					<input type="hidden" name="action" value="a11y_widget_import_configuration" />
					<?php wp_nonce_field( 'a11y_widget_import_configuration' ); ?>
					<label for="a11y-widget-config-json"><?php esc_html_e( 'Config JSON', 'a11y-widget' ); ?></label>
					<textarea
						id="a11y-widget-config-json"
						name="a11y_widget_config_json"
						rows="8"
						spellcheck="false"
						required
					></textarea>
					<p class="description">
						<?php esc_html_e( 'The import only replaces the options recognized by the current schema. Returns received are never deleted or imported.', 'a11y-widget' ); ?>
					</p>
					<button type="submit" class="button button-primary">
						<?php esc_html_e( 'Import this configuration', 'a11y-widget' ); ?>
					</button>
				</form>
			</div>
			<?php endif; ?>
		</section>
	</div>
	<?php
}

/**
 * Render the hidden responsive preview workspace.
 */
function a11y_widget_render_admin_preview_page() {
	if ( ! current_user_can( 'manage_options' ) ) {
		return;
	}

	$frame_url = a11y_widget_get_admin_preview_frame_url();
	?>
	<div class="wrap a11y-widget-admin a11y-widget-admin-preview" data-a11y-widget-preview>
		<div class="a11y-widget-admin-preview__header">
			<div>
				<h1><?php esc_html_e( 'Widget preview', 'a11y-widget' ); ?></h1>
				<p class="a11y-widget-admin__intro"><?php esc_html_e( 'This isolated preview uses the saved options, the public template and the public runtime. Check the progressive first screen (frequent needs, adjustments, advanced tools) at 320, 390 and 1440 px.', 'a11y-widget' ); ?></p>
			</div>
			<a class="button button-secondary" href="<?php echo esc_url( a11y_widget_get_setup_assistant_admin_url() ); ?>">
				<?php esc_html_e( 'Back to setup', 'a11y-widget' ); ?>
			</a>
		</div>

		<div class="a11y-widget-admin-preview__sizes" role="group" aria-label="<?php esc_attr_e( 'Preview width', 'a11y-widget' ); ?>">
			<?php foreach ( array( 320, 390, 1440 ) as $width ) : ?>
				<button
					type="button"
					class="button<?php echo 390 === $width ? ' button-primary' : ''; ?>"
					data-a11y-preview-width="<?php echo esc_attr( (string) $width ); ?>"
					aria-pressed="<?php echo 390 === $width ? 'true' : 'false'; ?>"
				>
					<?php
					if ( 320 === $width ) {
						echo esc_html__( '320 px · narrow sheet', 'a11y-widget' );
					} elseif ( 390 === $width ) {
						echo esc_html__( '390 px · phone sheet', 'a11y-widget' );
					} else {
						echo esc_html__( '1440 px · desktop panel', 'a11y-widget' );
					}
					?>
				</button>
			<?php endforeach; ?>
		</div>
		<p class="description a11y-widget-admin-preview__hint" data-a11y-preview-hint>
			<?php esc_html_e( 'On 320/390 px, the public panel behaves as a near full-screen sheet with one primary close action. On 1440 px it stays a floating side panel.', 'a11y-widget' ); ?>
		</p>

		<div class="a11y-widget-admin-preview__stage" data-a11y-preview-stage data-preview-width="390">
			<iframe
				class="a11y-widget-admin-preview__frame"
				data-a11y-preview-frame
				title="<?php esc_attr_e( 'Public MOBLS widget preview', 'a11y-widget' ); ?>"
				src="<?php echo esc_url( $frame_url ); ?>"
				width="390"
				height="760"
			></iframe>
		</div>
	</div>
	<?php
}

/**
 * Render the guided setup assistant page.
 */
function a11y_widget_render_setup_assistant_page() {
	if ( ! current_user_can( 'manage_options' ) ) {
		return;
	}

	$background_mode            = a11y_widget_get_background_mode();
	$background_mode_choices    = array(
		'modal'       => array(
			'label'       => __( 'Modal mode', 'a11y-widget' ),
			'description' => __( 'The panel takes focus, the site remains in the background. Recommended to limit keyboard conflicts.', 'a11y-widget' ),
		),
		'interactive' => array(
			'label'       => __( 'Interactive mode', 'a11y-widget' ),
			'description' => __( 'The site remains manipulable while the panel is open. To be reserved for sites already well tested on the keyboard.', 'a11y-widget' ),
		),
	);
	$scope_choices              = a11y_widget_get_setup_assistant_feature_scope_choices();
	$current_scope              = a11y_widget_get_current_setup_assistant_scope();
	$statement_options          = a11y_widget_get_accessibility_statement_options();
	$statement_enabled          = ! empty( $statement_options['enabled'] );
	$statement_url              = isset( $statement_options['declaration_url'] ) ? (string) $statement_options['declaration_url'] : '';
	$feedback_enabled           = a11y_widget_feedback_collection_enabled();
	$feedback_retention         = a11y_widget_get_feedback_retention_days();
	$feedback_retention_choices = a11y_widget_get_feedback_retention_choices();
	$rgaa_integration           = a11y_widget_get_rgaa_audit_integration_status();
	$rgaa_detected              = ! empty( $rgaa_integration['detected'] );
	$sections                   = a11y_widget_get_sections();
	$feature_slugs              = a11y_widget_collect_health_feature_slugs( $sections );
	$total_features             = count( $feature_slugs );
	$disabled_features          = a11y_widget_get_disabled_features();
	$disabled_lookup            = array_fill_keys( $disabled_features, true );
	$known_disabled_count       = 0;
	$force_all_features         = a11y_widget_force_all_features_enabled();

	foreach ( $feature_slugs as $feature_slug ) {
		if ( isset( $disabled_lookup[ $feature_slug ] ) ) {
			++$known_disabled_count;
		}
	}

	$visible_features = $force_all_features ? $total_features : max( 0, $total_features - $known_disabled_count );
	// phpcs:ignore WordPress.Security.NonceVerification.Recommended -- Read-only redirect notice key produced by the nonce-protected setup handler.
	$message_key = isset( $_GET['a11y_setup_message'] ) ? sanitize_key( (string) wp_unslash( $_GET['a11y_setup_message'] ) ) : '';
	$messages    = array(
		'saved' => __( 'Saved guided setup.', 'a11y-widget' ),
	);
	?>
	<div class="wrap a11y-widget-admin a11y-widget-admin-setup">
		<h1><?php esc_html_e( 'Setup Wizard', 'a11y-widget' ); ?></h1>
		<p class="a11y-widget-admin__intro">
			<?php esc_html_e( 'Configure the widget\'s structuring choices without going through all the settings. The detailed RGAA_Audit data remains in the companion application.', 'a11y-widget' ); ?>
		</p>

		<?php if ( isset( $messages[ $message_key ] ) ) : ?>
			<div class="notice notice-success is-dismissible">
				<p><?php echo esc_html( $messages[ $message_key ] ); ?></p>
			</div>
		<?php endif; ?>

		<section class="a11y-widget-admin-card a11y-widget-admin-setup-overview" aria-labelledby="a11y-widget-setup-overview-title">
			<div class="a11y-widget-admin-setup-overview__header">
				<h2 id="a11y-widget-setup-overview-title"><?php esc_html_e( 'Current status', 'a11y-widget' ); ?></h2>
				<a class="button button-secondary" href="<?php echo esc_url( admin_url( 'admin.php?page=a11y-widget' ) ); ?>">
					<?php esc_html_e( 'Open full settings', 'a11y-widget' ); ?>
				</a>
			</div>
			<dl class="a11y-widget-admin-setup-metrics">
				<div>
					<dt><?php esc_html_e( 'Fashion', 'a11y-widget' ); ?></dt>
					<dd><?php echo 'interactive' === $background_mode ? esc_html__( 'Interactive', 'a11y-widget' ) : esc_html__( 'Modal', 'a11y-widget' ); ?></dd>
				</div>
				<div>
					<dt><?php esc_html_e( 'Features', 'a11y-widget' ); ?></dt>
					<dd>
						<?php
						printf(
							/* translators: 1: visible feature count, 2: total feature count */
							esc_html__( '%1$d visible on %2$d', 'a11y-widget' ),
							absint( $visible_features ),
							absint( $total_features )
						);
						?>
					</dd>
				</div>
				<div>
					<dt><?php esc_html_e( 'Returns', 'a11y-widget' ); ?></dt>
					<dd><?php echo $feedback_enabled ? esc_html__( 'Activated', 'a11y-widget' ) : esc_html__( 'Disabled', 'a11y-widget' ); ?></dd>
				</div>
				<div>
					<dt><?php esc_html_e( 'RGAA_Audit', 'a11y-widget' ); ?></dt>
					<dd><?php echo $rgaa_detected ? esc_html__( 'Detected', 'a11y-widget' ) : esc_html__( 'Not detected', 'a11y-widget' ); ?></dd>
				</div>
			</dl>
		</section>

		<form method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>" class="a11y-widget-admin-setup-form" data-a11y-widget-setup-form>
			<input type="hidden" name="action" value="a11y_widget_save_setup_assistant" />
			<?php wp_nonce_field( 'a11y_widget_setup_assistant' ); ?>

			<ol class="a11y-widget-admin-setup-steps">
				<li class="a11y-widget-admin-card a11y-widget-admin-setup-step">
					<span class="a11y-widget-admin-setup-step__number" aria-hidden="true">1</span>
					<fieldset>
						<legend><?php esc_html_e( 'Panel behavior', 'a11y-widget' ); ?></legend>
						<p class="description"><?php esc_html_e( 'Modal mode is the most predictable choice for keyboard and assistive technologies.', 'a11y-widget' ); ?></p>
						<div class="a11y-widget-admin-setup-choice-grid">
							<?php
							foreach ( $background_mode_choices as $mode_slug => $mode_choice ) :
								$mode_slug = sanitize_key( $mode_slug );
								$mode_id   = 'a11y-widget-setup-background-' . $mode_slug;
								?>
								<label class="a11y-widget-admin-setup-choice" for="<?php echo esc_attr( $mode_id ); ?>">
									<input
										type="radio"
										id="<?php echo esc_attr( $mode_id ); ?>"
										name="a11y_widget_setup_background_mode"
										value="<?php echo esc_attr( $mode_slug ); ?>"
										data-setup-summary-label="<?php echo esc_attr( $mode_choice['label'] ); ?>"
										<?php checked( $background_mode, $mode_slug ); ?>
									/>
									<span>
										<strong><?php echo esc_html( $mode_choice['label'] ); ?></strong>
										<span class="description"><?php echo esc_html( $mode_choice['description'] ); ?></span>
									</span>
								</label>
							<?php endforeach; ?>
						</div>
					</fieldset>
				</li>

				<li class="a11y-widget-admin-card a11y-widget-admin-setup-step">
					<span class="a11y-widget-admin-setup-step__number" aria-hidden="true">2</span>
					<fieldset>
						<legend><?php esc_html_e( 'Visible features', 'a11y-widget' ); ?></legend>
						<p class="description"><?php esc_html_e( 'Choose a starting perimeter. The complete settings remain available afterwards to adjust feature by feature.', 'a11y-widget' ); ?></p>
						<div class="a11y-widget-admin-setup-choice-grid">
							<?php
							foreach ( $scope_choices as $scope_slug => $scope_choice ) :
								$scope_slug    = sanitize_key( $scope_slug );
								$scope_id      = 'a11y-widget-setup-scope-' . $scope_slug;
								$visible_count = '';

								if ( empty( $scope_choice['preserve_features'] ) && empty( $scope_choice['force_all'] ) ) {
									$visible_count = sprintf(
										/* translators: %d: visible feature count */
										_n( '%d visible functionality', '%d visible features', count( $scope_choice['visible_slugs'] ), 'a11y-widget' ),
										count( $scope_choice['visible_slugs'] )
									);
								} elseif ( ! empty( $scope_choice['force_all'] ) ) {
									$visible_count = __( 'All features', 'a11y-widget' );
								} else {
									$visible_count = __( 'No change', 'a11y-widget' );
								}
								?>
								<label class="a11y-widget-admin-setup-choice" for="<?php echo esc_attr( $scope_id ); ?>">
									<input
										type="radio"
										id="<?php echo esc_attr( $scope_id ); ?>"
										name="a11y_widget_setup_feature_scope"
										value="<?php echo esc_attr( $scope_slug ); ?>"
										data-setup-summary-label="<?php echo esc_attr( $scope_choice['label'] ); ?>"
										<?php checked( $current_scope, $scope_slug ); ?>
									/>
									<span>
										<strong><?php echo esc_html( $scope_choice['label'] ); ?></strong>
										<span class="a11y-widget-admin-setup-choice__meta"><?php echo esc_html( $visible_count ); ?></span>
										<span class="description"><?php echo esc_html( $scope_choice['description'] ); ?></span>
									</span>
								</label>
							<?php endforeach; ?>
						</div>
					</fieldset>
				</li>

				<li class="a11y-widget-admin-card a11y-widget-admin-setup-step">
					<span class="a11y-widget-admin-setup-step__number" aria-hidden="true">3</span>
					<fieldset>
						<legend><?php esc_html_e( 'Declaration and returns', 'a11y-widget' ); ?></legend>
						<p class="description"><?php esc_html_e( 'Keep the public statement and user feedback in the widget. Detailed compliance monitoring remains on the administration or RGAA_Audit side.', 'a11y-widget' ); ?></p>

						<div class="a11y-widget-admin-setup-two-columns">
							<div class="a11y-widget-admin-setup-field-group">
								<label class="a11y-widget-admin-statement__toggle" for="a11y-widget-setup-statement-enabled">
									<input
										type="checkbox"
										id="a11y-widget-setup-statement-enabled"
										name="a11y_widget_setup_statement_enabled"
										value="1"
										data-setup-dependent="#a11y-widget-setup-declaration-url"
										data-setup-enabled-label="<?php echo esc_attr__( 'Activated', 'a11y-widget' ); ?>"
										data-setup-disabled-label="<?php echo esc_attr__( 'Disabled', 'a11y-widget' ); ?>"
										<?php checked( $statement_enabled ); ?>
									/>
									<?php esc_html_e( 'View published statement', 'a11y-widget' ); ?>
								</label>
								<label for="a11y-widget-setup-declaration-url"><?php esc_html_e( 'Declaration URL', 'a11y-widget' ); ?></label>
								<input
									type="url"
									id="a11y-widget-setup-declaration-url"
									name="a11y_widget_setup_declaration_url"
									value="<?php echo esc_attr( $statement_url ); ?>"
									placeholder="<?php echo esc_attr( home_url( '/declaration-accessibilite/' ) ); ?>"
									<?php disabled( ! $statement_enabled ); ?>
								/>
								<p class="description"><?php esc_html_e( 'The wizard does not modify internal notes, evidence, criteria or audit anomalies.', 'a11y-widget' ); ?></p>
							</div>

							<div class="a11y-widget-admin-setup-field-group">
								<label class="a11y-widget-admin-statement__toggle" for="a11y-widget-setup-feedback-enabled">
									<input
										type="checkbox"
										id="a11y-widget-setup-feedback-enabled"
										name="a11y_widget_setup_feedback_enabled"
										value="1"
										data-setup-dependent="#a11y-widget-setup-feedback-retention"
										data-setup-enabled-label="<?php echo esc_attr__( 'Activated', 'a11y-widget' ); ?>"
										data-setup-disabled-label="<?php echo esc_attr__( 'Disabled', 'a11y-widget' ); ?>"
										<?php checked( $feedback_enabled ); ?>
									/>
									<?php esc_html_e( 'Collect feedback in WordPress', 'a11y-widget' ); ?>
								</label>
								<label for="a11y-widget-setup-feedback-retention"><?php esc_html_e( 'Retention of returns', 'a11y-widget' ); ?></label>
								<select id="a11y-widget-setup-feedback-retention" name="a11y_widget_setup_feedback_retention" <?php disabled( ! $feedback_enabled ); ?>>
									<?php foreach ( $feedback_retention_choices as $retention_value => $retention_label ) : ?>
										<option value="<?php echo esc_attr( $retention_value ); ?>" <?php selected( $feedback_retention, $retention_value ); ?>>
											<?php echo esc_html( $retention_label ); ?>
										</option>
									<?php endforeach; ?>
								</select>
								<p class="description"><?php esc_html_e( 'Feedback remains private in WordPress and requires user consent before sending.', 'a11y-widget' ); ?></p>
							</div>
						</div>
					</fieldset>
				</li>

				<li class="a11y-widget-admin-card a11y-widget-admin-setup-step">
					<span class="a11y-widget-admin-setup-step__number" aria-hidden="true">4</span>
					<section aria-labelledby="a11y-widget-setup-summary-title">
						<h2 id="a11y-widget-setup-summary-title"><?php esc_html_e( 'Summary before recording', 'a11y-widget' ); ?></h2>
						<ul class="a11y-widget-admin-setup-summary" data-setup-summary>
							<li>
								<strong><?php esc_html_e( 'Opening mode:', 'a11y-widget' ); ?></strong>
								<span data-setup-summary-mode><?php echo 'interactive' === $background_mode ? esc_html__( 'Interactive mode', 'a11y-widget' ) : esc_html__( 'Modal mode', 'a11y-widget' ); ?></span>
							</li>
							<li>
								<strong><?php esc_html_e( 'Visible perimeter:', 'a11y-widget' ); ?></strong>
								<span data-setup-summary-scope><?php echo esc_html( $scope_choices[ $current_scope ]['label'] ?? '' ); ?></span>
							</li>
							<li>
								<strong><?php esc_html_e( 'Public statement:', 'a11y-widget' ); ?></strong>
								<span data-setup-summary-statement><?php echo $statement_enabled ? esc_html__( 'Activated', 'a11y-widget' ) : esc_html__( 'Disabled', 'a11y-widget' ); ?></span>
							</li>
							<li>
								<strong><?php esc_html_e( 'Returns:', 'a11y-widget' ); ?></strong>
								<span data-setup-summary-feedback><?php echo $feedback_enabled ? esc_html__( 'Activated', 'a11y-widget' ) : esc_html__( 'Disabled', 'a11y-widget' ); ?></span>
							</li>
							<li><?php esc_html_e( 'The opening mode, visible perimeter, public declaration and returns can be updated.', 'a11y-widget' ); ?></li>
							<li><?php esc_html_e( 'Existing internal audit notes are retained.', 'a11y-widget' ); ?></li>
							<li><?php esc_html_e( 'RGAA_Audit is only reported here. No criteria, evidence, anomalies or reports are read by this assistant.', 'a11y-widget' ); ?></li>
						</ul>

						<div class="a11y-widget-admin-setup-rgaa">
							<strong><?php esc_html_e( 'RGAA_Audit connection', 'a11y-widget' ); ?></strong>
							<span><?php echo $rgaa_detected ? esc_html__( 'Available for status reading', 'a11y-widget' ) : esc_html__( 'Undetected, the widget remains autonomous', 'a11y-widget' ); ?></span>
							<?php if ( ! empty( $rgaa_integration['admin_url'] ) ) : ?>
								<a class="button button-secondary" href="<?php echo esc_url( (string) $rgaa_integration['admin_url'] ); ?>">
									<?php esc_html_e( 'Open RGAA_Audit', 'a11y-widget' ); ?>
								</a>
							<?php endif; ?>
						</div>

						<p class="submit">
							<button type="submit" class="button button-primary" name="a11y_widget_setup_submit" value="save"><?php esc_html_e( 'Save this configuration', 'a11y-widget' ); ?></button>
							<button type="submit" class="button button-secondary" name="a11y_widget_setup_submit" value="preview"><?php esc_html_e( 'Save and preview', 'a11y-widget' ); ?></button>
							<a class="button button-secondary" href="<?php echo esc_url( admin_url( 'admin.php?page=a11y-widget' ) ); ?>">
								<?php esc_html_e( 'Cancel', 'a11y-widget' ); ?>
							</a>
						</p>
					</section>
				</li>
			</ol>
		</form>
	</div>
	<?php
}

/**
 * Render the comfort profile preset configuration page.
 */
function a11y_widget_render_profile_presets_page() {
	if ( ! current_user_can( 'manage_options' ) ) {
		return;
	}

	$option_name           = a11y_widget_get_profile_presets_option_name();
	$profiles              = a11y_widget_get_profile_presets();
	$feature_choices       = a11y_widget_get_profile_feature_choices();
	$enabled_profile_count = 0;

	foreach ( $profiles as $profile ) {
		if ( ! empty( $profile['enabled'] ) ) {
			++$enabled_profile_count;
		}
	}
	?>
	<div class="wrap a11y-widget-admin a11y-widget-admin-profiles">
		<h1><?php esc_html_e( 'Comfort profiles', 'a11y-widget' ); ?></h1>
		<p class="a11y-widget-admin__intro">
			<?php esc_html_e( 'Adjust the quick profiles displayed in the widget. They remain convenience shortcuts and do not replace either a user choice or RGAA_Audit.', 'a11y-widget' ); ?>
		</p>

		<?php settings_errors(); ?>

		<section class="a11y-widget-admin-card a11y-widget-admin-profile-overview" aria-labelledby="a11y-widget-profiles-overview-title">
			<div class="a11y-widget-admin-profile-overview__body">
				<h2 id="a11y-widget-profiles-overview-title"><?php esc_html_e( 'Widget-side publishing', 'a11y-widget' ); ?></h2>
				<p class="description">
					<?php esc_html_e( 'A deactivated profile disappears from the public panel and can no longer be sent as an active profile in a user feedback.', 'a11y-widget' ); ?>
				</p>
			</div>
			<dl class="a11y-widget-admin-profile-metrics">
				<div>
					<dt><?php esc_html_e( 'Active profiles', 'a11y-widget' ); ?></dt>
					<dd>
						<?php
						printf(
							/* translators: 1: active profile count, 2: total profile count */
							esc_html__( '%1$d of %2$d', 'a11y-widget' ),
							absint( $enabled_profile_count ),
							count( $profiles )
						);
						?>
					</dd>
				</div>
				<div>
					<dt><?php esc_html_e( 'Available settings', 'a11y-widget' ); ?></dt>
					<dd><?php echo esc_html( number_format_i18n( count( $feature_choices ) ) ); ?></dd>
				</div>
			</dl>
			<div class="a11y-widget-admin-profile-overview__actions">
				<a class="button button-secondary" href="<?php echo esc_url( admin_url( 'admin.php?page=a11y-widget-setup' ) ); ?>">
					<?php esc_html_e( 'Open the wizard', 'a11y-widget' ); ?>
				</a>
				<a class="button button-secondary" href="<?php echo esc_url( admin_url( 'admin.php?page=a11y-widget' ) ); ?>">
					<?php esc_html_e( 'Complete settings', 'a11y-widget' ); ?>
				</a>
			</div>
		</section>

		<form method="post" action="<?php echo esc_url( admin_url( 'options.php' ) ); ?>" class="a11y-widget-admin-profile-form">
			<?php settings_fields( 'a11y_widget_profile_settings' ); ?>

			<div class="a11y-widget-admin-profile-grid">
				<?php
				foreach ( $profiles as $profile_key => $profile ) :
					$profile_key             = sanitize_key( (string) $profile_key );
					$profile_enabled         = ! empty( $profile['enabled'] );
					$profile_label           = isset( $profile['label'] ) ? (string) $profile['label'] : '';
					$profile_hint            = isset( $profile['hint'] ) ? (string) $profile['hint'] : '';
					$profile_features        = isset( $profile['features'] ) && is_array( $profile['features'] )
						? a11y_widget_normalize_feature_slugs( $profile['features'] )
						: array();
					$profile_feature_lookup  = array_fill_keys( $profile_features, true );
					$profile_field_id        = 'a11y-widget-profile-' . $profile_key;
					$selected_feature_labels = array();

					foreach ( $profile_features as $feature_slug ) {
						if ( isset( $feature_choices[ $feature_slug ]['label'] ) ) {
							$selected_feature_labels[] = $feature_choices[ $feature_slug ]['label'];
						}
					}
					?>
					<fieldset
						class="a11y-widget-admin-profile-preset<?php echo $profile_enabled ? '' : ' is-disabled'; ?>"
						data-profile-config-card
					>
						<legend><?php echo esc_html( $profile_label ); ?></legend>
						<div class="a11y-widget-admin-profile-preset__header">
							<label class="a11y-widget-admin-profile-toggle" for="<?php echo esc_attr( $profile_field_id ); ?>-enabled">
								<input
									type="hidden"
									name="<?php echo esc_attr( $option_name . '[' . $profile_key . '][enabled]' ); ?>"
									value="0"
								/>
								<input
									type="checkbox"
									id="<?php echo esc_attr( $profile_field_id ); ?>-enabled"
									name="<?php echo esc_attr( $option_name . '[' . $profile_key . '][enabled]' ); ?>"
									value="1"
									data-profile-enabled
									<?php checked( $profile_enabled ); ?>
								/>
								<span><?php esc_html_e( 'View this profile', 'a11y-widget' ); ?></span>
							</label>
							<p class="a11y-widget-admin-profile-summary" data-profile-summary>
								<?php echo esc_html( implode( ', ', $selected_feature_labels ) ); ?>
							</p>
						</div>

						<div class="a11y-widget-admin-profile-fields">
							<div class="a11y-widget-admin-profile-field">
								<label for="<?php echo esc_attr( $profile_field_id ); ?>-label"><?php esc_html_e( 'Wording', 'a11y-widget' ); ?></label>
								<input
									type="text"
									id="<?php echo esc_attr( $profile_field_id ); ?>-label"
									name="<?php echo esc_attr( $option_name . '[' . $profile_key . '][label]' ); ?>"
									value="<?php echo esc_attr( $profile_label ); ?>"
								/>
							</div>

							<div class="a11y-widget-admin-profile-field">
								<label for="<?php echo esc_attr( $profile_field_id ); ?>-hint"><?php esc_html_e( 'Short help', 'a11y-widget' ); ?></label>
								<textarea
									id="<?php echo esc_attr( $profile_field_id ); ?>-hint"
									name="<?php echo esc_attr( $option_name . '[' . $profile_key . '][hint]' ); ?>"
									rows="3"
								><?php echo esc_textarea( $profile_hint ); ?></textarea>
							</div>
						</div>

						<div class="a11y-widget-admin-profile-feature-block">
							<span class="a11y-widget-admin-profile-feature-block__label"><?php esc_html_e( 'Settings applied', 'a11y-widget' ); ?></span>
							<div class="a11y-widget-admin-profile-feature-grid">
								<?php
								foreach ( $feature_choices as $feature_slug => $feature_choice ) :
									$feature_slug  = sanitize_key( (string) $feature_slug );
									$feature_label = isset( $feature_choice['label'] ) ? (string) $feature_choice['label'] : $feature_slug;
									$feature_group = isset( $feature_choice['group'] ) ? (string) $feature_choice['group'] : '';
									$feature_id    = $profile_field_id . '-feature-' . $feature_slug;
									?>
									<label class="a11y-widget-admin-profile-feature" for="<?php echo esc_attr( $feature_id ); ?>">
										<input
											type="checkbox"
											id="<?php echo esc_attr( $feature_id ); ?>"
											name="<?php echo esc_attr( $option_name . '[' . $profile_key . '][features][]' ); ?>"
											value="<?php echo esc_attr( $feature_slug ); ?>"
											data-profile-feature-choice
											data-profile-feature-label="<?php echo esc_attr( $feature_label ); ?>"
											<?php checked( isset( $profile_feature_lookup[ $feature_slug ] ) ); ?>
										/>
										<span>
											<strong><?php echo esc_html( $feature_label ); ?></strong>
											<?php if ( '' !== $feature_group ) : ?>
												<small><?php echo esc_html( $feature_group ); ?></small>
											<?php endif; ?>
										</span>
									</label>
								<?php endforeach; ?>
							</div>
							<p class="description" data-profile-summary-empty hidden>
								<?php esc_html_e( 'If no settings are checked, the profile\'s default settings will be restored when saved.', 'a11y-widget' ); ?>
							</p>
						</div>
					</fieldset>
				<?php endforeach; ?>
			</div>

			<?php submit_button( __( 'Save profiles', 'a11y-widget' ) ); ?>
		</form>
	</div>
	<?php
}

/**
 * Render the local widget health page.
 */
function a11y_widget_render_health_page() {
	if ( ! current_user_can( 'manage_options' ) ) {
		return;
	}

	$report       = a11y_widget_get_widget_health_report();
	$status       = isset( $report['status'] ) ? sanitize_html_class( (string) $report['status'] ) : 'ok';
	$status_label = isset( $report['status_label'] ) ? (string) $report['status_label'] : a11y_widget_get_health_level_label( $status );
	$summary      = isset( $report['summary'] ) ? (string) $report['summary'] : '';
	$metrics      = isset( $report['metrics'] ) && is_array( $report['metrics'] ) ? $report['metrics'] : array();
	$checks       = isset( $report['checks'] ) && is_array( $report['checks'] ) ? $report['checks'] : array();
	$actions      = array();

	foreach ( $checks as $check ) {
		$check_level = isset( $check['level'] ) ? sanitize_key( (string) $check['level'] ) : 'ok';

		if ( a11y_widget_get_health_level_weight( $check_level ) < 2 ) {
			continue;
		}

		$action_url   = isset( $check['action_url'] ) ? trim( (string) $check['action_url'] ) : '';
		$action_label = isset( $check['action_label'] ) ? trim( (string) $check['action_label'] ) : '';

		if ( '' === $action_url || '' === $action_label ) {
			continue;
		}

		$actions[] = array(
			'level' => $check_level,
			'title' => isset( $check['title'] ) ? (string) $check['title'] : '',
			'url'   => $action_url,
			'label' => $action_label,
		);
	}
	?>
	<div class="wrap a11y-widget-admin a11y-widget-admin-health">
		<h1><?php esc_html_e( 'Widget health', 'a11y-widget' ); ?></h1>
		<p class="a11y-widget-admin__intro">
			<?php esc_html_e( 'Local diagnostics of the widget configuration. No external calls are made and RGAA_Audit criteria, evidence or anomalies are not read here.', 'a11y-widget' ); ?>
		</p>

		<section class="a11y-widget-admin-card a11y-widget-admin-health-summary" aria-labelledby="a11y-widget-health-summary-title">
			<div class="a11y-widget-admin-health-summary__header">
				<span class="a11y-widget-admin-health-badge a11y-widget-admin-health-badge--<?php echo esc_attr( $status ); ?>">
					<?php echo esc_html( $status_label ); ?>
				</span>
				<div>
					<h2 id="a11y-widget-health-summary-title"><?php esc_html_e( 'Local diagnosis', 'a11y-widget' ); ?></h2>
					<p class="description"><?php echo esc_html( $summary ); ?></p>
				</div>
			</div>

			<dl class="a11y-widget-admin-health-metrics">
				<?php foreach ( $metrics as $metric ) : ?>
					<div>
						<dt><?php echo esc_html( isset( $metric['label'] ) ? $metric['label'] : '' ); ?></dt>
						<dd><?php echo esc_html( isset( $metric['value'] ) ? $metric['value'] : '' ); ?></dd>
					</div>
				<?php endforeach; ?>
			</dl>
		</section>

		<section class="a11y-widget-admin-card a11y-widget-admin-health-checks" aria-labelledby="a11y-widget-health-checks-title">
			<h2 class="a11y-widget-admin-section__title" id="a11y-widget-health-checks-title"><?php esc_html_e( 'Local controls', 'a11y-widget' ); ?></h2>
			<ul class="a11y-widget-admin-health-checks__list">
				<?php foreach ( $checks as $check ) : ?>
					<?php
					$check_level  = isset( $check['level'] ) ? sanitize_html_class( (string) $check['level'] ) : 'ok';
					$check_title  = isset( $check['title'] ) ? (string) $check['title'] : '';
					$check_text   = isset( $check['text'] ) ? (string) $check['text'] : '';
					$action_url   = isset( $check['action_url'] ) ? trim( (string) $check['action_url'] ) : '';
					$action_label = isset( $check['action_label'] ) ? trim( (string) $check['action_label'] ) : '';
					?>
					<li class="a11y-widget-admin-health-check a11y-widget-admin-health-check--<?php echo esc_attr( $check_level ); ?>">
						<span class="a11y-widget-admin-health-badge a11y-widget-admin-health-badge--<?php echo esc_attr( $check_level ); ?>">
							<?php echo esc_html( a11y_widget_get_health_level_label( $check_level ) ); ?>
						</span>
						<div class="a11y-widget-admin-health-check__body">
							<h3><?php echo esc_html( $check_title ); ?></h3>
							<p class="description"><?php echo esc_html( $check_text ); ?></p>
							<?php if ( '' !== $action_url && '' !== $action_label ) : ?>
								<a class="button button-secondary" href="<?php echo esc_url( $action_url ); ?>">
									<?php echo esc_html( $action_label ); ?>
								</a>
							<?php endif; ?>
						</div>
					</li>
				<?php endforeach; ?>
			</ul>
		</section>

		<section class="a11y-widget-admin-card a11y-widget-admin-health-actions" aria-labelledby="a11y-widget-health-actions-title">
			<h2 class="a11y-widget-admin-section__title" id="a11y-widget-health-actions-title"><?php esc_html_e( 'Recommended continuation', 'a11y-widget' ); ?></h2>
			<?php if ( empty( $actions ) ) : ?>
				<p class="description"><?php esc_html_e( 'No blocking action has been reported. Keep a keyboard/front recipe before publishing.', 'a11y-widget' ); ?></p>
			<?php else : ?>
				<ul class="a11y-widget-admin-health-actions__list">
					<?php foreach ( $actions as $action ) : ?>
						<li>
							<span class="a11y-widget-admin-health-badge a11y-widget-admin-health-badge--<?php echo esc_attr( sanitize_html_class( $action['level'] ) ); ?>">
								<?php echo esc_html( a11y_widget_get_health_level_label( $action['level'] ) ); ?>
							</span>
							<span><?php echo esc_html( $action['title'] ); ?></span>
							<a class="button button-secondary" href="<?php echo esc_url( $action['url'] ); ?>">
								<?php echo esc_html( $action['label'] ); ?>
							</a>
						</li>
					<?php endforeach; ?>
				</ul>
			<?php endif; ?>
		</section>
	</div>
	<?php
}

/**
 * Render the audit and follow-up administration page.
 */
function a11y_widget_render_audit_page() {
	if ( ! current_user_can( 'manage_options' ) ) {
		return;
	}

	$statement_option_key     = a11y_widget_get_accessibility_statement_option_name();
	$statement_options        = a11y_widget_get_accessibility_statement_options();
	$statement_status_choices = a11y_widget_get_accessibility_statement_status_choices();
	$statement_status         = isset( $statement_options['audit_status'] )
		? sanitize_key( (string) $statement_options['audit_status'] )
		: 'not_assessed';
	$statement_status_label   = isset( $statement_status_choices[ $statement_status ] )
		? $statement_status_choices[ $statement_status ]
		: $statement_status_choices['not_assessed'];
	$followup_notices         = a11y_widget_get_audit_followup_notices( $statement_options );
	$rgaa_integration         = a11y_widget_get_rgaa_audit_integration_status();
	$rgaa_audit_admin_url     = isset( $rgaa_integration['admin_url'] ) ? (string) $rgaa_integration['admin_url'] : '';
	$rgaa_detected            = ! empty( $rgaa_integration['detected'] );
	$rgaa_version             = isset( $rgaa_integration['version'] ) ? (string) $rgaa_integration['version'] : '';
	$rgaa_mode                = isset( $rgaa_integration['mode'] ) ? (string) $rgaa_integration['mode'] : '';
	$credits_url              = admin_url( 'admin.php?page=a11y-widget-credits' );
	?>
	<div class="wrap a11y-widget-admin a11y-widget-admin-audit">
		<h1><?php esc_html_e( 'Audit and monitoring', 'a11y-widget' ); ?></h1>
		<p class="a11y-widget-admin__intro">
			<?php esc_html_e( 'This screen keeps an audit summary on the administration side. RGAA_Audit remains the reference application for criteria, evidence, anomalies and reports; the public widget remains limited to a summary declaration.', 'a11y-widget' ); ?>
		</p>

		<div class="a11y-widget-admin-audit__layout">
			<section class="a11y-widget-admin-card a11y-widget-admin-audit-summary-card">
				<h2 class="a11y-widget-admin-section__title"><?php esc_html_e( 'Tracking Status', 'a11y-widget' ); ?></h2>
				<dl class="a11y-widget-admin-audit-summary">
					<div>
						<dt><?php esc_html_e( 'Display in widget', 'a11y-widget' ); ?></dt>
						<dd><?php echo ! empty( $statement_options['enabled'] ) ? esc_html__( 'Enabled', 'a11y-widget' ) : esc_html__( 'Off', 'a11y-widget' ); ?></dd>
					</div>
					<div>
						<dt><?php esc_html_e( 'Public statement', 'a11y-widget' ); ?></dt>
						<dd><?php echo ! empty( $statement_options['declaration_url'] ) ? esc_html__( 'URL entered', 'a11y-widget' ) : esc_html__( 'Not provided', 'a11y-widget' ); ?></dd>
					</div>
					<div>
						<dt><?php esc_html_e( 'Status declared', 'a11y-widget' ); ?></dt>
						<dd><?php echo esc_html( $statement_status_label ); ?></dd>
					</div>
					<div>
						<dt><?php esc_html_e( 'Audit date', 'a11y-widget' ); ?></dt>
						<dd><?php echo ! empty( $statement_options['audit_date'] ) ? esc_html( $statement_options['audit_date'] ) : esc_html__( 'Not provided', 'a11y-widget' ); ?></dd>
					</div>
					<div>
						<dt><?php esc_html_e( 'Related report', 'a11y-widget' ); ?></dt>
						<dd><?php echo ! empty( $statement_options['audit_url'] ) ? esc_html__( 'Yes', 'a11y-widget' ) : esc_html__( 'No', 'a11y-widget' ); ?></dd>
					</div>
				</dl>

				<div class="a11y-widget-admin-audit-actions">
					<?php if ( ! empty( $statement_options['declaration_url'] ) ) : ?>
						<a class="button button-secondary" href="<?php echo esc_url( $statement_options['declaration_url'] ); ?>" target="_blank" rel="noopener">
							<?php esc_html_e( 'Open public statement', 'a11y-widget' ); ?>
						</a>
					<?php endif; ?>
					<?php if ( ! empty( $statement_options['audit_url'] ) ) : ?>
						<a class="button button-secondary" href="<?php echo esc_url( $statement_options['audit_url'] ); ?>" target="_blank" rel="noopener">
							<?php esc_html_e( 'Open audit report', 'a11y-widget' ); ?>
						</a>
					<?php endif; ?>
					<a class="button button-secondary" href="<?php echo esc_url( $credits_url ); ?>">
						<?php esc_html_e( 'View project credits', 'a11y-widget' ); ?>
					</a>
				</div>
			</section>

			<section class="a11y-widget-admin-card a11y-widget-admin-audit-notices">
				<h2 class="a11y-widget-admin-section__title"><?php esc_html_e( 'Points of vigilance', 'a11y-widget' ); ?></h2>
				<ul class="a11y-widget-admin-audit-notices__list">
					<?php foreach ( $followup_notices as $notice ) : ?>
						<?php
						$notice_level = isset( $notice['level'] ) ? sanitize_html_class( $notice['level'] ) : 'info';
						?>
						<li class="a11y-widget-admin-audit-notice a11y-widget-admin-audit-notice--<?php echo esc_attr( $notice_level ); ?>">
							<strong><?php echo esc_html( isset( $notice['title'] ) ? $notice['title'] : '' ); ?></strong>
							<span><?php echo esc_html( isset( $notice['text'] ) ? $notice['text'] : '' ); ?></span>
						</li>
					<?php endforeach; ?>
				</ul>
			</section>

			<section class="a11y-widget-admin-card a11y-widget-admin-rgaa-integration" aria-labelledby="a11y-widget-rgaa-integration-title">
				<h2 class="a11y-widget-admin-section__title" id="a11y-widget-rgaa-integration-title"><?php esc_html_e( 'RGAA_Audit integration', 'a11y-widget' ); ?></h2>
				<p class="description">
					<?php esc_html_e( 'This card only verifies the link with the companion application. The widget remains read-only on this scope: it does not read the criteria grid, does not calculate compliance and does not create an RGAA anomaly automatically.', 'a11y-widget' ); ?>
				</p>
				<p class="description">
					<?php esc_html_e( 'Public comfort actions such as turning off active settings or erasing preferences never modify RGAA_Audit data.', 'a11y-widget' ); ?>
				</p>

				<dl class="a11y-widget-admin-rgaa-integration__status">
					<div>
						<dt><?php esc_html_e( 'State', 'a11y-widget' ); ?></dt>
						<dd>
							<span class="a11y-widget-admin-rgaa-integration__badge <?php echo $rgaa_detected ? 'a11y-widget-admin-rgaa-integration__badge--detected' : 'a11y-widget-admin-rgaa-integration__badge--missing'; ?>">
								<?php echo $rgaa_detected ? esc_html__( 'RGAA_Audit detected', 'a11y-widget' ) : esc_html__( 'RGAA_Audit not detected', 'a11y-widget' ); ?>
							</span>
						</dd>
					</div>
					<div>
						<dt><?php esc_html_e( 'Version', 'a11y-widget' ); ?></dt>
						<dd><?php echo '' !== $rgaa_version ? esc_html( $rgaa_version ) : esc_html__( 'Not provided', 'a11y-widget' ); ?></dd>
					</div>
					<div>
						<dt><?php esc_html_e( 'Administration link', 'a11y-widget' ); ?></dt>
						<dd><?php echo '' !== $rgaa_audit_admin_url ? esc_html__( 'Available', 'a11y-widget' ) : esc_html__( 'Unavailable or hidden', 'a11y-widget' ); ?></dd>
					</div>
					<div>
						<dt><?php esc_html_e( 'Binding mode', 'a11y-widget' ); ?></dt>
						<dd><?php echo esc_html( $rgaa_mode ); ?></dd>
					</div>
				</dl>

				<div class="a11y-widget-admin-rgaa-integration__body">
					<div>
						<h3><?php esc_html_e( 'Responsibilities retained', 'a11y-widget' ); ?></h3>
						<ul class="a11y-widget-admin-rgaa-integration__rules">
							<li><?php esc_html_e( 'RGAA_Audit remains the source of truth for compliance criteria, evidence, anomalies, reporting and status.', 'a11y-widget' ); ?></li>
							<li><?php esc_html_e( 'The widget only displays convenience help, a summary declaration and administrator links.', 'a11y-widget' ); ?></li>
							<li><?php esc_html_e( 'User feedback remains human signals to be qualified, not automatic RGAA anomalies.', 'a11y-widget' ); ?></li>
						</ul>
					</div>

					<div class="a11y-widget-admin-rgaa-integration__actions">
						<?php if ( '' !== $rgaa_audit_admin_url ) : ?>
							<a class="button button-secondary" href="<?php echo esc_url( $rgaa_audit_admin_url ); ?>">
								<?php esc_html_e( 'Open RGAA_Audit', 'a11y-widget' ); ?>
							</a>
						<?php else : ?>
							<p class="description"><?php esc_html_e( 'No RGAA_Audit link is available at the moment. The widget continues to work in standalone mode.', 'a11y-widget' ); ?></p>
						<?php endif; ?>
						<p class="description">
							<?php esc_html_e( 'The a11y_widget_rgaa_audit_admin_url filter allows you to adapt this link if the companion application uses a different URL.', 'a11y-widget' ); ?>
						</p>
					</div>
				</div>
			</section>
		</div>

		<form method="post" action="options.php">
			<?php settings_fields( 'a11y_widget_audit_settings' ); ?>

			<fieldset class="a11y-widget-admin-card a11y-widget-admin-statement">
				<legend><?php esc_html_e( 'Public statement', 'a11y-widget' ); ?></legend>
				<p class="description">
					<?php esc_html_e( 'These two settings control what can appear in the public widget.', 'a11y-widget' ); ?>
				</p>

				<label class="a11y-widget-admin-statement__toggle" for="a11y-widget-audit-statement-enabled">
					<input type="hidden" name="<?php echo esc_attr( $statement_option_key ); ?>[enabled]" value="0" />
					<input
						type="checkbox"
						id="a11y-widget-audit-statement-enabled"
						name="<?php echo esc_attr( $statement_option_key ); ?>[enabled]"
						value="1"
						<?php checked( ! empty( $statement_options['enabled'] ) ); ?>
					/>
					<?php esc_html_e( 'Show a Declaration entry in the widget', 'a11y-widget' ); ?>
				</label>

				<div class="a11y-widget-admin-statement__fields">
					<div class="a11y-widget-admin-statement__field a11y-widget-admin-statement__field--wide">
						<label for="a11y-widget-audit-declaration-url"><?php esc_html_e( 'URL of published statement', 'a11y-widget' ); ?></label>
						<input
							type="url"
							id="a11y-widget-audit-declaration-url"
							class="regular-text"
							name="<?php echo esc_attr( $statement_option_key ); ?>[declaration_url]"
							value="<?php echo esc_attr( isset( $statement_options['declaration_url'] ) ? $statement_options['declaration_url'] : '' ); ?>"
							placeholder="<?php echo esc_attr( home_url( '/declaration-accessibilite/' ) ); ?>"
						/>
					</div>
				</div>
			</fieldset>

			<fieldset class="a11y-widget-admin-card a11y-widget-admin-statement a11y-widget-admin-audit-fields-card">
				<legend><?php esc_html_e( 'Related audit summary', 'a11y-widget' ); ?></legend>
				<p class="description">
					<?php esc_html_e( 'This information is used for administrator monitoring and can reflect an RGAA_Audit report. The public widget does not display the full grid or correction notes.', 'a11y-widget' ); ?>
				</p>

				<div class="a11y-widget-admin-statement__fields a11y-widget-admin-audit-fields">
					<div class="a11y-widget-admin-statement__field a11y-widget-admin-statement__field--wide">
						<label for="a11y-widget-audit-url"><?php esc_html_e( 'Audit or report URL', 'a11y-widget' ); ?></label>
						<input
							type="url"
							id="a11y-widget-audit-url"
							class="regular-text"
							name="<?php echo esc_attr( $statement_option_key ); ?>[audit_url]"
							value="<?php echo esc_attr( isset( $statement_options['audit_url'] ) ? $statement_options['audit_url'] : '' ); ?>"
						/>
						<p class="description"><?php esc_html_e( 'Link to the report, audit tool or verifiable summary.', 'a11y-widget' ); ?></p>
					</div>

					<div class="a11y-widget-admin-statement__field">
						<label for="a11y-widget-audit-date"><?php esc_html_e( 'Audit date', 'a11y-widget' ); ?></label>
						<input
							type="date"
							id="a11y-widget-audit-date"
							name="<?php echo esc_attr( $statement_option_key ); ?>[audit_date]"
							value="<?php echo esc_attr( isset( $statement_options['audit_date'] ) ? $statement_options['audit_date'] : '' ); ?>"
						/>
					</div>

					<div class="a11y-widget-admin-statement__field">
						<label for="a11y-widget-audit-status"><?php esc_html_e( 'Status declared', 'a11y-widget' ); ?></label>
						<select
							id="a11y-widget-audit-status"
							name="<?php echo esc_attr( $statement_option_key ); ?>[audit_status]"
						>
							<?php foreach ( $statement_status_choices as $status_slug => $status_label ) : ?>
								<option value="<?php echo esc_attr( $status_slug ); ?>" <?php selected( $statement_status, $status_slug ); ?>>
									<?php echo esc_html( $status_label ); ?>
								</option>
							<?php endforeach; ?>
						</select>
					</div>

					<div class="a11y-widget-admin-statement__field">
						<label for="a11y-widget-audit-compliance-rate"><?php esc_html_e( 'Rate indicated', 'a11y-widget' ); ?></label>
						<input
							type="number"
							id="a11y-widget-audit-compliance-rate"
							name="<?php echo esc_attr( $statement_option_key ); ?>[compliance_rate]"
							value="<?php echo esc_attr( isset( $statement_options['compliance_rate'] ) ? $statement_options['compliance_rate'] : '' ); ?>"
							min="0"
							max="100"
							step="0.1"
						/>
						<p class="description"><?php esc_html_e( 'Optional percentage, only if it comes from the report.', 'a11y-widget' ); ?></p>
					</div>

					<div class="a11y-widget-admin-statement__field">
						<label for="a11y-widget-audit-auditor"><?php esc_html_e( 'Directed by', 'a11y-widget' ); ?></label>
						<input
							type="text"
							id="a11y-widget-audit-auditor"
							name="<?php echo esc_attr( $statement_option_key ); ?>[auditor]"
							value="<?php echo esc_attr( isset( $statement_options['auditor'] ) ? $statement_options['auditor'] : '' ); ?>"
						/>
					</div>

					<div class="a11y-widget-admin-statement__field a11y-widget-admin-statement__field--wide">
						<label for="a11y-widget-audit-scope"><?php esc_html_e( 'Audited scope', 'a11y-widget' ); ?></label>
						<input
							type="text"
							id="a11y-widget-audit-scope"
							class="regular-text"
							name="<?php echo esc_attr( $statement_option_key ); ?>[audit_scope]"
							value="<?php echo esc_attr( isset( $statement_options['audit_scope'] ) ? $statement_options['audit_scope'] : '' ); ?>"
						/>
					</div>

					<div class="a11y-widget-admin-statement__field a11y-widget-admin-statement__field--wide">
						<label for="a11y-widget-audit-notes"><?php esc_html_e( 'Internal follow-up notes', 'a11y-widget' ); ?></label>
						<textarea
							id="a11y-widget-audit-notes"
							name="<?php echo esc_attr( $statement_option_key ); ?>[notes]"
							rows="5"
						><?php echo esc_textarea( isset( $statement_options['notes'] ) ? $statement_options['notes'] : '' ); ?></textarea>
						<p class="description"><?php esc_html_e( 'Notes for administration. They are not displayed in the public widget.', 'a11y-widget' ); ?></p>
					</div>
				</div>
			</fieldset>

			<?php submit_button( __( 'Save audit trail', 'a11y-widget' ) ); ?>
		</form>
	</div>
	<?php
}

/**
 * Render the project credits administration page.
 */
function a11y_widget_render_credits_page() {
	if ( ! current_user_can( 'manage_options' ) ) {
		return;
	}

	$creators = function_exists( 'a11y_widget_get_project_creators' )
		? a11y_widget_get_project_creators()
		: array();
	?>
	<div class="wrap a11y-widget-admin a11y-widget-admin-credits">
		<h1><?php esc_html_e( 'Credits', 'a11y-widget' ); ?></h1>
		<p class="a11y-widget-admin__intro">
			<?php esc_html_e( 'This page presents the creators and the framework of the MOBLS project. It is deliberately separated from the public panel and audit screens.', 'a11y-widget' ); ?>
		</p>

		<div class="a11y-widget-admin-credits__grid">
			<section class="a11y-widget-admin-card a11y-widget-admin-credits__card" aria-labelledby="a11y-widget-credits-creators-title">
				<h2 class="a11y-widget-admin-section__title" id="a11y-widget-credits-creators-title"><?php esc_html_e( 'Creators of the application', 'a11y-widget' ); ?></h2>
				<ul class="a11y-widget-admin-credits__people">
					<?php foreach ( $creators as $creator ) : ?>
						<li><?php echo esc_html( $creator ); ?></li>
					<?php endforeach; ?>
				</ul>
			</section>

			<section class="a11y-widget-admin-card a11y-widget-admin-credits__card" aria-labelledby="a11y-widget-credits-context-title">
				<h2 class="a11y-widget-admin-section__title" id="a11y-widget-credits-context-title"><?php esc_html_e( 'Project framework', 'a11y-widget' ); ?></h2>
				<dl class="a11y-widget-admin-credits__meta">
					<div>
						<dt><?php esc_html_e( 'Project Name', 'a11y-widget' ); ?></dt>
						<dd><?php esc_html_e( 'MOBLS', 'a11y-widget' ); ?></dd>
					</div>
					<div>
						<dt><?php esc_html_e( 'Organization', 'a11y-widget' ); ?></dt>
						<dd><?php esc_html_e( 'South Brittany University', 'a11y-widget' ); ?></dd>
					</div>
					<div>
						<dt><?php esc_html_e( 'Supervising professor', 'a11y-widget' ); ?></dt>
						<dd><?php esc_html_e( 'Jérôme Le Gousse', 'a11y-widget' ); ?></dd>
					</div>
					<div>
						<dt><?php esc_html_e( 'AI used', 'a11y-widget' ); ?></dt>
						<dd><?php esc_html_e( 'ChatGPT, Gemini, Mistral, Claude, Copilot', 'a11y-widget' ); ?></dd>
					</div>
				</dl>
			</section>

			<section class="a11y-widget-admin-card a11y-widget-admin-credits__card" aria-labelledby="a11y-widget-credits-scope-title">
				<h2 class="a11y-widget-admin-section__title" id="a11y-widget-credits-scope-title"><?php esc_html_e( 'Perimeter reminder', 'a11y-widget' ); ?></h2>
				<p class="description">
					<?php esc_html_e( 'Credits identify the people who created the application. They do not constitute a declaration of RGAA/WCAG conformity and do not modify the settings of the widget.', 'a11y-widget' ); ?>
				</p>
				<p>
					<a class="button button-secondary" href="<?php echo esc_url( admin_url( 'admin.php?page=a11y-widget-audit' ) ); ?>">
						<?php esc_html_e( 'Back to Audit and monitoring', 'a11y-widget' ); ?>
					</a>
				</p>
			</section>
		</div>
	</div>
	<?php
}

/**
 * Render a single feedback entry detail panel.
 *
 * @param WP_Post               $feedback_item  Feedback post.
 * @param array<string, string> $rating_choices Rating labels.
 * @param array<string, string> $status_choices Status labels.
 * @param array<string, string> $list_args      Active list context.
 */
function a11y_widget_render_feedback_detail( $feedback_item, $rating_choices, $status_choices, $list_args ) {
	$status_filter = isset( $list_args['feedback_status'] ) ? $list_args['feedback_status'] : '';
	$search        = isset( $list_args['s'] ) ? $list_args['s'] : '';
	$paged         = isset( $list_args['paged'] ) ? absint( $list_args['paged'] ) : 1;
	$rating        = get_post_meta( $feedback_item->ID, '_a11y_widget_feedback_rating', true );
	$page          = get_post_meta( $feedback_item->ID, '_a11y_widget_feedback_page_url', true );
	$profile       = get_post_meta( $feedback_item->ID, '_a11y_widget_feedback_profile', true );
	$features      = get_post_meta( $feedback_item->ID, '_a11y_widget_feedback_features', true );
	$status        = get_post_meta( $feedback_item->ID, '_a11y_widget_feedback_status', true );
	$note          = get_post_meta( $feedback_item->ID, '_a11y_widget_feedback_internal_note', true );

	if ( ! is_array( $features ) ) {
		$features = array();
	}

	if ( ! isset( $status_choices[ $status ] ) ) {
		$status = 'new';
	}

	$rating_label = isset( $rating_choices[ $rating ] ) ? $rating_choices[ $rating ] : __( 'Not specified', 'a11y-widget' );
	$date         = get_the_date( get_option( 'date_format' ) . ' ' . get_option( 'time_format' ), $feedback_item );
	$comment      = trim( (string) $feedback_item->post_content );
	$rgaa_url     = a11y_widget_get_rgaa_audit_admin_url();
	?>
	<section class="a11y-widget-admin-card a11y-widget-admin-feedback-detail" aria-labelledby="a11y-widget-feedback-detail-title">
		<div class="a11y-widget-admin-feedback-detail__header">
			<div>
				<h2 class="a11y-widget-admin-section__title" id="a11y-widget-feedback-detail-title">
					<?php
					echo esc_html(
						sprintf(
							/* translators: %d: feedback post ID */
							__( 'Return details #%d', 'a11y-widget' ),
							(int) $feedback_item->ID
						)
					);
					?>
				</h2>
				<p class="description">
					<?php esc_html_e( 'Internal tracking view. This feedback can help prioritize human verification, but it does not automatically become an RGAA anomaly.', 'a11y-widget' ); ?>
				</p>
			</div>
			<a class="button button-secondary" href="<?php echo esc_url( a11y_widget_get_feedback_admin_url( $list_args ) ); ?>">
				<?php esc_html_e( 'Back to list', 'a11y-widget' ); ?>
			</a>
		</div>

		<div class="a11y-widget-admin-feedback-detail__grid">
			<div class="a11y-widget-admin-feedback-detail__main">
				<dl class="a11y-widget-admin-feedback-detail__summary">
					<div>
						<dt><?php esc_html_e( 'Date', 'a11y-widget' ); ?></dt>
						<dd><?php echo esc_html( $date ); ?></dd>
					</div>
					<div>
						<dt><?php esc_html_e( 'Status', 'a11y-widget' ); ?></dt>
						<dd>
							<span class="a11y-widget-admin-feedback-status a11y-widget-admin-feedback-status--<?php echo esc_attr( sanitize_html_class( $status ) ); ?>">
								<?php echo esc_html( $status_choices[ $status ] ); ?>
							</span>
						</dd>
					</div>
					<div>
						<dt><?php esc_html_e( 'Help received', 'a11y-widget' ); ?></dt>
						<dd><?php echo esc_html( $rating_label ); ?></dd>
					</div>
					<div>
						<dt><?php esc_html_e( 'Affected page', 'a11y-widget' ); ?></dt>
						<dd>
							<?php if ( '' !== $page ) : ?>
								<a href="<?php echo esc_url( $page ); ?>" target="_blank" rel="noopener">
									<?php echo esc_html( $page ); ?>
								</a>
							<?php else : ?>
								<?php esc_html_e( 'Not provided', 'a11y-widget' ); ?>
							<?php endif; ?>
						</dd>
					</div>
					<div>
						<dt><?php esc_html_e( 'Active profile', 'a11y-widget' ); ?></dt>
						<dd><?php echo '' !== $profile ? esc_html( $profile ) : esc_html__( 'None', 'a11y-widget' ); ?></dd>
					</div>
					<div>
						<dt><?php esc_html_e( 'Active functions', 'a11y-widget' ); ?></dt>
						<dd><?php echo ! empty( $features ) ? esc_html( implode( ', ', array_map( 'sanitize_key', $features ) ) ) : esc_html__( 'No features', 'a11y-widget' ); ?></dd>
					</div>
				</dl>

				<div class="a11y-widget-admin-feedback-detail__comment">
					<h3><?php esc_html_e( 'User comment', 'a11y-widget' ); ?></h3>
					<p><?php echo '' !== $comment ? esc_html( $comment ) : esc_html__( 'No comment.', 'a11y-widget' ); ?></p>
				</div>
			</div>

			<div class="a11y-widget-admin-feedback-detail__side">
				<form class="a11y-widget-admin-feedback-detail__form" method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>">
					<input type="hidden" name="action" value="a11y_widget_update_feedback_status" />
					<input type="hidden" name="feedback_id" value="<?php echo esc_attr( (string) $feedback_item->ID ); ?>" />
					<input type="hidden" name="feedback_detail" value="1" />
					<?php if ( '' !== $status_filter ) : ?>
						<input type="hidden" name="feedback_status_filter" value="<?php echo esc_attr( $status_filter ); ?>" />
					<?php endif; ?>
					<?php if ( '' !== $search ) : ?>
						<input type="hidden" name="feedback_search" value="<?php echo esc_attr( $search ); ?>" />
					<?php endif; ?>
					<?php if ( $paged > 1 ) : ?>
						<input type="hidden" name="feedback_paged" value="<?php echo esc_attr( (string) $paged ); ?>" />
					<?php endif; ?>
					<?php wp_nonce_field( 'a11y_widget_update_feedback_status_' . $feedback_item->ID ); ?>
					<label for="a11y-widget-feedback-detail-status"><?php esc_html_e( 'Processing status', 'a11y-widget' ); ?></label>
					<select id="a11y-widget-feedback-detail-status" name="feedback_status">
						<?php foreach ( $status_choices as $status_slug => $status_label ) : ?>
							<option value="<?php echo esc_attr( $status_slug ); ?>" <?php selected( $status, $status_slug ); ?>>
								<?php echo esc_html( $status_label ); ?>
							</option>
						<?php endforeach; ?>
					</select>
					<button type="submit" class="button button-secondary">
						<?php esc_html_e( 'Update status', 'a11y-widget' ); ?>
					</button>
				</form>

				<form class="a11y-widget-admin-feedback-detail__form" method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>">
					<input type="hidden" name="action" value="a11y_widget_update_feedback_note" />
					<input type="hidden" name="feedback_id" value="<?php echo esc_attr( (string) $feedback_item->ID ); ?>" />
					<input type="hidden" name="feedback_detail" value="1" />
					<?php if ( '' !== $status_filter ) : ?>
						<input type="hidden" name="feedback_status_filter" value="<?php echo esc_attr( $status_filter ); ?>" />
					<?php endif; ?>
					<?php if ( '' !== $search ) : ?>
						<input type="hidden" name="feedback_search" value="<?php echo esc_attr( $search ); ?>" />
					<?php endif; ?>
					<?php if ( $paged > 1 ) : ?>
						<input type="hidden" name="feedback_paged" value="<?php echo esc_attr( (string) $paged ); ?>" />
					<?php endif; ?>
					<?php wp_nonce_field( 'a11y_widget_update_feedback_note_' . $feedback_item->ID ); ?>
					<label for="a11y-widget-feedback-internal-note"><?php esc_html_e( 'Internal note', 'a11y-widget' ); ?></label>
					<textarea id="a11y-widget-feedback-internal-note" name="feedback_internal_note" rows="6"><?php echo esc_textarea( (string) $note ); ?></textarea>
					<p class="description"><?php esc_html_e( 'Private note for human tracking. It is never displayed in the public widget.', 'a11y-widget' ); ?></p>
					<button type="submit" class="button button-primary">
						<?php esc_html_e( 'Save note', 'a11y-widget' ); ?>
					</button>
				</form>

				<div class="a11y-widget-admin-feedback-detail__rgaa">
					<h3><?php esc_html_e( 'RGAA_Audit reconciliation', 'a11y-widget' ); ?></h3>
					<p class="description">
						<?php esc_html_e( 'Open RGAA_Audit only if this return must be qualified manually in an audit process. No anomaly is created automatically.', 'a11y-widget' ); ?>
					</p>
					<?php if ( '' !== $rgaa_url ) : ?>
						<a class="button button-secondary" href="<?php echo esc_url( $rgaa_url ); ?>">
							<?php esc_html_e( 'Open RGAA_Audit', 'a11y-widget' ); ?>
						</a>
					<?php else : ?>
						<p class="description"><?php esc_html_e( 'RGAA_Audit is not detected or its link is hidden.', 'a11y-widget' ); ?></p>
					<?php endif; ?>
				</div>
			</div>
		</div>
	</section>
	<?php
}

/**
 * Render the user feedback administration page.
 */
function a11y_widget_render_feedback_page() {
	if ( ! current_user_can( 'manage_options' ) ) {
		return;
	}

	$feedback_enabled         = a11y_widget_feedback_collection_enabled();
	$rating_choices           = a11y_widget_get_feedback_rating_choices();
	$status_choices           = a11y_widget_get_feedback_status_choices();
	$status_filter            = a11y_widget_get_feedback_status_filter_from_request();
	$feedback_search          = a11y_widget_get_feedback_search_from_request();
	$feedback_paged           = a11y_widget_get_feedback_paged_from_request();
	$feedback_list_args       = a11y_widget_get_feedback_list_args( $status_filter, $feedback_search, $feedback_paged );
	$status_counts            = a11y_widget_get_feedback_status_counts();
	$retention_value          = a11y_widget_get_feedback_retention_days();
	$retention_choices        = a11y_widget_get_feedback_retention_choices();
	$retention_label          = isset( $retention_choices[ $retention_value ] ) ? $retention_choices[ $retention_value ] : $retention_choices['90'];
	$retention_schedule       = defined( 'A11Y_WIDGET_FEEDBACK_RETENTION_HOOK' ) ? wp_next_scheduled( A11Y_WIDGET_FEEDBACK_RETENTION_HOOK ) : false;
	$retention_schedule_label = $retention_schedule
		? date_i18n( get_option( 'date_format' ) . ' ' . get_option( 'time_format' ), $retention_schedule )
		: '';
	$feedback_query_args      = a11y_widget_get_feedback_list_query_args( $status_filter, $feedback_search, $feedback_paged );

	$feedback_query = new WP_Query( $feedback_query_args );
	$feedback_items = $feedback_query->posts;
	$feedback_total = (int) $feedback_query->found_posts;
	$feedback_pages = (int) $feedback_query->max_num_pages;
	// phpcs:disable WordPress.Security.NonceVerification.Recommended -- These are sanitized read-only filters and redirect notices; all mutations use separate nonce-protected handlers.
	$message_key        = isset( $_GET['a11y_feedback_message'] ) ? sanitize_key( (string) wp_unslash( $_GET['a11y_feedback_message'] ) ) : '';
	$message_count      = isset( $_GET['a11y_feedback_count'] ) ? absint( wp_unslash( $_GET['a11y_feedback_count'] ) ) : null;
	$message_ignored    = isset( $_GET['a11y_feedback_ignored'] ) ? absint( wp_unslash( $_GET['a11y_feedback_ignored'] ) ) : 0;
	$detail_feedback_id = isset( $_GET['feedback_id'] ) ? absint( wp_unslash( $_GET['feedback_id'] ) ) : 0;
	// phpcs:enable WordPress.Security.NonceVerification.Recommended
	$detail_feedback_item = $detail_feedback_id ? a11y_widget_get_feedback_item( $detail_feedback_id ) : null;
	$message_lookup       = array(
		'status_updated'      => __( 'Return status updated.', 'a11y-widget' ),
		'note_updated'        => __( 'Internal note recorded.', 'a11y-widget' ),
		'deleted'             => __( 'Return deleted.', 'a11y-widget' ),
		'invalid_feedback'    => __( 'Return not found.', 'a11y-widget' ),
		'retention_unlimited' => __( 'The retention period is unlimited: no purge by seniority has been carried out.', 'a11y-widget' ),
	);

	if ( null !== $message_count ) {
		$message_lookup['bulk_archived'] = sprintf(
			/* translators: %d is the number of selected feedback entries archived. */
			_n( '%d return archived.', '%d returns archived.', $message_count, 'a11y-widget' ),
			$message_count
		);
		$message_lookup['purged_archived'] = sprintf(
			/* translators: %d is the number of archived feedback entries deleted. */
			_n( '%d archived return deleted.', '%d archived returns deleted.', $message_count, 'a11y-widget' ),
			$message_count
		);
		$message_lookup['purged_old'] = sprintf(
			/* translators: %d is the number of expired feedback entries deleted. */
			_n( '%d expired return removed.', '%d expired returns removed.', $message_count, 'a11y-widget' ),
			$message_count
		);
	} else {
		$message_lookup['bulk_archived']   = __( 'Selected returns archived.', 'a11y-widget' );
		$message_lookup['purged_archived'] = __( 'Archived returns deleted.', 'a11y-widget' );
		$message_lookup['purged_old']      = __( 'Expired returns removed.', 'a11y-widget' );
	}

	$export_args = array( 'action' => 'a11y_widget_export_feedback' );

	if ( '' !== $status_filter ) {
		$export_args['feedback_status'] = $status_filter;
	}

	if ( '' !== $feedback_search ) {
		$export_args['s'] = $feedback_search;
	}

	if ( $feedback_paged > 1 ) {
		$export_args['paged'] = (string) $feedback_paged;
	}

	$export_url = wp_nonce_url(
		add_query_arg(
			$export_args,
			admin_url( 'admin-post.php' )
		),
		'a11y_widget_export_feedback'
	);
	?>
	<div class="wrap a11y-widget-admin a11y-widget-admin-feedback">
		<h1><?php esc_html_e( 'User feedback', 'a11y-widget' ); ?></h1>
		<p class="a11y-widget-admin__intro">
			<?php esc_html_e( 'This page lists the returns sent from the widget. It is used for human monitoring of needs, not to produce an automatic diagnosis.', 'a11y-widget' ); ?>
		</p>

		<?php if ( isset( $message_lookup[ $message_key ] ) ) : ?>
			<div class="notice notice-success is-dismissible">
				<p><?php echo esc_html( $message_lookup[ $message_key ] ); ?></p>
				<?php if ( $message_ignored > 0 ) : ?>
					<p>
						<?php
						echo esc_html(
							sprintf(
								/* translators: %d is the number of selected feedback entries that could not be archived. */
								_n( '%d selected return was ignored because it is no longer available.', '%d selected returns were ignored because they are no longer available.', $message_ignored, 'a11y-widget' ),
								$message_ignored
							)
						);
						?>
					</p>
				<?php endif; ?>
			</div>
		<?php endif; ?>

		<?php if ( $detail_feedback_id && ! $detail_feedback_item ) : ?>
			<div class="notice notice-error">
				<p><?php esc_html_e( 'The requested return cannot be found or is no longer available.', 'a11y-widget' ); ?></p>
			</div>
		<?php endif; ?>

		<section class="a11y-widget-admin-card a11y-widget-admin-feedback-overview">
			<h2 class="a11y-widget-admin-section__title"><?php esc_html_e( 'Collection', 'a11y-widget' ); ?></h2>
			<p class="a11y-widget-admin-feedback-overview__status">
				<strong><?php esc_html_e( 'State :', 'a11y-widget' ); ?></strong>
				<?php echo $feedback_enabled ? esc_html__( 'activated', 'a11y-widget' ) : esc_html__( 'disabled', 'a11y-widget' ); ?>
			</p>
			<p class="description">
				<?php esc_html_e( 'When collection is disabled, the Feedback card does not appear in the public widget.', 'a11y-widget' ); ?>
			</p>
			<p class="a11y-widget-admin-feedback-overview__actions">
				<a class="button button-secondary" href="<?php echo esc_url( admin_url( 'admin.php?page=a11y-widget#a11y-widget-settings-feedback' ) ); ?>">
					<?php esc_html_e( 'Change collection setting', 'a11y-widget' ); ?>
				</a>
				<a class="button button-secondary" href="<?php echo esc_url( $export_url ); ?>">
					<?php echo '' !== $status_filter ? esc_html__( 'Export filter to CSV', 'a11y-widget' ) : esc_html__( 'Export to CSV', 'a11y-widget' ); ?>
				</a>
			</p>

			<nav class="a11y-widget-admin-feedback-filters" aria-label="<?php echo esc_attr__( 'Filter returns by status', 'a11y-widget' ); ?>">
				<?php
				$all_filter_classes = array( 'a11y-widget-admin-feedback-filter' );

				if ( '' === $status_filter ) {
					$all_filter_classes[] = 'a11y-widget-admin-feedback-filter--active';
				}
				?>
				<a
					class="<?php echo esc_attr( implode( ' ', $all_filter_classes ) ); ?>"
					href="<?php echo esc_url( a11y_widget_get_feedback_admin_url( a11y_widget_get_feedback_list_args( '', $feedback_search, 1 ) ) ); ?>"
					<?php if ( '' === $status_filter ) : ?>
						aria-current="page"
					<?php endif; ?>
				>
					<span><?php esc_html_e( 'All', 'a11y-widget' ); ?></span>
					<strong><?php echo esc_html( (string) $status_counts['all'] ); ?></strong>
				</a>
				<?php foreach ( $status_choices as $status_slug => $status_label ) : ?>
					<?php
					$filter_classes = array( 'a11y-widget-admin-feedback-filter' );

					if ( $status_filter === $status_slug ) {
						$filter_classes[] = 'a11y-widget-admin-feedback-filter--active';
					}
					?>
					<a
						class="<?php echo esc_attr( implode( ' ', $filter_classes ) ); ?>"
						href="<?php echo esc_url( a11y_widget_get_feedback_admin_url( a11y_widget_get_feedback_list_args( $status_slug, $feedback_search, 1 ) ) ); ?>"
						<?php if ( $status_filter === $status_slug ) : ?>
							aria-current="page"
						<?php endif; ?>
					>
						<span><?php echo esc_html( $status_label ); ?></span>
						<strong><?php echo esc_html( (string) $status_counts[ $status_slug ] ); ?></strong>
					</a>
				<?php endforeach; ?>
			</nav>

			<form class="a11y-widget-admin-feedback-search" method="get" action="<?php echo esc_url( admin_url( 'admin.php' ) ); ?>">
				<input type="hidden" name="page" value="a11y-widget-feedback" />
				<?php if ( '' !== $status_filter ) : ?>
					<input type="hidden" name="feedback_status" value="<?php echo esc_attr( $status_filter ); ?>" />
				<?php endif; ?>
				<label for="a11y-widget-feedback-search"><?php esc_html_e( 'Search returns', 'a11y-widget' ); ?></label>
				<input id="a11y-widget-feedback-search" type="search" name="s" value="<?php echo esc_attr( $feedback_search ); ?>" />
				<button type="submit" class="button button-secondary"><?php esc_html_e( 'Search', 'a11y-widget' ); ?></button>
				<?php if ( '' !== $feedback_search ) : ?>
					<a class="button button-link" href="<?php echo esc_url( a11y_widget_get_feedback_admin_url( a11y_widget_get_feedback_list_args( $status_filter, '', 1 ) ) ); ?>">
						<?php esc_html_e( 'Clear search', 'a11y-widget' ); ?>
					</a>
				<?php endif; ?>
			</form>

			<div class="a11y-widget-admin-feedback-maintenance">
				<p>
					<strong><?php esc_html_e( 'Conservation :', 'a11y-widget' ); ?></strong>
					<?php echo esc_html( $retention_label ); ?>
				</p>
				<p class="description">
					<?php if ( '' !== $retention_schedule_label ) : ?>
						<?php
						echo esc_html(
							sprintf(
								/* translators: %s: next scheduled purge date */
								__( 'Scheduled daily automatic purge. Next pass: %s.', 'a11y-widget' ),
								$retention_schedule_label
							)
						);
						?>
					<?php else : ?>
						<?php esc_html_e( 'Automatic purge not scheduled at this time. It will be recreated the next time the plugin is loaded.', 'a11y-widget' ); ?>
					<?php endif; ?>
				</p>
				<div class="a11y-widget-admin-feedback-maintenance__actions">
					<form
						method="post"
						action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>"
						onsubmit="return window.confirm('<?php echo esc_js( __( 'Permanently delete all archived returns?', 'a11y-widget' ) ); ?>');"
					>
						<input type="hidden" name="action" value="a11y_widget_purge_archived_feedback" />
						<?php
						if ( '' !== $status_filter ) :
							?>
							<input type="hidden" name="feedback_status_filter" value="<?php echo esc_attr( $status_filter ); ?>" /><?php endif; ?>
						<?php
						if ( '' !== $feedback_search ) :
							?>
							<input type="hidden" name="feedback_search" value="<?php echo esc_attr( $feedback_search ); ?>" /><?php endif; ?>
						<?php
						if ( $feedback_paged > 1 ) :
							?>
							<input type="hidden" name="feedback_paged" value="<?php echo esc_attr( (string) $feedback_paged ); ?>" /><?php endif; ?>
						<?php wp_nonce_field( 'a11y_widget_purge_archived_feedback' ); ?>
						<button type="submit" class="button button-secondary">
							<?php esc_html_e( 'Delete archived returns', 'a11y-widget' ); ?>
						</button>
					</form>
					<form
						method="post"
						action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>"
						onsubmit="return window.confirm('<?php echo esc_js( __( 'Permanently delete returns older than the chosen retention period?', 'a11y-widget' ) ); ?>');"
					>
						<input type="hidden" name="action" value="a11y_widget_purge_old_feedback" />
						<?php
						if ( '' !== $status_filter ) :
							?>
							<input type="hidden" name="feedback_status_filter" value="<?php echo esc_attr( $status_filter ); ?>" /><?php endif; ?>
						<?php
						if ( '' !== $feedback_search ) :
							?>
							<input type="hidden" name="feedback_search" value="<?php echo esc_attr( $feedback_search ); ?>" /><?php endif; ?>
						<?php
						if ( $feedback_paged > 1 ) :
							?>
							<input type="hidden" name="feedback_paged" value="<?php echo esc_attr( (string) $feedback_paged ); ?>" /><?php endif; ?>
						<?php wp_nonce_field( 'a11y_widget_purge_old_feedback' ); ?>
						<button type="submit" class="button button-secondary">
							<?php esc_html_e( 'Delete expired returns', 'a11y-widget' ); ?>
						</button>
					</form>
				</div>
			</div>
		</section>

		<?php if ( $detail_feedback_item ) : ?>
			<?php a11y_widget_render_feedback_detail( $detail_feedback_item, $rating_choices, $status_choices, $feedback_list_args ); ?>
		<?php endif; ?>

		<section class="a11y-widget-admin-card a11y-widget-admin-feedback-list">
			<h2 class="a11y-widget-admin-section__title">
				<?php
				// translators: %s is the active feedback status filter label.
					echo '' !== $status_filter ? esc_html( sprintf( __( 'Latest returns: %s', 'a11y-widget' ), $status_choices[ $status_filter ] ) ) : esc_html__( 'Latest returns', 'a11y-widget' );
				?>
			</h2>
			<p class="description">
				<?php
				printf(
					/* translators: %d: number of feedback entries matching the active filters. */
					esc_html( _n( '%d return found.', '%d returns found.', $feedback_total, 'a11y-widget' ) ),
					(int) $feedback_total
				);
				?>
			</p>

			<?php if ( empty( $feedback_items ) ) : ?>
				<div class="a11y-widget-admin-empty-state">
					<p class="a11y-widget-admin-empty-state__title">
						<?php
						if ( '' !== $feedback_search ) {
							esc_html_e( 'No return matches this search.', 'a11y-widget' );
						} elseif ( '' !== $status_filter ) {
							esc_html_e( 'No returns to process for this filter.', 'a11y-widget' );
						} else {
							esc_html_e( 'No returns received yet.', 'a11y-widget' );
						}
						?>
					</p>
					<p class="description">
						<?php esc_html_e( 'Returns sent from the widget will appear here with their status, the page concerned and the active settings.', 'a11y-widget' ); ?>
					</p>
					<p>
						<a class="button button-secondary" href="<?php echo esc_url( admin_url( 'admin.php?page=a11y-widget#a11y-widget-settings-feedback' ) ); ?>">
							<?php esc_html_e( 'Configure collection', 'a11y-widget' ); ?>
						</a>
					</p>
				</div>
			<?php else : ?>
				<form id="a11y-widget-feedback-bulk-form" class="a11y-widget-admin-feedback-bulk" method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>">
					<input type="hidden" name="action" value="a11y_widget_bulk_archive_feedback" />
					<?php if ( '' !== $status_filter ) : ?>
						<input type="hidden" name="feedback_status_filter" value="<?php echo esc_attr( $status_filter ); ?>" />
					<?php endif; ?>
					<?php if ( '' !== $feedback_search ) : ?>
						<input type="hidden" name="feedback_search" value="<?php echo esc_attr( $feedback_search ); ?>" />
					<?php endif; ?>
					<?php if ( $feedback_paged > 1 ) : ?>
						<input type="hidden" name="feedback_paged" value="<?php echo esc_attr( (string) $feedback_paged ); ?>" />
					<?php endif; ?>
					<?php wp_nonce_field( 'a11y_widget_bulk_archive_feedback' ); ?>
					<label for="a11y-widget-feedback-bulk-action"><?php esc_html_e( 'Selected returns', 'a11y-widget' ); ?></label>
					<select id="a11y-widget-feedback-bulk-action" name="feedback_bulk_action">
						<option value="archive"><?php esc_html_e( 'Archive', 'a11y-widget' ); ?></option>
					</select>
					<button type="submit" class="button button-secondary"><?php esc_html_e( 'Apply', 'a11y-widget' ); ?></button>
				</form>
				<div class="a11y-widget-admin-feedback-table-wrap">
					<table class="widefat striped a11y-widget-admin-feedback-table">
						<caption class="screen-reader-text"><?php esc_html_e( 'Latest user feedback received from the widget', 'a11y-widget' ); ?></caption>
						<thead>
							<tr>
								<th scope="col" class="check-column">
									<input type="checkbox" data-feedback-select-all aria-label="<?php echo esc_attr__( 'Select all returns on this page', 'a11y-widget' ); ?>" />
								</th>
								<th scope="col"><?php esc_html_e( 'Date', 'a11y-widget' ); ?></th>
								<th scope="col"><?php esc_html_e( 'Status', 'a11y-widget' ); ?></th>
								<th scope="col"><?php esc_html_e( 'Help received', 'a11y-widget' ); ?></th>
								<th scope="col"><?php esc_html_e( 'Page', 'a11y-widget' ); ?></th>
								<th scope="col"><?php esc_html_e( 'Comment', 'a11y-widget' ); ?></th>
								<th scope="col"><?php esc_html_e( 'Context', 'a11y-widget' ); ?></th>
								<th scope="col"><?php esc_html_e( 'Actions', 'a11y-widget' ); ?></th>
							</tr>
						</thead>
						<tbody>
							<?php foreach ( $feedback_items as $feedback_item ) : ?>
								<?php
								$rating   = get_post_meta( $feedback_item->ID, '_a11y_widget_feedback_rating', true );
								$page     = get_post_meta( $feedback_item->ID, '_a11y_widget_feedback_page_url', true );
								$profile  = get_post_meta( $feedback_item->ID, '_a11y_widget_feedback_profile', true );
								$features = get_post_meta( $feedback_item->ID, '_a11y_widget_feedback_features', true );
								$status   = get_post_meta( $feedback_item->ID, '_a11y_widget_feedback_status', true );
								$note     = trim( (string) get_post_meta( $feedback_item->ID, '_a11y_widget_feedback_internal_note', true ) );

								if ( ! is_array( $features ) ) {
									$features = array();
								}

								if ( ! isset( $status_choices[ $status ] ) ) {
									$status = 'new';
								}

								$rating_label = isset( $rating_choices[ $rating ] ) ? $rating_choices[ $rating ] : __( 'Not specified', 'a11y-widget' );
								$date         = get_the_date( get_option( 'date_format' ) . ' ' . get_option( 'time_format' ), $feedback_item );
								$comment      = trim( (string) $feedback_item->post_content );
								?>
								<tr data-feedback-status="<?php echo esc_attr( $status ); ?>">
									<td class="check-column" data-label="<?php echo esc_attr__( 'Select', 'a11y-widget' ); ?>">
										<?php /* translators: %d: feedback post ID. */ ?>
										<input type="checkbox" form="a11y-widget-feedback-bulk-form" name="feedback_ids[]" value="<?php echo esc_attr( (string) $feedback_item->ID ); ?>" data-feedback-selection aria-label="<?php echo esc_attr( sprintf( __( 'Select return #%d', 'a11y-widget' ), $feedback_item->ID ) ); ?>" />
									</td>
									<td data-label="<?php echo esc_attr__( 'Date', 'a11y-widget' ); ?>"><?php echo esc_html( $date ); ?></td>
									<td data-label="<?php echo esc_attr__( 'Status', 'a11y-widget' ); ?>">
										<span class="a11y-widget-admin-feedback-status a11y-widget-admin-feedback-status--<?php echo esc_attr( sanitize_html_class( $status ) ); ?>">
											<?php echo esc_html( $status_choices[ $status ] ); ?>
										</span>
									</td>
									<td data-label="<?php echo esc_attr__( 'Help received', 'a11y-widget' ); ?>"><?php echo esc_html( $rating_label ); ?></td>
									<td data-label="<?php echo esc_attr__( 'Page', 'a11y-widget' ); ?>">
										<?php if ( '' !== $page ) : ?>
											<a href="<?php echo esc_url( $page ); ?>" target="_blank" rel="noopener">
											<?php echo esc_html( wp_parse_url( $page, PHP_URL_PATH ) ? wp_parse_url( $page, PHP_URL_PATH ) : $page ); ?>
											</a>
										<?php else : ?>
											<?php esc_html_e( 'Not provided', 'a11y-widget' ); ?>
										<?php endif; ?>
									</td>
									<td class="a11y-widget-admin-feedback-comment" data-label="<?php echo esc_attr__( 'Comment', 'a11y-widget' ); ?>">
										<?php echo '' !== $comment ? esc_html( $comment ) : esc_html__( 'No comment', 'a11y-widget' ); ?>
									</td>
									<td data-label="<?php echo esc_attr__( 'Context', 'a11y-widget' ); ?>">
										<span class="a11y-widget-admin-feedback-context">
											<span>
												<?php
												// translators: %s is the public profile slug reported by the widget.
												echo '' !== $profile ? esc_html( sprintf( __( 'Profile: %s', 'a11y-widget' ), $profile ) ) : esc_html__( 'Profile: none', 'a11y-widget' );
												?>
											</span>
											<span>
												<?php
												// translators: %s is the comma-separated list of active feature slugs reported by the widget.
												echo ! empty( $features ) ? esc_html( sprintf( __( 'Functions: %s', 'a11y-widget' ), implode( ', ', array_map( 'sanitize_key', $features ) ) ) ) : esc_html__( 'Functions: none', 'a11y-widget' );
												?>
											</span>
											<?php if ( '' !== $note ) : ?>
												<span><?php esc_html_e( 'Internal note: yes', 'a11y-widget' ); ?></span>
											<?php endif; ?>
										</span>
									</td>
									<td data-label="<?php echo esc_attr__( 'Actions', 'a11y-widget' ); ?>">
										<p class="a11y-widget-admin-feedback-detail-link">
											<a class="button button-secondary button-small" href="<?php echo esc_url( a11y_widget_get_feedback_detail_admin_url( $feedback_item->ID, $feedback_list_args ) ); ?>">
												<?php esc_html_e( 'See details', 'a11y-widget' ); ?>
											</a>
										</p>
										<form class="a11y-widget-admin-feedback-action" method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>">
											<input type="hidden" name="action" value="a11y_widget_update_feedback_status" />
											<input type="hidden" name="feedback_id" value="<?php echo esc_attr( (string) $feedback_item->ID ); ?>" />
											<?php if ( '' !== $status_filter ) : ?>
												<input type="hidden" name="feedback_status_filter" value="<?php echo esc_attr( $status_filter ); ?>" />
											<?php endif; ?>
											<?php
											if ( '' !== $feedback_search ) :
												?>
												<input type="hidden" name="feedback_search" value="<?php echo esc_attr( $feedback_search ); ?>" /><?php endif; ?>
											<?php
											if ( $feedback_paged > 1 ) :
												?>
												<input type="hidden" name="feedback_paged" value="<?php echo esc_attr( (string) $feedback_paged ); ?>" /><?php endif; ?>
											<?php wp_nonce_field( 'a11y_widget_update_feedback_status_' . $feedback_item->ID ); ?>
											<label class="screen-reader-text" for="a11y-widget-feedback-status-<?php echo esc_attr( (string) $feedback_item->ID ); ?>">
												<?php esc_html_e( 'Change return status', 'a11y-widget' ); ?>
											</label>
											<select id="a11y-widget-feedback-status-<?php echo esc_attr( (string) $feedback_item->ID ); ?>" name="feedback_status">
												<?php foreach ( $status_choices as $status_slug => $status_label ) : ?>
													<option value="<?php echo esc_attr( $status_slug ); ?>" <?php selected( $status, $status_slug ); ?>>
														<?php echo esc_html( $status_label ); ?>
													</option>
												<?php endforeach; ?>
											</select>
											<button type="submit" class="button button-secondary button-small">
												<?php esc_html_e( 'To update', 'a11y-widget' ); ?>
											</button>
										</form>
										<form
											class="a11y-widget-admin-feedback-action"
											method="post"
											action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>"
											onsubmit="return window.confirm('<?php echo esc_js( __( 'Delete this return permanently?', 'a11y-widget' ) ); ?>');"
										>
											<input type="hidden" name="action" value="a11y_widget_delete_feedback" />
											<input type="hidden" name="feedback_id" value="<?php echo esc_attr( (string) $feedback_item->ID ); ?>" />
											<?php if ( '' !== $status_filter ) : ?>
												<input type="hidden" name="feedback_status_filter" value="<?php echo esc_attr( $status_filter ); ?>" />
											<?php endif; ?>
											<?php
											if ( '' !== $feedback_search ) :
												?>
												<input type="hidden" name="feedback_search" value="<?php echo esc_attr( $feedback_search ); ?>" /><?php endif; ?>
											<?php
											if ( $feedback_paged > 1 ) :
												?>
												<input type="hidden" name="feedback_paged" value="<?php echo esc_attr( (string) $feedback_paged ); ?>" /><?php endif; ?>
											<?php wp_nonce_field( 'a11y_widget_delete_feedback_' . $feedback_item->ID ); ?>
											<button type="submit" class="button button-link-delete">
												<?php esc_html_e( 'DELETE', 'a11y-widget' ); ?>
											</button>
										</form>
									</td>
								</tr>
							<?php endforeach; ?>
						</tbody>
					</table>
				</div>
				<?php if ( $feedback_pages > 1 ) : ?>
					<nav class="a11y-widget-admin-feedback-pagination" aria-label="<?php echo esc_attr__( 'Feedback pagination', 'a11y-widget' ); ?>">
						<?php
						echo wp_kses_post(
							paginate_links(
								array(
									'base'      => a11y_widget_get_feedback_admin_url( array_merge( a11y_widget_get_feedback_list_args( $status_filter, $feedback_search, 1 ), array( 'paged' => '%#%' ) ) ),
									'current'   => $feedback_paged,
									'total'     => $feedback_pages,
									'type'      => 'list',
									'prev_text' => esc_html__( 'Previous', 'a11y-widget' ),
									'next_text' => esc_html__( 'Next', 'a11y-widget' ),
								)
							)
						);
						?>
					</nav>
				<?php endif; ?>
			<?php endif; ?>
		</section>
	</div>
	<?php
}

/**
 * Remove disabled sub-features from a feature tree.
 *
 * @param array $feature          Feature definition.
 * @param array $disabled_lookup  Lookup of disabled slugs.
 *
 * @return array
 */
function a11y_widget_filter_disabled_subfeatures( $feature, $disabled_lookup ) {
	if ( empty( $feature['children'] ) || ! is_array( $feature['children'] ) ) {
		return $feature;
	}

	$filtered_children = array();

	foreach ( $feature['children'] as $child ) {
		if ( empty( $child['slug'] ) ) {
			continue;
		}

		$child_slug = sanitize_key( $child['slug'] );

		if ( '' === $child_slug || isset( $disabled_lookup[ $child_slug ] ) ) {
			continue;
		}

		if ( isset( $child['children'] ) && is_array( $child['children'] ) ) {
			$child = a11y_widget_filter_disabled_subfeatures( $child, $disabled_lookup );

			if ( empty( $child['children'] ) ) {
				unset( $child['children'] );
			}
		}

		$filtered_children[] = $child;
	}

	if ( empty( $filtered_children ) ) {
		unset( $feature['children'] );
	} else {
		$feature['children'] = array_values( $filtered_children );
	}

	return $feature;
}

/**
 * Remove disabled features from the sections used on the front-end.
 *
 * @param array $sections Sections passed to the template.
 *
 * @return array
 */
function a11y_widget_filter_disabled_features( $sections ) {
	if ( a11y_widget_force_all_features_enabled() ) {
		return $sections;
	}

	$doing_ajax = false;

	if ( function_exists( 'wp_doing_ajax' ) ) {
		$doing_ajax = wp_doing_ajax();
	} elseif ( defined( 'DOING_AJAX' ) && DOING_AJAX ) {
		$doing_ajax = true;
	}

	if ( is_admin() && ! $doing_ajax ) {
		return $sections;
	}

	$disabled = a11y_widget_get_disabled_features();

	if ( empty( $disabled ) ) {
		return $sections;
	}

	$disabled_lookup = array_fill_keys( $disabled, true );
	$filtered        = array();

	foreach ( $sections as $section ) {
		if ( ! isset( $section['children'] ) || ! is_array( $section['children'] ) ) {
			continue;
		}

		$children = array();

		foreach ( $section['children'] as $feature ) {
			$slug = isset( $feature['slug'] ) ? sanitize_key( $feature['slug'] ) : '';

			if ( '' === $slug ) {
				continue;
			}

			if ( isset( $disabled_lookup[ $slug ] ) ) {
				continue;
			}

			if ( isset( $feature['children'] ) && is_array( $feature['children'] ) ) {
				$feature = a11y_widget_filter_disabled_subfeatures( $feature, $disabled_lookup );

				if ( empty( $feature['children'] ) ) {
					continue;
				}
			}

			$children[] = $feature;
		}

		if ( empty( $children ) ) {
			continue;
		}

		$section['children'] = array_values( $children );
		$filtered[]          = $section;
	}

	return $filtered;
}
add_filter( 'a11y_widget_sections', 'a11y_widget_filter_disabled_features', 20 );
