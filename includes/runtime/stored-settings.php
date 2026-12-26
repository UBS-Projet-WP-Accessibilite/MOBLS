<?php
/**
 * Stored widget settings shared by the public site and the administration.
 *
 * The public renderer needs these readers: keep them out of admin-only files.
 *
 * @package A11y_Widget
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
			'group' => __( 'Motor', 'a11y-widget' ),
		),
		'moteur-curseur'                  => array(
			'label' => __( 'Custom cursor', 'a11y-widget' ),
			'group' => __( 'Motor', 'a11y-widget' ),
		),
		'epilepsie-protection'            => array(
			'label' => __( 'Reduction of visual triggers', 'a11y-widget' ),
			'group' => __( 'Movement', 'a11y-widget' ),
		),
		'audition-text-to-speech'         => array(
			'label' => __( 'Read aloud', 'a11y-widget' ),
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
			'hint'     => __( 'Fewer distractions and help to follow the text.', 'a11y-widget' ),
			'features' => array( 'cognitif-reading-guide', 'cognitif-reduire-distractions' ),
		),
		'text'    => array(
			'enabled'  => true,
			'label'    => __( 'Text only', 'a11y-widget' ),
			'hint'     => __( 'Page centered on the text, with images and media hidden.', 'a11y-widget' ),
			'features' => array( 'lecture-texte-seul', 'lecture-masquer-images', 'cognitif-reduire-distractions' ),
		),
		'motor'   => array(
			'enabled'  => true,
			'label'    => __( 'Easier navigation', 'a11y-widget' ),
			'hint'     => __( 'More visible buttons and a stronger cursor.', 'a11y-widget' ),
			'features' => array( 'moteur-boutons', 'moteur-curseur' ),
		),
		'safety'  => array(
			'enabled'  => true,
			'label'    => __( 'Visual safety', 'a11y-widget' ),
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

	// The administration lists every feature, but its preview must match the public site.
	$is_preview = ! empty( $GLOBALS['a11y_widget_force_assets'] );

	if ( is_admin() && ! $doing_ajax && ! $is_preview ) {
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
