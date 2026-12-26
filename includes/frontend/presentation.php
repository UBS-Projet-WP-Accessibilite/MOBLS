<?php
/**
 * Public presentation, logo, and visual option helpers.
 *
 * @package A11y_Widget
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Build a cache-busting asset version while keeping the public plugin version stable.
 *
 * @param string $relative_path Asset path relative to the plugin root.
 *
 * @return string
 */
function a11y_widget_get_asset_version( $relative_path ) {
	$relative_path = ltrim( (string) $relative_path, '/\\' );
	$asset_path    = A11Y_WIDGET_PATH . $relative_path;

	if ( file_exists( $asset_path ) ) {
		return A11Y_WIDGET_VERSION . '-' . filemtime( $asset_path );
	}

	return A11Y_WIDGET_VERSION;
}

/**
 * Retrieve inline SVG markup for a logo asset stored in the plugin.
 *
 * @param string $filename Logo filename relative to the plugin logo directory.
 *
 * @return string
 */
function a11y_widget_get_logo_svg_from_file( $filename ) {
	$filename = (string) $filename;

	if ( '' === $filename ) {
		return '';
	}

	if ( function_exists( 'trailingslashit' ) ) {
		$base_dir = trailingslashit( A11Y_WIDGET_PATH );
	} else {
		$base_dir = rtrim( A11Y_WIDGET_PATH, '/\\' ) . '/';
	}

	$path = $base_dir . 'logo/' . ltrim( $filename, '/\\' );

	if ( ! file_exists( $path ) || ! is_readable( $path ) ) {
		return '';
	}

	// phpcs:ignore WordPress.WP.AlternativeFunctions.file_get_contents_file_get_contents -- Reads a verified local bundled SVG, never a remote URL.
	$svg = file_get_contents( $path );

	if ( false === $svg ) {
		return '';
	}

	$clean_svg = preg_replace( '/<\?xml[^>]*\?>\s*/', '', $svg );

	if ( is_string( $clean_svg ) ) {
		$svg = $clean_svg;
	}

	return trim( (string) $svg );
}

/**
 * Apply a subset of CSS declarations defined in <style> blocks directly on the matching SVG nodes.
 *
 * Some environments strip or ignore embedded <style> tags in inline SVGs. By duplicating the
 * declarations as presentation attributes we make sure the logo keeps its colors even when the
 * stylesheet is discarded.
 *
 * @param DOMDocument $dom Parsed SVG document.
 * @param string      $css Raw CSS extracted from a <style> element.
 *
 * @return void
 */
function a11y_widget_apply_inline_svg_styles( DOMDocument $dom, $css ) {
	$css = (string) $css;

	if ( '' === trim( $css ) ) {
		return;
	}

	if ( ! preg_match_all( '/\.([A-Za-z0-9_-]+)\s*\{([^}]*)\}/', $css, $matches, PREG_SET_ORDER ) ) {
		return;
	}

	$attribute_map = array(
		'fill'              => 'fill',
		'stroke'            => 'stroke',
		'stroke-width'      => 'stroke-width',
		'stroke-linecap'    => 'stroke-linecap',
		'stroke-linejoin'   => 'stroke-linejoin',
		'stroke-miterlimit' => 'stroke-miterlimit',
		'stroke-dasharray'  => 'stroke-dasharray',
		'stroke-dashoffset' => 'stroke-dashoffset',
		'fill-opacity'      => 'fill-opacity',
		'stroke-opacity'    => 'stroke-opacity',
		'opacity'           => 'opacity',
		'stop-color'        => 'stop-color',
		'stop-opacity'      => 'stop-opacity',
	);

	$rules = array();

	foreach ( $matches as $rule ) {
		if ( count( $rule ) < 3 ) {
			continue;
		}

		$class_name = trim( $rule[1] );
		$block      = trim( $rule[2] );

		if ( '' === $class_name || '' === $block ) {
			continue;
		}

		$declarations = array();
		$properties   = preg_split( '/;/', $block );

		foreach ( $properties as $property ) {
			$property = trim( $property );

			if ( '' === $property ) {
				continue;
			}

			$parts = explode( ':', $property, 2 );

			if ( 2 !== count( $parts ) ) {
				continue;
			}

			$name  = strtolower( trim( $parts[0] ) );
			$value = trim( $parts[1] );

			if ( '' === $value || ! isset( $attribute_map[ $name ] ) ) {
				continue;
			}

			$attribute                  = $attribute_map[ $name ];
			$declarations[ $attribute ] = $value;
		}

		if ( empty( $declarations ) ) {
			continue;
		}

		$rules[ $class_name ] = $declarations;
	}

	if ( empty( $rules ) ) {
		return;
	}

	foreach ( $dom->getElementsByTagName( '*' ) as $node ) {
		if ( ! $node instanceof DOMElement ) {
			continue;
		}

		if ( ! $node->hasAttribute( 'class' ) ) {
			continue;
		}

		$class_value = trim( $node->getAttribute( 'class' ) );

		if ( '' === $class_value ) {
			continue;
		}

		$class_names = preg_split( '/\s+/', $class_value );

		foreach ( (array) $class_names as $candidate ) {
			$candidate = trim( (string) $candidate );

			if ( '' === $candidate || ! isset( $rules[ $candidate ] ) ) {
				continue;
			}

			foreach ( $rules[ $candidate ] as $attribute => $value ) {
				if ( $node->hasAttribute( $attribute ) && '' !== trim( $node->getAttribute( $attribute ) ) ) {
					continue;
				}

				$node->setAttribute( $attribute, $value );
			}
		}
	}
}

/**
 * Convert raw SVG markup to a data URI that can be used in an <img> tag.
 *
 * @param string $svg Raw SVG markup.
 *
 * @return string Data URI or empty string on failure.
 */
function a11y_widget_svg_markup_to_data_uri( $svg ) {
	$svg = trim( (string) $svg );

	if ( '' === $svg ) {
		return '';
	}

	if ( function_exists( 'mb_convert_encoding' ) ) {
		$encoded = mb_convert_encoding( $svg, 'UTF-8', 'UTF-8' );
		if ( false !== $encoded && '' !== $encoded ) {
			$svg = $encoded;
		}
	}

	// phpcs:ignore WordPress.PHP.DiscouragedPHPFunctions.obfuscation_base64_encode -- Encodes visible SVG markup in a standards-compliant data URI.
	$base64 = base64_encode( $svg );

	if ( false === $base64 || '' === $base64 ) {
		return '';
	}

	return 'data:image/svg+xml;base64,' . $base64;
}

/**
 * Scope the IDs defined inside an SVG fragment to prevent collisions.
 *
 * When several inline SVGs reuse the same <defs> identifiers (gradients,
 * masks, etc.), only the first definition remains effective in the DOM.
 * This helper rewrites those identifiers so each fragment stays isolated.
 *
 * @param string $svg   Raw SVG markup.
 * @param string $scope Identifier prefix to apply to every ID.
 *
 * @return string
 */
function a11y_widget_scope_logo_svg_ids( $svg, $scope ) {
	// phpcs:disable WordPress.NamingConventions.ValidVariableName.UsedPropertyNotSnakeCase -- DOM extension properties use their native camelCase names.
	$svg   = (string) $svg;
	$scope = (string) $scope;

	if ( '' === $svg ) {
		return '';
	}

	if ( ! class_exists( 'DOMDocument' ) || ! class_exists( 'DOMXPath' ) ) {
		return $svg;
	}

	if ( function_exists( 'sanitize_key' ) ) {
		$scope = sanitize_key( $scope );
	} else {
		$scope = strtolower( preg_replace( '/[^a-zA-Z0-9_-]+/', '-', $scope ) );
	}

	if ( '' === $scope ) {
		$scope = 'a11y-logo';
	}

	$dom                     = new DOMDocument();
	$dom->preserveWhiteSpace = true;
	$dom->formatOutput       = false;

	$previous_state = libxml_use_internal_errors( true );
	$loaded         = $dom->loadXML( $svg );
	libxml_clear_errors();
	libxml_use_internal_errors( $previous_state );

	if ( ! $loaded || ! $dom->documentElement ) {
		return $svg;
	}

	$xpath = new DOMXPath( $dom );
	$nodes = $xpath->query( '//*[@id]' );

	if ( ! $nodes || 0 === $nodes->length ) {
		return $svg;
	}

	$map = array();

	foreach ( $nodes as $index => $node ) {
		if ( ! $node instanceof DOMElement ) {
			continue;
		}

		$original_id = $node->getAttribute( 'id' );

		if ( '' === $original_id ) {
			continue;
		}

		if ( function_exists( 'sanitize_key' ) ) {
			$normalized = sanitize_key( $original_id );
		} else {
			$normalized = strtolower( preg_replace( '/[^a-zA-Z0-9_-]+/', '-', $original_id ) );
		}

		if ( '' === $normalized ) {
			$normalized = 'fragment-' . ( $index + 1 );
		}

		$new_id = $scope . '-' . $normalized;

		$node->setAttribute( 'id', $new_id );
		$map[ $original_id ] = $new_id;
	}

	if ( empty( $map ) ) {
		return $svg;
	}

	$url_attributes = array(
		'fill',
		'stroke',
		'clip-path',
		'mask',
		'filter',
		'style',
		'marker-start',
		'marker-mid',
		'marker-end',
	);

	foreach ( $dom->getElementsByTagName( '*' ) as $element ) {
		if ( ! $element->hasAttributes() ) {
			continue;
		}

		$attributes = array();

		foreach ( $element->attributes as $attr ) {
			$attributes[] = $attr;
		}

		foreach ( $attributes as $attr ) {
			$name  = $attr->nodeName;
			$value = $attr->nodeValue;

			if ( '' === $value ) {
				continue;
			}

			$updated = $value;

			if ( 'aria-labelledby' === $name || 'aria-describedby' === $name ) {
				$parts = preg_split( '/[[:space:]]+/', trim( $value ) );
				if ( ! empty( $parts ) ) {
					foreach ( $parts as $idx => $part ) {
						if ( isset( $map[ $part ] ) ) {
							$parts[ $idx ] = $map[ $part ];
						}
					}
					$updated = implode( ' ', array_filter( $parts ) );
				}
			} elseif ( 'href' === $name || 'xlink:href' === $name ) {
				foreach ( $map as $from => $to ) {
					if ( 0 === strpos( $updated, '#' . $from ) ) {
						$updated = '#' . $to . substr( $updated, strlen( '#' . $from ) );
						break;
					}
				}
			} else {
				$needs_url_replacement = in_array( $name, $url_attributes, true ) || false !== strpos( $updated, 'url(#' );

				if ( $needs_url_replacement ) {
					foreach ( $map as $from => $to ) {
						if ( false === strpos( $updated, $from ) ) {
							continue;
						}

						$double_quote = '"';
						$single_quote = "'";

						$updated = str_replace(
							array(
								'url(#' . $from . ')',
								'url(' . $double_quote . '#' . $from . $double_quote . ')',
								'url(' . $single_quote . '#' . $from . $single_quote . ')',
							),
							array(
								'url(#' . $to . ')',
								'url(' . $double_quote . '#' . $to . $double_quote . ')',
								'url(' . $single_quote . '#' . $to . $single_quote . ')',
							),
							$updated
						);
					}
				}
			}

			if ( $updated !== $value ) {
				$attr->nodeValue = $updated;
			}
		}
	}

	$style_nodes = $dom->getElementsByTagName( 'style' );

	if ( $style_nodes && $style_nodes->length > 0 ) {
		foreach ( $style_nodes as $style_node ) {
			if ( ! $style_node->firstChild ) {
				continue;
			}

			$css_content = $style_node->textContent;

			if ( '' === $css_content ) {
				continue;
			}

			$final_css = $css_content;

			if ( ! empty( $map ) ) {
				$updated_css = $css_content;

				foreach ( $map as $from => $to ) {
					$updated_css = str_replace(
						array(
							'url(#' . $from . ')',
							'url("#' . $from . '")',
							"url('#" . $from . "')",
						),
						array(
							'url(#' . $to . ')',
							'url("#' . $to . '")',
							"url('#" . $to . "')",
						),
						$updated_css
					);
				}

				if ( $updated_css !== $css_content ) {
					while ( $style_node->firstChild ) {
						$style_node->removeChild( $style_node->firstChild );
					}

					$style_node->appendChild( $dom->createTextNode( $updated_css ) );
					$final_css = $updated_css;
				}
			}

			a11y_widget_apply_inline_svg_styles( $dom, $final_css );
		}
	}

	return $dom->saveXML( $dom->documentElement );
	// phpcs:enable WordPress.NamingConventions.ValidVariableName.UsedPropertyNotSnakeCase
}

/**
 * Prepare SVG markup so that identifiers remain unique within the DOM.
 *
 * @param string      $svg     Raw SVG markup.
 * @param string      $slug    Logo slug used as part of the scope.
 * @param string|null $context Optional context identifier appended to the scope.
 *
 * @return string
 */
function a11y_widget_prepare_logo_svg_markup( $svg, $slug, $context = null ) {
	$svg  = (string) $svg;
	$slug = (string) $slug;

	if ( '' === $svg ) {
		return '';
	}

	if ( function_exists( 'sanitize_key' ) ) {
		$slug = sanitize_key( $slug );
	} else {
		$slug = strtolower( preg_replace( '/[^a-zA-Z0-9_-]+/', '-', $slug ) );
	}

	$parts = array( 'a11y', 'logo' );

	if ( '' !== $slug ) {
		$parts[] = $slug;
	}

	if ( null !== $context && '' !== $context ) {
		if ( function_exists( 'sanitize_key' ) ) {
			$context = sanitize_key( $context );
		} else {
			$context = strtolower( preg_replace( '/[^a-zA-Z0-9_-]+/', '-', $context ) );
		}

		if ( '' !== $context ) {
			$parts[] = $context;
		}
	}

	$base_scope = implode( '-', array_filter( $parts ) );

	if ( '' === $base_scope ) {
		$base_scope = 'a11y-logo';
	}

	if ( function_exists( 'wp_unique_id' ) ) {
		$scope = wp_unique_id( $base_scope . '-' );
	} else {
		$scope = $base_scope . '-' . uniqid( '', false );
	}

	return a11y_widget_scope_logo_svg_ids( $svg, $scope );
}

/**
 * Retrieve the available launcher logo variants.
 *
 * @return array<string, array{label:string, svg:string}>
 */
function a11y_widget_get_launcher_logo_variants() {
	static $variants = null;

	if ( null !== $variants ) {
		return $variants;
	}

	$path_markup = '<path fill="#ffffff" d="M12 2a2 2 0 1 0 0 4 2 2 0 0 0 0-4Zm6.75 6.5h-4.5v11a1 1 0 1 1-2 0v-5h-1v5a1 1 0 1 1-2 0v-11h-4.5a1 1 0 1 1 0-2h14a1 1 0 1 1 0 2Z" />';

	$variants = array(
		'bleu-vert' => array(
			'label' => __( 'Blue-green', 'a11y-widget' ),
			'svg'   => '<svg viewBox="0 0 24 24" role="img" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="12" fill="#0ea5e9" />' . $path_markup . '</svg>',
		),
		'bleu'      => array(
			'label' => __( 'Blue', 'a11y-widget' ),
			'svg'   => '<svg viewBox="0 0 24 24" role="img" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="12" fill="#2563eb" />' . $path_markup . '</svg>',
		),
		'orange'    => array(
			'label' => __( 'Orange', 'a11y-widget' ),
			'svg'   => '<svg viewBox="0 0 24 24" role="img" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="12" fill="#f97316" />' . $path_markup . '</svg>',
		),
		'rouge'     => array(
			'label' => __( 'Red', 'a11y-widget' ),
			'svg'   => '<svg viewBox="0 0 24 24" role="img" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="12" fill="#dc2626" />' . $path_markup . '</svg>',
		),
		'vert'      => array(
			'label' => __( 'Green', 'a11y-widget' ),
			'svg'   => '<svg viewBox="0 0 24 24" role="img" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="12" fill="#22c55e" />' . $path_markup . '</svg>',
		),
	);

	$logo_files = array(
		'bleu-vert' => 'logo_bleu-vert.svg',
		'bleu'      => 'logo_bleu.svg',
		'orange'    => 'logo_orange.svg',
		'rouge'     => 'logo_rouge.svg',
		'vert'      => 'logo_vert.svg',
	);

	foreach ( $logo_files as $slug => $filename ) {
		$file_markup = a11y_widget_get_logo_svg_from_file( $filename );

		if ( '' === $file_markup ) {
			continue;
		}

		if ( ! isset( $variants[ $slug ] ) || ! is_array( $variants[ $slug ] ) ) {
			$variants[ $slug ] = array();
		}

		$variants[ $slug ]['svg'] = $file_markup;
	}

	$variants = apply_filters( 'a11y_widget_launcher_logo_variants', $variants );

	if ( ! is_array( $variants ) ) {
		$variants = array();
	}

	$sanitized = array();

	foreach ( $variants as $slug => $data ) {
		if ( is_array( $data ) && isset( $data['slug'] ) ) {
			$slug = $data['slug'];
		}

		$slug = sanitize_key( (string) $slug );

		if ( '' === $slug ) {
			continue;
		}

		$label = '';
		$svg   = '';

		if ( is_array( $data ) ) {
			if ( isset( $data['label'] ) ) {
				$label = (string) $data['label'];
			}

			if ( isset( $data['svg'] ) ) {
				$svg = (string) $data['svg'];
			}
		} elseif ( is_string( $data ) ) {
			$svg = $data;
		}

		if ( '' === $svg ) {
			continue;
		}

		$sanitized[ $slug ] = array(
			'label' => $label,
			'svg'   => $svg,
		);
	}

	$variants = $sanitized;

	return $variants;
}

/**
 * Retrieve the default launcher logo slug.
 *
 * @return string
 */
function a11y_widget_get_launcher_logo_default() {
	return 'rouge';
}

/**
 * Helper that returns the option name used to store the selected launcher logo.
 *
 * @return string
 */
function a11y_widget_get_launcher_logo_option_name() {
	return 'a11y_widget_launcher_logo';
}

/**
 * Sanitize the launcher logo slug.
 *
 * @param mixed $value Raw value.
 *
 * @return string
 */
function a11y_widget_sanitize_launcher_logo( $value ) {
	if ( is_array( $value ) ) {
		$value = reset( $value );
	}

	$value   = sanitize_key( (string) $value );
	$choices = a11y_widget_get_launcher_logo_variants();

	if ( isset( $choices[ $value ] ) ) {
		return $value;
	}

	return a11y_widget_get_launcher_logo_default();
}

/**
 * Retrieve the sanitized launcher logo slug stored in the options table.
 *
 * @return string
 */
function a11y_widget_get_launcher_logo() {
	$option = get_option(
		a11y_widget_get_launcher_logo_option_name(),
		a11y_widget_get_launcher_logo_default()
	);

	return a11y_widget_sanitize_launcher_logo( $option );
}

/**
 * Default background mode applied when opening the accessibility panel.
 *
 * @return string
 */
function a11y_widget_get_background_mode_default() {
	return 'modal';
}

/**
 * Helper returning the option name storing the background mode value.
 *
 * @return string
 */
function a11y_widget_get_background_mode_option_name() {
	return 'a11y_widget_background_mode';
}

/**
 * Sanitize the chosen background mode.
 *
 * @param mixed $value Raw option value.
 *
 * @return string
 */
function a11y_widget_sanitize_background_mode( $value ) {
	if ( is_array( $value ) ) {
		$value = reset( $value );
	}

	$value   = sanitize_key( (string) $value );
	$choices = array( 'modal', 'interactive' );

	if ( in_array( $value, $choices, true ) ) {
		return $value;
	}

	return a11y_widget_get_background_mode_default();
}

/**
 * Retrieve the sanitized background mode stored in the database.
 *
 * @return string
 */
function a11y_widget_get_background_mode() {
	$option = get_option(
		a11y_widget_get_background_mode_option_name(),
		a11y_widget_get_background_mode_default()
	);

	return a11y_widget_sanitize_background_mode( $option );
}

/**
 * Option name helper for visual customization settings.
 *
 * @return string
 */
function a11y_widget_get_visual_options_option_name() {
	return 'a11y_widget_visual_options';
}

/**
 * Default visual customization values.
 *
 * The CSS file keeps the MOBLS values as its baseline. These defaults are also used
 * to sanitize stored options and to render the administration form.
 *
 * @return array<string, mixed>
 */
function a11y_widget_get_visual_options_default() {
	return array(
		'theme'            => 'mobls',
		'primary'          => '#d61e5b',
		'primary_contrast' => '#ffffff',
		'surface'          => '#ffffff',
		'surface_elev'     => '#f7f7f8',
		'text'             => '#1e1e20',
		'text_subtle'      => '#4b5563',
		'border'           => '#e6e6ea',
		'radius'           => 16,
	);
}

/**
 * Built-in visual presets.
 *
 * @return array<string, array<string, mixed>>
 */
function a11y_widget_get_visual_theme_presets() {
	$mobls = a11y_widget_get_visual_options_default();

	return array(
		'mobls'     => array_merge(
			$mobls,
			array(
				'label'       => __( 'MOBLS', 'a11y-widget' ),
				'description' => __( 'Current visual identity of the module.', 'a11y-widget' ),
			)
		),
		'wordpress' => array(
			'theme'            => 'wordpress',
			'label'            => __( 'Neutral WordPress', 'a11y-widget' ),
			'description'      => __( 'Sober palette, close to modern WordPress administration.', 'a11y-widget' ),
			'primary'          => '#3858e9',
			'primary_contrast' => '#ffffff',
			'surface'          => '#ffffff',
			'surface_elev'     => '#f6f7f7',
			'text'             => '#1e1e1e',
			'text_subtle'      => '#50575e',
			'border'           => '#dcdcde',
			'radius'           => 8,
		),
		'custom'    => array_merge(
			$mobls,
			array(
				'theme'       => 'custom',
				'label'       => __( 'Custom', 'a11y-widget' ),
				'description' => __( 'Uses the colors defined in the fields below.', 'a11y-widget' ),
			)
		),
	);
}

/**
 * Sanitize a hexadecimal color with a fallback.
 *
 * @param mixed  $value    Raw color value.
 * @param string $fallback Fallback color.
 *
 * @return string
 */
function a11y_widget_sanitize_hex_color_value( $value, $fallback ) {
	$fallback = (string) $fallback;
	$value    = is_scalar( $value ) ? trim( (string) $value ) : '';

	if ( function_exists( 'sanitize_hex_color' ) ) {
		$sanitized = sanitize_hex_color( $value );

		if ( is_string( $sanitized ) && '' !== $sanitized ) {
			return strtolower( $sanitized );
		}

		$fallback_sanitized = sanitize_hex_color( $fallback );

		return is_string( $fallback_sanitized ) && '' !== $fallback_sanitized
			? strtolower( $fallback_sanitized )
			: '#000000';
	}

	if ( preg_match( '/^#[0-9a-fA-F]{6}$/', $value ) ) {
		return strtolower( $value );
	}

	return preg_match( '/^#[0-9a-fA-F]{6}$/', $fallback ) ? strtolower( $fallback ) : '#000000';
}

/**
 * Sanitize visual customization settings.
 *
 * @param mixed $input Raw option value.
 *
 * @return array<string, mixed>
 */
function a11y_widget_sanitize_visual_options( $input ) {
	$defaults = a11y_widget_get_visual_options_default();

	if ( ! is_array( $input ) ) {
		$input = array();
	}

	$presets = a11y_widget_get_visual_theme_presets();
	$theme   = isset( $input['theme'] ) ? sanitize_key( (string) $input['theme'] ) : $defaults['theme'];

	if ( ! isset( $presets[ $theme ] ) ) {
		$theme = $defaults['theme'];
	}

	$sanitized = array(
		'theme' => $theme,
	);

	$color_keys = array(
		'primary',
		'primary_contrast',
		'surface',
		'surface_elev',
		'text',
		'text_subtle',
		'border',
	);

	foreach ( $color_keys as $key ) {
		$fallback          = isset( $defaults[ $key ] ) ? $defaults[ $key ] : '#000000';
		$sanitized[ $key ] = a11y_widget_sanitize_hex_color_value(
			isset( $input[ $key ] ) ? $input[ $key ] : $fallback,
			$fallback
		);
	}

	$radius = isset( $input['radius'] ) ? absint( $input['radius'] ) : (int) $defaults['radius'];

	if ( $radius < 0 ) {
		$radius = (int) $defaults['radius'];
	}

	if ( $radius > 32 ) {
		$radius = 32;
	}

	$sanitized['radius'] = $radius;

	return $sanitized;
}

/**
 * Retrieve stored visual customization settings.
 *
 * @return array<string, mixed>
 */
function a11y_widget_get_visual_options() {
	$stored = get_option(
		a11y_widget_get_visual_options_option_name(),
		a11y_widget_get_visual_options_default()
	);

	return a11y_widget_sanitize_visual_options( $stored );
}

/**
 * Resolve the active visual settings used on the front-end.
 *
 * @return array<string, mixed>
 */
function a11y_widget_get_active_visual_options() {
	$stored  = a11y_widget_get_visual_options();
	$presets = a11y_widget_get_visual_theme_presets();
	$theme   = isset( $stored['theme'] ) ? sanitize_key( (string) $stored['theme'] ) : 'mobls';

	if ( 'custom' === $theme ) {
		return $stored;
	}

	if ( isset( $presets[ $theme ] ) ) {
		return a11y_widget_sanitize_visual_options( $presets[ $theme ] );
	}

	return a11y_widget_get_visual_options_default();
}

/**
 * Build inline CSS variables for the selected visual theme.
 *
 * @return string
 */
function a11y_widget_get_visual_theme_inline_css() {
	$active = a11y_widget_get_active_visual_options();
	$theme  = isset( $active['theme'] ) ? sanitize_key( (string) $active['theme'] ) : 'mobls';

	if ( 'mobls' === $theme ) {
		return '';
	}

	$declarations = array(
		'--a11y-primary'          => $active['primary'],
		'--a11y-primary-contrast' => $active['primary_contrast'],
		'--a11y-surface'          => $active['surface'],
		'--a11y-surface-elev'     => $active['surface_elev'],
		'--a11y-text'             => $active['text'],
		'--a11y-text-subtle'      => $active['text_subtle'],
		'--a11y-border'           => $active['border'],
		'--a11y-radius'           => absint( $active['radius'] ) . 'px',
	);

	$css_parts = array();

	foreach ( $declarations as $name => $value ) {
		$css_parts[] = sprintf( '%s: %s;', $name, $value );
	}

	return sprintf(
		'#a11y-widget-root, #a11y-overlay { %s }',
		implode( ' ', $css_parts )
	);
}

/**
 * Retrieve the SVG markup for the given launcher logo.
 *
 * @param string|null $slug Logo slug. Defaults to the stored option.
 *
 * @return string
 */
function a11y_widget_get_launcher_logo_markup( $slug = null ) {
	$choices = a11y_widget_get_launcher_logo_variants();

	if ( null === $slug ) {
		$slug = a11y_widget_get_launcher_logo();
	} else {
		$slug = a11y_widget_sanitize_launcher_logo( $slug );
	}

	if ( isset( $choices[ $slug ] ) ) {
		return a11y_widget_prepare_logo_svg_markup( $choices[ $slug ]['svg'], $slug, 'launcher' );
	}

	$default = a11y_widget_get_launcher_logo_default();

	return isset( $choices[ $default ] )
		? a11y_widget_prepare_logo_svg_markup( $choices[ $default ]['svg'], $default, 'launcher' )
		: '';
}

/**
 * Retrieve an <img> tag containing the launcher logo as a data URI.
 *
 * @param string|null $slug    Logo slug. Defaults to the stored option.
 * @param string      $context Context identifier appended to the SVG scope.
 *
 * @return string
 */
function a11y_widget_get_launcher_logo_image_markup( $slug = null, $context = 'launcher' ) {
	$choices = a11y_widget_get_launcher_logo_variants();

	if ( null === $slug ) {
		$slug = a11y_widget_get_launcher_logo();
	} else {
		$slug = a11y_widget_sanitize_launcher_logo( $slug );
	}

	$svg_markup = '';

	if ( isset( $choices[ $slug ] ) ) {
		$svg_markup = a11y_widget_prepare_logo_svg_markup( $choices[ $slug ]['svg'], $slug, $context . '-image' );
	} else {
		$default = a11y_widget_get_launcher_logo_default();

		if ( isset( $choices[ $default ] ) ) {
			$svg_markup = a11y_widget_prepare_logo_svg_markup( $choices[ $default ]['svg'], $default, $context . '-image' );
		}
	}

	if ( '' === $svg_markup ) {
		return '';
	}

	$data_uri = a11y_widget_svg_markup_to_data_uri( $svg_markup );

	if ( '' === $data_uri ) {
		return '';
	}

	$attributes = array(
		'src'         => $data_uri,
		'alt'         => '',
		'role'        => 'presentation',
		'aria-hidden' => 'true',
		'decoding'    => 'async',
		'draggable'   => 'false',
	);

	$parts = array();

	foreach ( $attributes as $name => $value ) {
		$value = (string) $value;

		if ( function_exists( 'esc_attr' ) ) {
			$value = esc_attr( $value );
		}

		$parts[] = sprintf( '%s="%s"', $name, $value );
	}

	return '<img ' . implode( ' ', $parts ) . ' />';
}
