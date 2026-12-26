<?php
/**
 * Widget markup (front)
 * This is printed in the footer or via shortcode.
 *
 * @package A11y_Widget
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

$default_logo = '';

if ( function_exists( 'a11y_widget_get_launcher_logo_image_markup' ) ) {
	$default_logo = (string) a11y_widget_get_launcher_logo_image_markup( 'rouge', 'default' );
} elseif ( function_exists( 'a11y_widget_get_logo_svg_from_file' ) ) {
	$default_logo = a11y_widget_get_logo_svg_from_file( 'logo_rouge.svg' );
}

if ( '' === $default_logo ) {
	$default_logo = '<svg viewBox="0 0 24 24" role="img" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="12" fill="#dc2626" /><path fill="#ffffff" d="M12 2a2 2 0 1 0 0 4 2 2 0 0 0 0-4Zm6.75 6.5h-4.5v11a1 1 0 1 1-2 0v-5h-1v5a1 1 0 1 1-2 0v-11h-4.5a1 1 0 1 1 0-2h14a1 1 0 1 1 0 2Z" /></svg>';
}

if ( function_exists( 'a11y_widget_get_launcher_logo_image_markup' ) ) {
	$launcher_logo_markup = (string) a11y_widget_get_launcher_logo_image_markup( null, 'launcher' );
	$panel_logo_markup    = (string) a11y_widget_get_launcher_logo_image_markup( null, 'panel' );
} elseif ( function_exists( 'a11y_widget_get_launcher_logo_markup' ) ) {
	$launcher_logo_markup = (string) a11y_widget_get_launcher_logo_markup();
	$panel_logo_markup    = (string) a11y_widget_get_launcher_logo_markup();

	if ( '' === trim( $launcher_logo_markup ) ) {
		$launcher_logo_markup = $default_logo;
	}

	if ( '' === trim( $panel_logo_markup ) ) {
		$panel_logo_markup = $default_logo;
	}
} else {
	$launcher_logo_markup = $default_logo;
	$panel_logo_markup    = $default_logo;
}

$launcher_has_logo = (bool) preg_match( '/<(svg|img)\b/i', $launcher_logo_markup );
$launcher_classes  = 'a11y-launcher' . ( $launcher_has_logo ? ' has-logo' : '' );
$logo_scale_value  = 1.0;
$launcher_size_px  = 56;
$panel_logo_px     = 28;

if ( function_exists( 'a11y_widget_get_launcher_logo_scale' ) ) {
	$logo_scale_value = (float) a11y_widget_get_launcher_logo_scale();

	if ( $logo_scale_value <= 0 ) {
		$logo_scale_value = 1.0;
	}
}

$launcher_size_px = max( 1, (int) round( $launcher_size_px * $logo_scale_value ) );
$panel_logo_px    = max( 1, (int) round( $panel_logo_px * $logo_scale_value ) );

$logo_scale_css_value = rtrim( rtrim( number_format( $logo_scale_value, 2, '.', '' ), '0' ), '.' );

$logo_scale_style = sprintf(
	'--a11y-widget-logo-scale: %1$s; --a11y-launcher-size: %2$dpx; --a11y-panel-logo-size: %3$dpx;',
	$logo_scale_css_value,
	$launcher_size_px,
	$panel_logo_px
);

$background_mode = 'modal';

if ( function_exists( 'a11y_widget_get_background_mode' ) ) {
	$background_mode = a11y_widget_get_background_mode();
}

if ( ! in_array( $background_mode, array( 'modal', 'interactive' ), true ) ) {
	$background_mode = 'modal';
}

$visual_theme = 'mobls';

if ( function_exists( 'a11y_widget_get_active_visual_options' ) ) {
	$active_visual_options = a11y_widget_get_active_visual_options();

	if ( isset( $active_visual_options['theme'] ) ) {
		$visual_theme = sanitize_key( (string) $active_visual_options['theme'] );
	}
}

if ( '' === $visual_theme ) {
	$visual_theme = 'mobls';
}

$root_class_names = array( 'a11y-root', 'a11y-root--mode-' . $background_mode, 'a11y-root--theme-' . $visual_theme );

if ( function_exists( 'sanitize_html_class' ) ) {
	$root_class_names = array_map( 'sanitize_html_class', $root_class_names );
}

$root_classes         = implode( ' ', array_filter( array_unique( $root_class_names ) ) );
$resolved_scope_rules = function_exists( 'a11y_widget_get_resolved_scope_rules' ) ? a11y_widget_get_resolved_scope_rules() : array(
	'scopes'     => array(),
	'exemptions' => array(),
);
$effective_scope_rule = function_exists( 'a11y_widget_get_effective_scope_rule' ) ? a11y_widget_get_effective_scope_rule( $resolved_scope_rules ) : null;
$content_selector     = is_array( $effective_scope_rule ) && ! empty( $effective_scope_rule['selector'] )
	? (string) $effective_scope_rule['selector']
	: ( function_exists( 'a11y_widget_get_content_scope' ) ? a11y_widget_get_content_scope() : 'body' );
$strict_content_scope = is_array( $effective_scope_rule );
$runtime_exemptions   = array();
foreach ( isset( $resolved_scope_rules['exemptions'] ) && is_array( $resolved_scope_rules['exemptions'] ) ? $resolved_scope_rules['exemptions'] : array() as $runtime_exemption ) {
	if ( is_array( $runtime_exemption ) && ! empty( $runtime_exemption['selector'] ) ) {
		$runtime_exemptions[] = (string) $runtime_exemption['selector'];
	}
}
$public_locale       = isset( $a11y_widget_render_locale ) && is_string( $a11y_widget_render_locale ) && '' !== $a11y_widget_render_locale
	? $a11y_widget_render_locale
	: ( function_exists( 'a11y_widget_get_public_locale' ) ? a11y_widget_get_public_locale() : 'en_US' );
$public_language     = 0 === strpos( $public_locale, 'fr_' ) ? 'fr' : 'en';
$public_direction    = 'ltr';
$storage_keys        = function_exists( 'a11y_widget_get_public_storage_keys' ) ? a11y_widget_get_public_storage_keys() : array();
$runtime_style_paths = array(
	'structure-glossary' => array( 'assets/css/modules-navigation.css' ),
	'audio'              => array( 'assets/css/modules-assistive.css' ),
	'braille'            => array( 'assets/css/modules-assistive.css' ),
	'reading'            => array( 'assets/css/modules-reading.css' ),
	'vision'             => array( 'assets/css/modules-vision-motion.css' ),
	'movement-engine'    => array( 'assets/css/modules-vision-motion.css' ),
);
$runtime_style_urls  = array();

foreach ( $runtime_style_paths as $runtime_group => $runtime_group_paths ) {
	$runtime_style_urls[ $runtime_group ] = array();
	foreach ( $runtime_group_paths as $runtime_style_path ) {
		$runtime_style_version                  = function_exists( 'a11y_widget_get_asset_version' ) ? a11y_widget_get_asset_version( $runtime_style_path ) : A11Y_WIDGET_VERSION;
		$runtime_style_urls[ $runtime_group ][] = add_query_arg( 'ver', (string) $runtime_style_version, A11Y_WIDGET_URL . $runtime_style_path );
	}
}

$runtime_module_paths = array(
	'audio'              => 'assets/modules/audio.js',
	'braille'            => 'assets/modules/braille.js',
	'movement-engine'    => 'assets/modules/movement-engine.js',
	'reading'            => 'assets/modules/reading.js',
	'structure-glossary' => 'assets/modules/structure-glossary.js',
	'vision'             => 'assets/modules/vision.js',
);
$runtime_module_urls  = array();

foreach ( $runtime_module_paths as $runtime_group => $runtime_module_path ) {
	$runtime_module_version                = function_exists( 'a11y_widget_get_asset_version' ) ? a11y_widget_get_asset_version( $runtime_module_path ) : A11Y_WIDGET_VERSION;
	$runtime_module_urls[ $runtime_group ] = add_query_arg( 'ver', (string) $runtime_module_version, A11Y_WIDGET_URL . $runtime_module_path );
}

$runtime_config = array(
	'contentSelector'       => $content_selector,
	'contentSelectorStrict' => $strict_content_scope,
	'exemptionSelectors'    => array_values( array_unique( $runtime_exemptions ) ),
	'storageKeys'           => $storage_keys,
	'resetStorageKeys'      => function_exists( 'a11y_widget_get_resettable_storage_keys' ) ? a11y_widget_get_resettable_storage_keys() : array(),
	'modules'               => $runtime_module_urls,
	'styles'                => $runtime_style_urls,
	'strings'               => function_exists( 'a11y_widget_get_runtime_strings' ) ? a11y_widget_get_runtime_strings() : array(),
);
?>
<div
	id="a11y-widget-root"
	class="<?php echo esc_attr( $root_classes ); ?>"
	data-a11y-exempt
	data-a11y-filter-exempt
	data-background-mode="<?php echo esc_attr( $background_mode ); ?>"
	data-visual-theme="<?php echo esc_attr( $visual_theme ); ?>"
	lang="<?php echo esc_attr( $public_language ); ?>"
	dir="<?php echo esc_attr( $public_direction ); ?>"
	aria-busy="false"
	style="<?php echo esc_attr( $logo_scale_style ); ?>"
>
	<script type="application/json" data-role="a11y-runtime-config"><?php echo wp_json_encode( $runtime_config, JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?></script>
	<p class="a11y-sr-only" role="status" aria-live="polite" aria-atomic="true" data-role="runtime-status"></p>
	<button type="button" class="<?php echo esc_attr( $launcher_classes ); ?>" id="a11y-launcher" aria-haspopup="dialog" aria-expanded="false" aria-controls="a11y-panel" aria-label="<?php echo esc_attr__( 'Open the accessibility module', 'a11y-widget' ); ?>" aria-busy="false" data-a11y-preserve-colors data-a11y-filter-exempt>
	<?php echo $launcher_logo_markup; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
	</button>

	<section
	class="a11y-panel is-right"
	id="a11y-panel"
	role="dialog"
	aria-modal="<?php echo esc_attr( 'modal' === $background_mode ? 'true' : 'false' ); ?>"
	aria-labelledby="a11y-title"
	tabindex="-1"
	aria-hidden="true"
	aria-busy="false"
	hidden
	data-a11y-preserve-colors
	>
	<?php
	$panel_label_left   = __( 'Move panel left', 'a11y-widget' );
	$panel_label_right  = __( 'Move panel right', 'a11y-widget' );
	$panel_text_left    = __( 'Left', 'a11y-widget' );
	$panel_text_right   = __( 'Right', 'a11y-widget' );
	$panel_status_left  = __( 'The panel is placed on the left.', 'a11y-widget' );
	$panel_status_right = __( 'The panel is placed on the right.', 'a11y-widget' );
	?>
	<header class="a11y-header">
		<div class="a11y-header__title-row">
		<h2 id="a11y-title" class="a11y-title"><?php echo esc_html__( 'Accessibility and reading', 'a11y-widget' ); ?></h2>
		<button
			type="button"
			class="a11y-close"
			id="a11y-close"
			aria-label="<?php echo esc_attr__( 'Close panel', 'a11y-widget' ); ?>"
		>✕</button>
		</div>
		<div class="a11y-header__controls">
		<div class="a11y-view-switch" role="group" aria-label="<?php echo esc_attr__( 'View displayed in the panel', 'a11y-widget' ); ?>">
			<button
			type="button"
			class="a11y-view-toggle is-active"
			id="a11y-options-toggle"
			aria-pressed="true"
			aria-controls="a11y-options-view"
			aria-label="<?php echo esc_attr__( 'Show options', 'a11y-widget' ); ?>"
			>
			<span class="a11y-view-toggle__icon" aria-hidden="true">
				<svg viewBox="0 0 24 24" focusable="false" aria-hidden="true">
				<path d="M21 4h-7"></path>
				<path d="M10 4H3"></path>
				<circle cx="12" cy="4" r="2"></circle>
				<path d="M21 12h-9"></path>
				<path d="M8 12H3"></path>
				<circle cx="10" cy="12" r="2"></circle>
				<path d="M21 20h-5"></path>
				<path d="M12 20H3"></path>
				<circle cx="14" cy="20" r="2"></circle>
				</svg>
			</span>
			<span class="a11y-view-toggle__text a11y-sr-only"><?php echo esc_html__( 'Options', 'a11y-widget' ); ?></span>
			</button>
			<button
			type="button"
			class="a11y-view-toggle a11y-tutorial-toggle"
			id="a11y-tutorial-toggle"
			aria-haspopup="dialog"
			aria-expanded="false"
			aria-controls="a11y-tutorial"
			aria-label="<?php echo esc_attr__( 'Show widget keyboard shortcuts', 'a11y-widget' ); ?>"
			data-open-label="<?php echo esc_attr__( 'Show widget keyboard shortcuts', 'a11y-widget' ); ?>"
			data-close-label="<?php echo esc_attr__( 'Close widget keyboard shortcuts', 'a11y-widget' ); ?>"
			>
			<span class="a11y-view-toggle__icon" aria-hidden="true">
				<svg viewBox="0 0 24 24" focusable="false" aria-hidden="true">
				<rect x="3" y="5" width="18" height="14" rx="2"></rect>
				<path d="M7 9h.01"></path>
				<path d="M11 9h.01"></path>
				<path d="M15 9h.01"></path>
				<path d="M19 9h.01"></path>
				<path d="M7 13h.01"></path>
				<path d="M11 13h.01"></path>
				<path d="M15 13h.01"></path>
				<path d="M19 13h.01"></path>
				<path d="M9 17h6"></path>
				</svg>
			</span>
			<span class="a11y-view-toggle__text a11y-sr-only"><?php echo esc_html__( 'Keyboard shortcuts', 'a11y-widget' ); ?></span>
			</button>
		</div>
		<div class="a11y-header__utility-group" role="group" aria-label="<?php echo esc_attr__( 'Help, structure and panel placement', 'a11y-widget' ); ?>">
			<button
			type="button"
			class="a11y-view-toggle a11y-info-trigger"
			id="a11y-info-trigger"
			aria-haspopup="dialog"
			aria-expanded="false"
			aria-controls="a11y-info-dialog"
			aria-label="<?php echo esc_attr__( 'Open help and tutorials', 'a11y-widget' ); ?>"
			data-open-label="<?php echo esc_attr__( 'Open help and tutorials', 'a11y-widget' ); ?>"
			data-close-label="<?php echo esc_attr__( 'Close help and tutorials', 'a11y-widget' ); ?>"
			>
			<span class="a11y-view-toggle__icon" aria-hidden="true">
				<svg viewBox="0 0 24 24" focusable="false" aria-hidden="true">
				<circle cx="12" cy="12" r="9"></circle>
				<path d="M9.75 9a2.35 2.35 0 0 1 4.5 1c0 1.5-1.35 2.05-2.05 2.55-.5.35-.7.7-.7 1.45"></path>
				<path d="M12 17h.01"></path>
				</svg>
			</span>
			<span class="a11y-view-toggle__text a11y-sr-only"><?php echo esc_html__( 'Help', 'a11y-widget' ); ?></span>
			</button>
			<button
			type="button"
			class="a11y-view-toggle a11y-structure-toggle"
			id="a11y-structure-toggle"
			aria-pressed="false"
			aria-expanded="false"
			aria-controls="a11y-structure-view"
			aria-label="<?php echo esc_attr__( 'Show page structure', 'a11y-widget' ); ?>"
			>
			<span class="a11y-view-toggle__icon" aria-hidden="true">
				<svg viewBox="0 0 24 24" focusable="false" aria-hidden="true">
				<path d="M4 5h16"></path>
				<path d="M4 12h10"></path>
				<path d="M4 19h7"></path>
				<path d="M18 12v7"></path>
				<path d="m15.5 16.5 2.5 2.5 2.5-2.5"></path>
				</svg>
			</span>
			<span class="a11y-view-toggle__text a11y-sr-only"><?php echo esc_html__( 'Page structure', 'a11y-widget' ); ?></span>
			</button>
			<button
			type="button"
			class="a11y-side-toggle"
			id="a11y-side-toggle"
			aria-label="<?php echo esc_attr( $panel_label_left ); ?>"
			aria-describedby="a11y-panel-position-status"
			data-label-left="<?php echo esc_attr( $panel_label_left ); ?>"
			data-label-right="<?php echo esc_attr( $panel_label_right ); ?>"
			data-text-left="<?php echo esc_attr( $panel_text_left ); ?>"
			data-text-right="<?php echo esc_attr( $panel_text_right ); ?>"
			data-status-left="<?php echo esc_attr( $panel_status_left ); ?>"
			data-status-right="<?php echo esc_attr( $panel_status_right ); ?>"
			data-panel-target="left"
			>
			<span class="a11y-side-toggle__icon" data-role="side-toggle-icon" aria-hidden="true">
				<svg class="a11y-side-toggle__icon-left" viewBox="0 0 24 24" focusable="false" aria-hidden="true">
				<rect x="3" y="4" width="18" height="16" rx="2"></rect>
				<path d="M9 4v16"></path>
				<path d="M6 12h3"></path>
				<path d="m7.5 10.5-1.5 1.5 1.5 1.5"></path>
				</svg>
				<svg class="a11y-side-toggle__icon-right" viewBox="0 0 24 24" focusable="false" aria-hidden="true">
				<rect x="3" y="4" width="18" height="16" rx="2"></rect>
				<path d="M15 4v16"></path>
				<path d="M15 12h3"></path>
				<path d="m16.5 10.5 1.5 1.5-1.5 1.5"></path>
				</svg>
			</span>
			<span class="a11y-side-toggle__text a11y-sr-only" data-role="side-toggle-text"><?php echo esc_html__( 'Left', 'a11y-widget' ); ?></span>
			</button>
		</div>
		</div>
		<p class="a11y-sr-only" id="a11y-panel-position-status" data-role="panel-position-status" aria-live="polite"><?php echo esc_html__( 'The panel is placed on the right.', 'a11y-widget' ); ?></p>
	</header>

	<?php
	$a11y_panel_mode_explanation = 'modal' === $background_mode
		? __( 'Current mode: modal. When the panel is open, the background is isolated and the focus remains in the module.', 'a11y-widget' )
		: __( 'Current mode: interactive. When the panel is open, the background remains usable.', 'a11y-widget' );

	$a11y_info_sections = array(
		array(
			'slug'    => 'prise-en-main',
			'label'   => __( 'Getting started', 'a11y-widget' ),
			'heading' => __( 'Understand the module in a few steps', 'a11y-widget' ),
			'intro'   => __( 'This module is used to adapt the display, reading and certain interactions of the page according to the user\'s needs.', 'a11y-widget' ),
			'panels'  => array(
				array(
					'slug'       => 'parcours',
					'title'      => __( 'Recommended steps', 'a11y-widget' ),
					'paragraphs' => array(
						__( 'Start by searching for a function or opening a category. Activate a setting, see its effect on the page, and then adjust it if necessary.', 'a11y-widget' ),
					),
					'steps'      => array(
						__( 'Open the module with the floating button.', 'a11y-widget' ),
						__( 'Use the search to find a specific need: contrast, reading, cursor, movement, reading layout, etc.', 'a11y-widget' ),
						__( 'Activate one setting at a time to check its actual effect.', 'a11y-widget' ),
						__( 'Close the module: the settings remain active on the page.', 'a11y-widget' ),
						__( 'Use “Erase all my preferences” to delete the preferences saved by the widget.', 'a11y-widget' ),
					),
				),
				array(
					'slug'       => 'navigation',
					'title'      => __( 'Panel navigation', 'a11y-widget' ),
					'paragraphs' => array(
						$a11y_panel_mode_explanation,
					),
					'items'      => array(
						__( 'The placement button allows you to display the panel on the left or right.', 'a11y-widget' ),
						__( 'The search box filters the available functions.', 'a11y-widget' ),
						__( 'The category tabs allow you to browse the main families of settings.', 'a11y-widget' ),
						__( 'The “Shortcuts” button opens an overlay window with the available keyboard combinations.', 'a11y-widget' ),
					),
				),
				array(
					'slug'       => 'etat-preferences',
					'title'      => __( 'Status of settings', 'a11y-widget' ),
					'paragraphs' => array(
						__( 'The switches indicate active functions. Some modules also offer their own reset buttons to return to the section\'s standard setting.', 'a11y-widget' ),
					),
					'items'      => array(
						__( 'Visual settings change the browser\'s display, not the source content of the site.', 'a11y-widget' ),
						__( 'Reading and focus adjustments can help with comfort, but do not correct incorrect HTML structure.', 'a11y-widget' ),
						__( 'The effects may vary depending on the WordPress theme, browser and page content.', 'a11y-widget' ),
					),
				),
			),
		),
		array(
			'slug'    => 'choisir-selon-besoin',
			'label'   => __( 'Choose according to need', 'a11y-widget' ),
			'heading' => __( 'Guide people to the right settings', 'a11y-widget' ),
			'intro'   => __( 'Categories are not diagnostics. They are used to find a useful setting more quickly in a reading or interaction situation.', 'a11y-widget' ),
			'panels'  => array(
				array(
					'slug'  => 'besoins-frequents',
					'title' => __( 'Frequent needs', 'a11y-widget' ),
					'cards' => array(
						array(
							'title' => __( 'I don\'t know what to choose', 'a11y-widget' ),
							'text'  => __( 'Start with a profile, then adjust the options one by one according to the actual result.', 'a11y-widget' ),
						),
						array(
							'title' => __( 'I am looking for the accessibility status of the site', 'a11y-widget' ),
							'text'  => __( 'Open Accessibility Statement to view the official link, date and audit status provided.', 'a11y-widget' ),
						),
						array(
							'title' => __( 'The text is difficult to follow', 'a11y-widget' ),
							'text'  => __( 'Try the reading guide, spacing, syllable splitting or reading layout settings.', 'a11y-widget' ),
						),
						array(
							'title' => __( 'Page structure is not obvious', 'a11y-widget' ),
							'text'  => __( 'Use Page structure to list headings, landmarks and quick links to content.', 'a11y-widget' ),
						),
						array(
							'title' => __( 'A word or acronym is hard to understand', 'a11y-widget' ),
							'text'  => __( 'Open Help, then Glossary, to view the built-in definitions and abbreviations found on the page.', 'a11y-widget' ),
						),
						array(
							'title' => __( 'The page is visually tiring', 'a11y-widget' ),
							'text'  => __( 'Try brightness, reduced contrast, a warm tint or visual comfort settings.', 'a11y-widget' ),
						),
						array(
							'title' => __( 'The colors are confusing', 'a11y-widget' ),
							'text'  => __( 'Try color blindness filters, grayscale or more readable contrast.', 'a11y-widget' ),
						),
						array(
							'title' => __( 'There is too much movement', 'a11y-widget' ),
							'text'  => __( 'Reduce page motion, GIFs, autoplay videos and common parallax effects. Experimental brightness monitoring may miss flashes.', 'a11y-widget' ),
						),
						array(
							'title' => __( 'The buttons or cursor are hard to see', 'a11y-widget' ),
							'text'  => __( 'Use the motor settings to enlarge buttons, make them stand out, or customize the cursor.', 'a11y-widget' ),
						),
						array(
							'title' => __( 'Listen to a passage', 'a11y-widget' ),
							'text'  => __( 'Use Audio/Video to launch comfort reading on a selection or the main content of the page.', 'a11y-widget' ),
						),
					),
				),
				array(
					'slug'       => 'tester-sans-surpromesse',
					'title'      => __( 'Test without overpromising', 'a11y-widget' ),
					'paragraphs' => array(
						__( 'Good practice is to try several settings and only keep those that really improve the situation. The widget does not decide for the user.', 'a11y-widget' ),
					),
					'items'      => array(
						__( 'Do not turn on every setting at once: some combinations may be uncomfortable.', 'a11y-widget' ),
						__( 'Prefer a simple, understandable and reversible setting.', 'a11y-widget' ),
						__( 'Check the result with the keyboard, zoom and long content.', 'a11y-widget' ),
					),
				),
			),
		),
		array(
			'slug'    => 'categories',
			'label'   => __( 'Module categories', 'a11y-widget' ),
			'heading' => __( 'What each category contains', 'a11y-widget' ),
			'intro'   => __( 'This summary helps to quickly understand the role of the sections displayed in the module.', 'a11y-widget' ),
			'panels'  => array(
				array(
					'slug'  => 'sections',
					'title' => __( 'Quick reference', 'a11y-widget' ),
					'cards' => array(
						array(
							'title' => __( 'Profiles', 'a11y-widget' ),
							'text'  => __( 'Quick start points, user feedback if collection is enabled, and access to the configured accessibility statement.', 'a11y-widget' ),
						),
						array(
							'title' => __( 'Vision', 'a11y-widget' ),
							'text'  => __( 'Filters for color perception, brightness, contrast and visual comfort.', 'a11y-widget' ),
						),
						array(
							'title' => __( 'Reading', 'a11y-widget' ),
							'text'  => __( 'Reading guide, page structure, reading layout, text only, hidden images and visual Braille demonstrations.', 'a11y-widget' ),
						),
						array(
							'title' => __( 'Cognitive', 'a11y-widget' ),
							'text'  => __( 'Fewer distractions and settings that help concentration. The glossary is in Help.', 'a11y-widget' ),
						),
						array(
							'title' => __( 'Motor', 'a11y-widget' ),
							'text'  => __( 'More visible buttons, areas that are easier to spot and a stronger cursor.', 'a11y-widget' ),
						),
						array(
							'title' => __( 'Movement', 'a11y-widget' ),
							'text'  => __( 'Reduces some movement and potential visual triggers, without any guarantee of removing the risk.', 'a11y-widget' ),
						),
						array(
							'title' => __( 'Audio/video', 'a11y-widget' ),
							'text'  => __( 'Comfort reading with browser voices. It\'s not a screen reader.', 'a11y-widget' ),
						),
					),
				),
			),
		),
		array(
			'slug'    => 'glossaire',
			'label'   => __( 'Glossary', 'a11y-widget' ),
			'heading' => __( 'Understand module and page terms', 'a11y-widget' ),
			'intro'   => __( 'The glossary brings together the built-in definitions and terms detected on the page. It remains an aid to understanding, not an audit tool.', 'a11y-widget' ),
			'panels'  => array(
				array(
					'slug'       => 'dictionnaire-glossaire',
					'title'      => __( 'Dictionary/glossary', 'a11y-widget' ),
					'paragraphs' => array(
						__( 'Search for an acronym, an interface term or use the page selection to get a quick reference.', 'a11y-widget' ),
					),
					'dynamic'    => 'glossary',
				),
			),
		),
		array(
			'slug'    => 'clavier',
			'label'   => __( 'Keyboard and shortcuts', 'a11y-widget' ),
			'heading' => __( 'Use the module without a mouse', 'a11y-widget' ),
			'intro'   => __( 'The module can be used with a keyboard. Feature shortcuts only work while the panel is open, to reduce conflicts.', 'a11y-widget' ),
			'panels'  => array(
				array(
					'slug'  => 'navigation-clavier',
					'title' => __( 'Basic commands', 'a11y-widget' ),
					'items' => array(
						__( 'Tab: advance through buttons, fields and switches.', 'a11y-widget' ),
						__( 'Shift + Tab: go back to the previous element.', 'a11y-widget' ),
						__( 'Enter or Space: Activate a button or switch.', 'a11y-widget' ),
						__( 'Escape: close the panel, help or shortcuts depending on the context.', 'a11y-widget' ),
						__( 'Left/Right Arrows: Navigate between category tabs when focus is in the tab list.', 'a11y-widget' ),
					),
				),
				array(
					'slug'       => 'raccourcis',
					'title'      => __( 'Feature shortcuts', 'a11y-widget' ),
					'paragraphs' => array(
						__( 'The “Shortcuts” button opens an overlay window with the combinations for the available features. These shortcuts only work while the panel is open.', 'a11y-widget' ),
					),
					'items'      => array(
						__( 'Windows / Linux: Alt + key.', 'a11y-widget' ),
						__( 'macOS: Ctrl + Option + key.', 'a11y-widget' ),
						__( 'If a shortcut conflicts with a browser or assistive technology, use the visible switch rather than the shortcut.', 'a11y-widget' ),
					),
				),
			),
		),
		array(
			'slug'    => 'donnees-limites',
			'label'   => __( 'Data and limits', 'a11y-widget' ),
			'heading' => __( 'What the module records and what it does not replace', 'a11y-widget' ),
			'intro'   => __( 'This section clarifies local preferences, reset, and important limitations of the widget.', 'a11y-widget' ),
			'panels'  => array(
				array(
					'slug'       => 'preferences',
					'title'      => __( 'Local preferences', 'a11y-widget' ),
					'paragraphs' => array(
						__( 'Preferences are saved locally in the browser via localStorage. They are not sent to the server by this module; only the user feedback form can send a message if the administration has activated it and if the user confirms sending.', 'a11y-widget' ),
					),
					'items'      => array(
						__( 'Storage depends on the browser and user profile.', 'a11y-widget' ),
						__( 'The “Erase all my preferences” button deletes the preferences saved by the widget.', 'a11y-widget' ),
						__( 'Another browser, another device or private browsing may not have the same settings.', 'a11y-widget' ),
					),
				),
				array(
					'slug'       => 'limites',
					'title'      => __( 'Limits to know about', 'a11y-widget' ),
					'paragraphs' => array(
						__( 'The module is a customization and comfort tool. It does not automatically make a site RGAA/WCAG compliant.', 'a11y-widget' ),
					),
					'items'      => array(
						__( 'It does not replace an accessibility audit or a correction of the theme or content.', 'a11y-widget' ),
						__( 'The statement displayed in the widget must link to an official page and a real audit provided by the administrators.', 'a11y-widget' ),
						__( 'Audio playback does not replace a screen reader: it does not render all roles, states, tables, landmarks and errors.', 'a11y-widget' ),
						__( 'Visual braille does not drive a hardware braille display.', 'a11y-widget' ),
						__( 'Motion and light-sensitivity settings do not guarantee the detection or elimination of visual risks.', 'a11y-widget' ),
					),
				),
			),
		),
		array(
			'slug'    => 'administration-demo',
			'label'   => __( 'Demo and administration', 'a11y-widget' ),
			'heading' => __( 'Test, configure and present the module', 'a11y-widget' ),
			'intro'   => __( 'This help also serves as demonstration support to explain what the widget can do and what it should not promise.', 'a11y-widget' ),
			'panels'  => array(
				array(
					'slug'  => 'recette-demo',
					'title' => __( 'WordPress testing', 'a11y-widget' ),
					'items' => array(
						__( 'Test long pages, forms, tables, images, animated content and shortcode.', 'a11y-widget' ),
						__( 'Test using keyboard navigation alone, with 200% zoom, on mobile and with at least one screen reader.', 'a11y-widget' ),
						__( 'Check that “Erase all my preferences” returns the modules to their standard state.', 'a11y-widget' ),
					),
				),
				array(
					'slug'  => 'configuration-admin',
					'title' => __( 'Administrator settings', 'a11y-widget' ),
					'items' => array(
						__( 'Hide features that are not relevant to the demo site.', 'a11y-widget' ),
						__( 'Reorder the sections to highlight priority educational uses.', 'a11y-widget' ),
						__( 'Customize the widget colors while maintaining sufficient contrast.', 'a11y-widget' ),
						__( 'Choose modal or interactive mode depending on the test scenario.', 'a11y-widget' ),
						__( 'Complete the accessibility statement only with a public URL, date and status from a verifiable audit.', 'a11y-widget' ),
					),
				),
			),
		),
	);
	?>
	<div
		id="a11y-info-backdrop"
		class="a11y-info-dialog-backdrop"
		aria-hidden="true"
		data-role="info-dialog-backdrop"
		hidden
	></div>

	<aside
		id="a11y-info-dialog"
		class="a11y-info-dialog"
		role="dialog"
		aria-modal="true"
		aria-labelledby="a11y-info-title"
		aria-describedby="a11y-info-summary"
		aria-hidden="true"
		tabindex="-1"
		hidden
	>
		<div class="a11y-info-dialog__inner">
		<div class="a11y-info-dialog__header" id="a11y-info-handle">
			<div class="a11y-info-dialog__title-group">
			<h3 class="a11y-info-dialog__title" id="a11y-info-title"><?php echo esc_html__( 'Help and tutorials', 'a11y-widget' ); ?></h3>
			<p class="a11y-info-dialog__subtitle"><?php echo esc_html__( 'Understand, choose and check the module settings.', 'a11y-widget' ); ?></p>
			</div>
			<button
			type="button"
			class="a11y-info-dialog__close"
			id="a11y-info-close"
			aria-label="<?php echo esc_attr__( 'Close help and tutorials', 'a11y-widget' ); ?>"
			>
			<span aria-hidden="true">✕</span>
			</button>
		</div>
		<div class="a11y-info-dialog__content" id="a11y-info-content">
			<div class="a11y-info-dialog__intro">
			<?php
			$info_search_label       = __( 'Search in help', 'a11y-widget' );
			$info_search_placeholder = __( 'Search for a tutorial…', 'a11y-widget' );
			$info_search_empty       = __( 'No tutorial matches this search.', 'a11y-widget' );
			// translators: %d is the number of help sections matching the search.
			$info_search_result_singular = __( '%d topic found in help.', 'a11y-widget' );
			// translators: %d is the number of help sections matching the search.
			$info_search_result_plural = __( '%d topics found in help.', 'a11y-widget' );
			?>
			<p class="a11y-info-summary" id="a11y-info-summary">
				<?php echo esc_html__( 'Use these tutorials to understand the module, choose a setting, use the keyboard, and know the widget\'s limitations.', 'a11y-widget' ); ?>
			</p>
			<form
				class="a11y-info-search"
				role="search"
				data-role="info-search-form"
				data-result-singular="<?php echo esc_attr( $info_search_result_singular ); ?>"
				data-result-plural="<?php echo esc_attr( $info_search_result_plural ); ?>"
				data-empty-text="<?php echo esc_attr( $info_search_empty ); ?>"
			>
				<label class="a11y-info-search__label" for="a11y-info-search"><?php echo esc_html( $info_search_label ); ?></label>
				<input
				type="search"
				id="a11y-info-search"
				class="a11y-info-search__input"
				placeholder="<?php echo esc_attr( $info_search_placeholder ); ?>"
				autocomplete="off"
				aria-describedby="a11y-info-search-status"
				data-role="info-search-input"
				/>
				<p
				class="a11y-info-search__status"
				id="a11y-info-search-status"
				role="status"
				aria-live="polite"
				data-role="info-search-status"
				></p>
			</form>
			<ul class="a11y-info-overview" aria-label="<?php echo esc_attr__( 'Tutorial quick reference', 'a11y-widget' ); ?>">
				<li class="a11y-info-overview__item">
				<strong><?php echo esc_html__( 'Understand', 'a11y-widget' ); ?></strong>
				<span><?php echo esc_html__( 'Identify the role of the module and the available settings.', 'a11y-widget' ); ?></span>
				</li>
				<li class="a11y-info-overview__item">
				<strong><?php echo esc_html__( 'Choose', 'a11y-widget' ); ?></strong>
				<span><?php echo esc_html__( 'Start from a concrete need without transforming the categories into a diagnosis.', 'a11y-widget' ); ?></span>
				</li>
				<li class="a11y-info-overview__item">
				<strong><?php echo esc_html__( 'Check', 'a11y-widget' ); ?></strong>
				<span><?php echo esc_html__( 'Test using the keyboard, zoom, on mobile and with real content.', 'a11y-widget' ); ?></span>
				</li>
			</ul>
			</div>
			<nav
			class="a11y-info-menu"
			data-role="info-menu"
			aria-label="<?php echo esc_attr__( 'Module tutorials', 'a11y-widget' ); ?>"
			>
			<p class="a11y-info-search__empty" data-role="info-search-empty" hidden><?php echo esc_html( $info_search_empty ); ?></p>
			<ul class="a11y-info-menu__list">
				<?php foreach ( $a11y_info_sections as $section_index => $section ) : ?>
					<?php
					$section_slug    = sanitize_title( isset( $section['slug'] ) ? (string) $section['slug'] : '' );
					$section_label   = isset( $section['label'] ) ? (string) $section['label'] : '';
					$section_heading = isset( $section['heading'] ) ? (string) $section['heading'] : $section_label;
					$section_intro   = isset( $section['intro'] ) ? (string) $section['intro'] : '';
					$section_panels  = isset( $section['panels'] ) && is_array( $section['panels'] ) ? $section['panels'] : array();

					if ( '' === $section_slug || '' === $section_label ) {
						continue;
					}

					$section_is_open   = 0 === $section_index;
					$section_toggle_id = 'a11y-info-menu-toggle-' . $section_slug;
					$section_panel_id  = 'a11y-info-menu-panel-' . $section_slug;
					?>
				<li class="a11y-info-menu__item a11y-info-disclosure<?php echo $section_is_open ? ' is-open' : ''; ?>">
					<button
					type="button"
					class="a11y-info-menu__toggle a11y-info-disclosure__toggle"
					id="<?php echo esc_attr( $section_toggle_id ); ?>"
					aria-expanded="<?php echo $section_is_open ? 'true' : 'false'; ?>"
					aria-controls="<?php echo esc_attr( $section_panel_id ); ?>"
					data-role="info-menu-toggle"
					>
					<span class="a11y-info-menu__label"><?php echo esc_html( $section_label ); ?></span>
					</button>
					<div
					class="a11y-info-menu__panel a11y-info-disclosure__panel"
					id="<?php echo esc_attr( $section_panel_id ); ?>"
					role="region"
					aria-labelledby="<?php echo esc_attr( $section_toggle_id ); ?>"
					aria-hidden="<?php echo $section_is_open ? 'false' : 'true'; ?>"
					<?php echo $section_is_open ? '' : 'hidden'; ?>
					data-role="info-menu-panel"
					>
					<div class="a11y-info-panel__body">
						<?php if ( '' !== trim( $section_intro ) ) : ?>
						<p class="a11y-info-panel__intro"><?php echo esc_html( $section_intro ); ?></p>
						<?php endif; ?>
						<h4 class="a11y-info-heading"><?php echo esc_html( $section_heading ); ?></h4>
						<div class="a11y-info-submenus">
						<?php foreach ( $section_panels as $panel_index => $panel_item ) : ?>
							<?php
							$panel_slug    = sanitize_title( isset( $panel_item['slug'] ) ? (string) $panel_item['slug'] : '' );
							$panel_title   = isset( $panel_item['title'] ) ? (string) $panel_item['title'] : '';
							$paragraphs    = isset( $panel_item['paragraphs'] ) && is_array( $panel_item['paragraphs'] ) ? $panel_item['paragraphs'] : array();
							$steps         = isset( $panel_item['steps'] ) && is_array( $panel_item['steps'] ) ? $panel_item['steps'] : array();
							$items         = isset( $panel_item['items'] ) && is_array( $panel_item['items'] ) ? $panel_item['items'] : array();
							$cards         = isset( $panel_item['cards'] ) && is_array( $panel_item['cards'] ) ? $panel_item['cards'] : array();
							$dynamic_panel = isset( $panel_item['dynamic'] ) ? sanitize_key( (string) $panel_item['dynamic'] ) : '';

							if ( '' === $panel_slug || '' === $panel_title ) {
								continue;
							}

							$panel_is_open   = $section_is_open && 0 === $panel_index;
							$panel_toggle_id = 'a11y-info-submenu-toggle-' . $section_slug . '-' . $panel_slug;
							$panel_id        = 'a11y-info-submenu-panel-' . $section_slug . '-' . $panel_slug;
							?>
							<div class="a11y-info-submenu a11y-info-disclosure a11y-info-disclosure--nested<?php echo $panel_is_open ? ' is-open' : ''; ?>">
							<button
								type="button"
								class="a11y-info-submenu__toggle a11y-info-disclosure__toggle"
								id="<?php echo esc_attr( $panel_toggle_id ); ?>"
								aria-expanded="<?php echo $panel_is_open ? 'true' : 'false'; ?>"
								aria-controls="<?php echo esc_attr( $panel_id ); ?>"
								data-role="info-submenu-toggle"
							>
								<span><?php echo esc_html( $panel_title ); ?></span>
							</button>
							<div
								class="a11y-info-submenu__panel a11y-info-disclosure__panel"
								id="<?php echo esc_attr( $panel_id ); ?>"
								role="region"
								aria-labelledby="<?php echo esc_attr( $panel_toggle_id ); ?>"
								aria-hidden="<?php echo $panel_is_open ? 'false' : 'true'; ?>"
								<?php echo $panel_is_open ? '' : 'hidden'; ?>
								data-role="info-submenu-panel"
							>
								<?php foreach ( $paragraphs as $paragraph ) : ?>
								<p class="a11y-info-panel__text"><?php echo esc_html( (string) $paragraph ); ?></p>
								<?php endforeach; ?>
								<?php if ( 'glossary' === $dynamic_panel ) : ?>
								<div class="a11y-info-dynamic a11y-info-glossary" data-role="info-glossary-content"></div>
								<p class="a11y-info-dynamic__empty" data-role="info-glossary-empty" hidden><?php echo esc_html__( 'The glossary is not available at the moment.', 'a11y-widget' ); ?></p>
								<?php endif; ?>
								<?php if ( ! empty( $steps ) ) : ?>
								<ol class="a11y-info-steps">
									<?php foreach ( $steps as $step ) : ?>
									<li><?php echo esc_html( (string) $step ); ?></li>
									<?php endforeach; ?>
								</ol>
								<?php endif; ?>
								<?php if ( ! empty( $items ) ) : ?>
								<ul class="a11y-info-list">
									<?php foreach ( $items as $item ) : ?>
									<li class="a11y-info-list__item"><p class="a11y-info-list__label"><?php echo esc_html( (string) $item ); ?></p></li>
									<?php endforeach; ?>
								</ul>
								<?php endif; ?>
								<?php if ( ! empty( $cards ) ) : ?>
								<div class="a11y-info-card-grid">
									<?php foreach ( $cards as $card ) : ?>
										<?php
										$card_title = isset( $card['title'] ) ? (string) $card['title'] : '';
										$card_text  = isset( $card['text'] ) ? (string) $card['text'] : '';
										?>
									<article class="a11y-info-card">
										<h5 class="a11y-info-card__title"><?php echo esc_html( $card_title ); ?></h5>
										<p class="a11y-info-card__text"><?php echo esc_html( $card_text ); ?></p>
									</article>
									<?php endforeach; ?>
								</div>
								<?php endif; ?>
							</div>
							</div>
						<?php endforeach; ?>
						</div>
					</div>
					</div>
				</li>
				<?php endforeach; ?>
			</ul>
			</nav>
		</div>
		</div>
	</aside>

	<aside
		id="a11y-footer-utility-dialog"
		class="a11y-info-dialog a11y-utility-dialog"
		role="dialog"
		aria-modal="true"
		aria-labelledby="a11y-footer-utility-title"
		aria-describedby="a11y-footer-utility-summary"
		aria-hidden="true"
		tabindex="-1"
		hidden
	>
		<div class="a11y-info-dialog__inner">
			<div class="a11y-info-dialog__header a11y-utility-dialog__header">
				<div class="a11y-info-dialog__title-group">
					<h3 class="a11y-info-dialog__title" id="a11y-footer-utility-title"><?php echo esc_html__( 'Feedback and information', 'a11y-widget' ); ?></h3>
					<p class="a11y-info-dialog__subtitle" id="a11y-footer-utility-summary"><?php echo esc_html__( 'Send feedback to the site team when collection is enabled.', 'a11y-widget' ); ?></p>
				</div>
				<button
					type="button"
					class="a11y-info-dialog__close"
					id="a11y-footer-utility-close"
					aria-label="<?php echo esc_attr__( 'Close', 'a11y-widget' ); ?>"
				>
					<span aria-hidden="true">✕</span>
				</button>
			</div>
			<div class="a11y-info-dialog__content a11y-utility-dialog__content" data-role="footer-utility-dialog-content"></div>
		</div>
	</aside>

	<div class="a11y-content" id="a11y-content">
		<?php
		$tutorial_intro  = __( 'Shortcuts work when the panel is open. They turn features on or off without replacing standard keyboard navigation.', 'a11y-widget' );
		$tutorial_legend = __( 'Windows / Linux: Alt + key. macOS: Ctrl + Option + key. Shortcuts are ignored in input fields.', 'a11y-widget' );
		$tutorial_empty  = __( 'No shortcuts are available for the currently displayed settings.', 'a11y-widget' );
		$structure_empty = __( 'Page structure is not available at the moment.', 'a11y-widget' );
		?>
		<div
		id="a11y-shortcuts-backdrop"
		class="a11y-shortcuts-dialog-backdrop"
		aria-hidden="true"
		data-role="shortcuts-dialog-backdrop"
		hidden
		></div>

		<aside
		class="a11y-shortcuts-dialog"
		id="a11y-tutorial"
		role="dialog"
		aria-modal="false"
		aria-labelledby="a11y-tutorial-title"
		aria-describedby="a11y-tutorial-summary"
		hidden
		aria-hidden="true"
		tabindex="-1"
		data-role="tutorial"
		data-platform-win-label="<?php echo esc_attr__( 'Windows/Linux', 'a11y-widget' ); ?>"
		data-platform-mac-label="<?php echo esc_attr__( 'macOS', 'a11y-widget' ); ?>"
		<?php // translators: %s is the configured keyboard shortcut key. ?>
		data-shortcut-win-pattern="<?php echo esc_attr__( 'Alt + %s', 'a11y-widget' ); ?>"
		<?php // translators: %s is the configured keyboard shortcut key. ?>
		data-shortcut-mac-pattern="<?php echo esc_attr__( 'Ctrl + Option + %s', 'a11y-widget' ); ?>"
		>
		<div class="a11y-shortcuts-dialog__inner">
			<div class="a11y-shortcuts-dialog__header">
			<div class="a11y-shortcuts-dialog__title-group">
				<h3 class="a11y-shortcuts-dialog__title" id="a11y-tutorial-title"><?php echo esc_html__( 'Keyboard shortcuts', 'a11y-widget' ); ?></h3>
				<p class="a11y-shortcuts-dialog__subtitle"><?php echo esc_html__( 'Combinations active only when the panel is open.', 'a11y-widget' ); ?></p>
			</div>
			<button
				type="button"
				class="a11y-shortcuts-dialog__close"
				id="a11y-tutorial-close"
				aria-label="<?php echo esc_attr__( 'Close keyboard shortcuts', 'a11y-widget' ); ?>"
			>
				<span aria-hidden="true">✕</span>
			</button>
			</div>
			<div class="a11y-shortcuts-dialog__content">
			<div class="a11y-tutorial">
				<p class="a11y-tutorial__intro" id="a11y-tutorial-summary"><?php echo esc_html( $tutorial_intro ); ?></p>
				<p class="a11y-tutorial__legend" data-role="tutorial-legend"><?php echo esc_html( $tutorial_legend ); ?></p>
				<ul class="a11y-tutorial__list" data-role="tutorial-list"></ul>
				<p class="a11y-tutorial__empty" data-role="tutorial-empty" hidden><?php echo esc_html( $tutorial_empty ); ?></p>
			</div>
			</div>
		</div>
		</aside>

		<section
		class="a11y-structure-view"
		id="a11y-structure-view"
		role="region"
		aria-labelledby="a11y-structure-view-title"
		hidden
		aria-hidden="true"
		data-role="structure-view"
		>
		<div class="a11y-structure-view__header">
			<h3 class="a11y-structure-view__title" id="a11y-structure-view-title"><?php echo esc_html__( 'Page structure', 'a11y-widget' ); ?></h3>
			<button
			type="button"
			class="a11y-structure-view__close"
			id="a11y-structure-close"
			aria-label="<?php echo esc_attr__( 'Close page structure', 'a11y-widget' ); ?>"
			>
			<span aria-hidden="true">✕</span>
			</button>
		</div>
		<div class="a11y-structure-view__content" data-role="structure-view-content"></div>
		<p class="a11y-structure-view__empty" data-role="structure-view-empty" hidden><?php echo esc_html( $structure_empty ); ?></p>
		</section>

		<div
		class="a11y-options-view"
		id="a11y-options-view"
		data-role="options-view"
		aria-hidden="false"
		>
		<?php
		$search_label       = __( 'Search for a feature', 'a11y-widget' );
		$search_placeholder = __( 'Search for a feature…', 'a11y-widget' );
		$search_empty       = __( 'No results match your search at the moment.', 'a11y-widget' );
		?>
		<form class="a11y-search" role="search" data-role="search-form">
		<label class="a11y-search__label" for="a11y-search"><?php echo esc_html( $search_label ); ?></label>
		<input
			type="search"
			id="a11y-search"
			class="a11y-search__input"
			placeholder="<?php echo esc_attr( $search_placeholder ); ?>"
			autocomplete="off"
		/>
		</form>

		<section
		class="a11y-active-summary"
		data-role="active-summary"
		hidden
		aria-hidden="true"
		aria-live="polite"
		aria-label="<?php echo esc_attr__( 'Summary of active settings', 'a11y-widget' ); ?>"
		>
		<span class="a11y-active-summary__count" data-role="active-summary-count">0</span>
		<span class="a11y-active-summary__label" data-role="active-summary-label"><?php echo esc_html__( 'No active settings', 'a11y-widget' ); ?></span>
		<button
			type="button"
			class="a11y-active-summary__undo"
			id="a11y-active-undo"
			disabled
		>
			<?php echo esc_html__( 'Cancel', 'a11y-widget' ); ?>
		</button>
		<button
			type="button"
			class="a11y-active-summary__reset"
			id="a11y-active-reset"
			aria-label="<?php echo esc_attr__( 'Turn off active settings', 'a11y-widget' ); ?>"
			title="<?php echo esc_attr__( 'Turn off active settings without erasing favorites or history', 'a11y-widget' ); ?>"
			disabled
		>
			<?php echo esc_html__( 'Turn off active settings', 'a11y-widget' ); ?>
		</button>
		<details class="a11y-active-history" data-role="active-history" hidden>
			<summary class="a11y-active-history__summary"><?php echo esc_html__( 'History', 'a11y-widget' ); ?></summary>
			<ol class="a11y-active-history__list" data-role="active-history-list"></ol>
			<p class="a11y-active-history__empty" data-role="active-history-empty" hidden>
			<?php echo esc_html__( 'No recent changes.', 'a11y-widget' ); ?>
			</p>
		</details>
		</section>

		<section
		class="a11y-favorites"
		data-role="favorites-panel"
		aria-labelledby="a11y-favorites-title"
		hidden
		>
		<div class="a11y-favorites__header">
			<h3 class="a11y-favorites__title" id="a11y-favorites-title"><?php echo esc_html__( 'Favorites', 'a11y-widget' ); ?></h3>
			<p class="a11y-favorites__count" data-role="favorites-count"><?php echo esc_html__( '0/5', 'a11y-widget' ); ?></p>
		</div>
		<div class="a11y-favorites__list" data-role="favorites-list"></div>
		<p class="a11y-favorites__empty" data-role="favorites-empty"><?php echo esc_html__( 'Pin up to 5 settings with the star.', 'a11y-widget' ); ?></p>
		</section>

		<section
		class="a11y-search-results"
		data-role="search-results"
		data-active-label="<?php echo esc_attr__( 'Active', 'a11y-widget' ); ?>"
		data-inactive-label="<?php echo esc_attr__( 'Inactive', 'a11y-widget' ); ?>"
		data-count-none="<?php echo esc_attr__( 'No results', 'a11y-widget' ); ?>"
		data-count-one="<?php echo esc_attr__( '1 result', 'a11y-widget' ); ?>"
		data-count-many="<?php echo esc_attr__( '{count} results', 'a11y-widget' ); ?>"
		data-back-label="<?php echo esc_attr__( 'Back to results', 'a11y-widget' ); ?>"
		hidden
		aria-hidden="true"
		aria-live="polite"
		>
		<div class="a11y-search-results__header">
			<h3 class="a11y-search-results__title" data-sr-only><?php echo esc_html__( 'Search results', 'a11y-widget' ); ?></h3>
			<p class="a11y-search-results__count" data-role="search-count" hidden></p>
			<button
				type="button"
				class="a11y-search-results__back"
				data-role="search-back"
				hidden
			>
				<?php echo esc_html__( 'Back to results', 'a11y-widget' ); ?>
			</button>
		</div>
		<div class="a11y-search-results__list" data-role="search-list"></div>
		<p class="a11y-empty" data-role="search-empty" hidden><?php echo esc_html( $search_empty ); ?></p>
		</section>

		<?php
		$sections                  = a11y_widget_get_sections();
		$footer_utility_section_id = '';
		$footer_utility_panel_id   = '';
		$footer_feedback_available = false;
		?>
		<?php if ( ! empty( $sections ) ) : ?>
			<?php
			$accordion_id = 'a11y-section-accordion';
			$template_id  = 'a11y-feature-template';
			$payload      = array();
			?>
		<section
			id="<?php echo esc_attr( $accordion_id ); ?>"
			class="a11y-tabs"
			aria-labelledby="a11y-section-accordion-title"
			data-role="section-accordion"
		>
			<h3 class="a11y-sr-only" id="a11y-section-accordion-title"><?php echo esc_html__( 'Needs, adjustments and advanced tools', 'a11y-widget' ); ?></h3>
			<?php
			$current_tier        = '';
			$adjustment_slugs    = array( 'vision', 'lecture', 'cognitif', 'moteur', 'securite-visuelle', 'audio-video' );
			$frequent_need_slugs = array( 'profils' );
			$primary_opened      = false;
			foreach ( $sections as $index => $section ) :
				$section_slug  = ! empty( $section['slug'] ) ? sanitize_title( $section['slug'] ) : '';
				$section_id    = $section_slug ? $section_slug : ( ! empty( $section['id'] ) ? sanitize_title( $section['id'] ) : sanitize_title( uniqid( 'a11y-sec-', true ) ) );
				$section_title = isset( $section['title'] ) ? $section['title'] : '';
				$children      = isset( $section['children'] ) ? (array) $section['children'] : array();
				$features_data = array();
				$section_icon  = isset( $section['icon'] ) ? sanitize_key( $section['icon'] ) : '';
				$icon_markup   = '';

				if ( ! empty( $children ) ) {
					foreach ( $children as $feature ) {
						$feature_slug       = isset( $feature['slug'] ) ? sanitize_title( $feature['slug'] ) : '';
						$feature_label      = isset( $feature['label'] ) ? $feature['label'] : '';
						$feature_hint       = isset( $feature['hint'] ) ? $feature['hint'] : '';
						$feature_aria_label = isset( $feature['aria_label'] ) ? $feature['aria_label'] : $feature_label;

						if ( '' === $feature_slug || '' === $feature_label ) {
							continue;
						}

						$children_payload = array();
						if ( isset( $feature['children'] ) && is_array( $feature['children'] ) ) {
							foreach ( $feature['children'] as $sub_feature ) {
								$sub_slug       = isset( $sub_feature['slug'] ) ? sanitize_title( $sub_feature['slug'] ) : '';
								$sub_label      = isset( $sub_feature['label'] ) ? $sub_feature['label'] : '';
								$sub_hint       = isset( $sub_feature['hint'] ) ? $sub_feature['hint'] : '';
								$sub_aria_label = isset( $sub_feature['aria_label'] ) ? $sub_feature['aria_label'] : $sub_label;

								if ( '' === $sub_slug || '' === $sub_label ) {
									continue;
								}

								$children_payload[] = array(
									'slug'       => $sub_slug,
									'label'      => wp_strip_all_tags( $sub_label ),
									'hint'       => wp_strip_all_tags( $sub_hint ),
									'aria_label' => wp_strip_all_tags( $sub_aria_label ),
								);
							}
						}

						$feature_payload = array(
							'slug'                        => $feature_slug,
							'label'                       => wp_strip_all_tags( $feature_label ),
							'hint'                        => wp_strip_all_tags( $feature_hint ),
							'aria_label'                  => wp_strip_all_tags( $feature_aria_label ),
							'advanced_options_label'      => __( 'Advanced options', 'a11y-widget' ),
							'hide_advanced_options_label' => __( 'Hide advanced options', 'a11y-widget' ),
						);

						if ( isset( $feature['template'] ) ) {
							$feature_template = sanitize_key( $feature['template'] );
							if ( '' !== $feature_template ) {
								$feature_payload['template'] = $feature_template;
							}
						}

						if ( isset( $feature['settings'] ) && is_array( $feature['settings'] ) ) {
							$settings_payload = array();
							foreach ( $feature['settings'] as $setting_key => $setting_value ) {
								$setting_slug = sanitize_key( $setting_key );

								if ( '' === $setting_slug ) {
									continue;
								}

								if ( is_scalar( $setting_value ) ) {
									$settings_payload[ $setting_slug ] = wp_strip_all_tags( (string) $setting_value );
								} elseif ( 'credits_people' === $setting_slug && is_array( $setting_value ) ) {
									$credits_people = array();

									foreach ( $setting_value as $person_name ) {
										if ( ! is_scalar( $person_name ) ) {
											continue;
										}

										$person_name = trim( wp_strip_all_tags( (string) $person_name ) );

										if ( '' !== $person_name ) {
											$credits_people[] = $person_name;
										}
									}

									if ( ! empty( $credits_people ) ) {
										$settings_payload[ $setting_slug ] = $credits_people;
									}
								} elseif ( 'profiles' === $setting_slug && is_array( $setting_value ) ) {
									$profiles_payload = array();

									foreach ( $setting_value as $profile ) {
										if ( ! is_array( $profile ) ) {
											continue;
										}

										$profile_key = isset( $profile['key'] ) ? sanitize_key( (string) $profile['key'] ) : '';

										if ( '' === $profile_key ) {
											continue;
										}

										$profile_features = isset( $profile['features'] ) && is_array( $profile['features'] )
										? a11y_widget_normalize_feature_slugs( $profile['features'] )
										: array();

										$profiles_payload[] = array(
											'key'      => $profile_key,
											'label'    => isset( $profile['label'] ) ? wp_strip_all_tags( (string) $profile['label'] ) : '',
											'hint'     => isset( $profile['hint'] ) ? wp_strip_all_tags( (string) $profile['hint'] ) : '',
											'features' => $profile_features,
										);
									}

									if ( ! empty( $profiles_payload ) ) {
										$settings_payload[ $setting_slug ] = $profiles_payload;
									}
								} elseif ( 'selectors' === $setting_slug && is_array( $setting_value ) ) {
									$selector_payload = array();

									foreach ( $setting_value as $selector_key => $selector_value ) {
										$selector_slug = sanitize_key( (string) $selector_key );
										if ( '' !== $selector_slug && is_scalar( $selector_value ) ) {
											$selector_payload[ $selector_slug ] = trim( wp_strip_all_tags( (string) $selector_value ) );
										}
									}

									if ( ! empty( $selector_payload ) ) {
										$settings_payload[ $setting_slug ] = $selector_payload;
									}
								} elseif ( 'glossary_entries' === $setting_slug && is_array( $setting_value ) ) {
									$glossary_payload = array();

									foreach ( $setting_value as $glossary_entry ) {
										if ( ! is_array( $glossary_entry ) ) {
											continue;
										}

										$glossary_term       = isset( $glossary_entry['term'] ) ? trim( wp_strip_all_tags( (string) $glossary_entry['term'] ) ) : '';
										$glossary_definition = isset( $glossary_entry['definition'] ) ? trim( wp_strip_all_tags( (string) $glossary_entry['definition'] ) ) : '';
										$glossary_aliases    = array();

										foreach ( isset( $glossary_entry['aliases'] ) && is_array( $glossary_entry['aliases'] ) ? $glossary_entry['aliases'] : array() as $glossary_alias ) {
											if ( is_scalar( $glossary_alias ) ) {
												$glossary_alias = trim( wp_strip_all_tags( (string) $glossary_alias ) );
												if ( '' !== $glossary_alias ) {
													$glossary_aliases[] = $glossary_alias;
												}
											}
										}

										if ( '' !== $glossary_term && '' !== $glossary_definition ) {
											$glossary_payload[] = array(
												'term'    => $glossary_term,
												'aliases' => $glossary_aliases,
												'definition' => $glossary_definition,
											);
										}
									}

									if ( ! empty( $glossary_payload ) ) {
										$settings_payload[ $setting_slug ] = $glossary_payload;
									}
								}
							}

							if ( 'profile-presets' === ( $feature_payload['template'] ?? '' ) ) {
								// Keep the configured profile order while using the existing short hint as the public introduction.
								$settings_payload['intro']           = wp_strip_all_tags( $feature_hint );
								$settings_payload['show_all_label']  = __( 'View all profiles', 'a11y-widget' );
								$settings_payload['show_less_label'] = __( 'Show fewer profiles', 'a11y-widget' );
							}

							if ( ! empty( $settings_payload ) ) {
								$feature_payload['settings'] = $settings_payload;
							}
						}

						if ( ! empty( $children_payload ) ) {
							$feature_payload['children'] = $children_payload;
						}

						$features_data[] = $feature_payload;
					}
				}

				if ( '' !== $section_icon && function_exists( 'a11y_widget_get_icon_markup' ) ) {
					$icon_markup = a11y_widget_get_icon_markup(
						$section_icon,
						array(
							'class' => 'a11y-tab__icon-svg',
						)
					);
				}

				$payload[] = array(
					'index'    => (int) $index,
					'id'       => $section_id,
					'slug'     => $section_slug ? $section_slug : $section_id,
					'title'    => wp_strip_all_tags( $section_title ),
					'icon'     => $section_icon,
					'features' => $features_data,
				);

				$toggle_id         = 'a11y-accordion-toggle-' . $section_id;
				$panel_id          = 'a11y-accordion-panel-' . $section_id;
				$is_footer_utility = 'retours-informations' === $section_id;
				$is_adjustment     = in_array( $section_id, $adjustment_slugs, true );
				$is_frequent       = in_array( $section_id, $frequent_need_slugs, true );
				$section_tier      = $is_frequent ? 'frequent' : ( $is_adjustment ? 'adjustments' : 'advanced' );
				$is_primary        = ! $is_footer_utility && ! $primary_opened && ( $is_frequent || ( ! in_array(
					'profils',
					array_map(
						static function ( $candidate ) {
							return isset( $candidate['slug'] ) ? sanitize_title( (string) $candidate['slug'] ) : '';
						},
						$sections
					),
					true
				) ) );
				if ( $is_primary ) {
					$primary_opened = true;
				}
				$tab_class        = 'a11y-tab';
				$tab_item_classes = array( 'a11y-tab-item', 'a11y-tab-item--tier-' . $section_tier );

				if ( $is_footer_utility ) {
					$tab_item_classes[]        = 'a11y-tab-item--footer-utility';
					$footer_utility_section_id = $section_id;
					$footer_utility_panel_id   = $panel_id;
					$footer_feedback_available = in_array( 'feedback-utilisateur', wp_list_pluck( $features_data, 'slug' ), true );
					if ( '' !== $current_tier ) {
						echo '</div>';
						$current_tier = '';
					}
				}

				if ( ! $is_footer_utility && $section_tier !== $current_tier ) {
					if ( '' !== $current_tier ) {
						echo '</div>';
					}
					$current_tier = $section_tier;
					$tier_title   = 'frequent' === $section_tier
						? __( 'Frequent needs', 'a11y-widget' )
						: ( 'adjustments' === $section_tier
							? __( 'Adjustments', 'a11y-widget' )
							: __( 'Advanced tools', 'a11y-widget' ) );
					$tier_hint    = 'frequent' === $section_tier
						? __( 'Start with a common need, then refine if necessary.', 'a11y-widget' )
						: ( 'adjustments' === $section_tier
							? __( 'Fine-tune display, reading and interaction settings.', 'a11y-widget' )
							: __( 'Secondary utilities and complementary information.', 'a11y-widget' ) );
					printf(
						'<div class="a11y-tier a11y-tier--%1$s" data-role="panel-tier" data-tier="%1$s"><div class="a11y-tier__header"><h4 class="a11y-tier__title">%2$s</h4><p class="a11y-tier__hint">%3$s</p></div>',
						esc_attr( $section_tier ),
						esc_html( $tier_title ),
						esc_html( $tier_hint )
					);
				}
				?>
			<div class="<?php echo esc_attr( implode( ' ', $tab_item_classes ) ); ?>" data-role="accordion-item" data-section-id="<?php echo esc_attr( $section_id ); ?>" data-tier="<?php echo esc_attr( $section_tier ); ?>">
				<h5 class="a11y-tab-heading">
				<button
					type="button"
					class="<?php echo esc_attr( $tab_class ); ?>"
					id="<?php echo esc_attr( $toggle_id ); ?>"
					aria-expanded="<?php echo $is_primary ? 'true' : 'false'; ?>"
					aria-controls="<?php echo esc_attr( $panel_id ); ?>"
					data-role="section-toggle"
					data-section-index="<?php echo esc_attr( $index ); ?>"
					data-section-id="<?php echo esc_attr( $section_id ); ?>"
					<?php if ( '' !== $section_icon ) : ?>
					data-section-icon="<?php echo esc_attr( $section_icon ); ?>"
					<?php endif; ?>
				>
					<?php if ( '' !== $icon_markup ) : ?>
					<span class="a11y-tab__icon" aria-hidden="true"><?php echo $icon_markup; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?></span>
					<?php endif; ?>
					<span class="a11y-tab__label"><?php echo esc_html( $section_title ); ?></span>
					<span class="a11y-tab__count" data-role="section-active-count" hidden>0</span>
				</button>
				</h5>
				<div
				class="a11y-section-panel"
				id="<?php echo esc_attr( $panel_id ); ?>"
				data-role="section-panel"
				data-section-id="<?php echo esc_attr( $section_id ); ?>"
				aria-labelledby="<?php echo esc_attr( $toggle_id ); ?>"
				<?php echo $is_primary ? '' : 'hidden'; ?>
				>
				<div class="a11y-section-loading" data-role="feature-loading" role="status" hidden>
					<span class="a11y-section-loading__line"></span>
					<span class="a11y-section-loading__line"></span>
					<span class="a11y-section-loading__line"></span>
				</div>
				<div class="a11y-section-error" data-role="feature-error" role="alert" hidden>
					<p><?php echo esc_html__( 'This section could not be loaded.', 'a11y-widget' ); ?></p>
					<button type="button" class="a11y-card__advanced-toggle" data-role="feature-retry"><?php echo esc_html__( 'Try again', 'a11y-widget' ); ?></button>
				</div>
				<div class="a11y-grid" data-role="feature-grid"></div>
				<p class="a11y-empty" data-role="feature-empty" hidden><?php echo esc_html__( 'No features available at the moment.', 'a11y-widget' ); ?></p>
				</div>
			</div>
			<?php endforeach; ?>
			<?php if ( '' !== $current_tier ) : ?>
				</div>
			<?php endif; ?>
		</section>

		<template id="<?php echo esc_attr( $template_id ); ?>" data-role="feature-placeholder-template">
			<article class="a11y-card" data-role="feature-card">
			<div class="meta" data-role="feature-meta">
				<span class="label" data-role="feature-label"></span>
			</div>
			<label class="a11y-switch" data-role="feature-switch">
				<input type="checkbox" data-role="feature-input" data-feature="" aria-label="" />
				<span class="track"></span><span class="thumb"></span>
			</label>
			</article>
		</template>

		<script type="application/json" data-role="feature-data">
			<?php echo wp_json_encode( $payload ); ?>
		</script>
		<?php else : ?>
		<p class="a11y-empty"><?php echo esc_html__( 'No features available at the moment.', 'a11y-widget' ); ?></p>
		<?php endif; ?>
		</div>
	</div>

	<footer class="a11y-footer">
		<div class="a11y-footer__group a11y-footer__group--start">
		<?php if ( '' !== $footer_utility_section_id && '' !== $footer_utility_panel_id ) : ?>
			<button
			type="button"
			class="a11y-btn a11y-btn--icon a11y-footer__utility-toggle"
			id="a11y-footer-utility-toggle"
			aria-haspopup="dialog"
			aria-expanded="false"
			aria-controls="a11y-footer-utility-dialog"
			aria-label="<?php echo esc_attr( $footer_feedback_available ? __( 'Report a difficulty', 'a11y-widget' ) : __( 'Feedback and information', 'a11y-widget' ) ); ?>"
			title="<?php echo esc_attr( $footer_feedback_available ? __( 'Report a difficulty', 'a11y-widget' ) : __( 'Feedback and information', 'a11y-widget' ) ); ?>"
			data-tooltip="<?php echo esc_attr( $footer_feedback_available ? __( 'Report a difficulty', 'a11y-widget' ) : __( 'Feedback and information', 'a11y-widget' ) ); ?>"
			data-section-id="<?php echo esc_attr( $footer_utility_section_id ); ?>"
			>
			<span class="a11y-btn__icon" aria-hidden="true">
				<?php
				if ( function_exists( 'a11y_widget_get_icon_markup' ) ) {
					echo a11y_widget_get_icon_markup( 'message-circle', array( 'class' => 'a11y-btn__icon-svg' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
				} else {
					echo '<span aria-hidden="true">?</span>';
				}
				?>
			</span>
			<span class="a11y-btn__text"><?php echo esc_html( $footer_feedback_available ? __( 'Report a difficulty', 'a11y-widget' ) : __( 'Feedback and information', 'a11y-widget' ) ); ?></span>
			</button>
		<?php endif; ?>
		<button
			type="button"
			class="a11y-btn a11y-btn--reset"
			id="a11y-reset"
			aria-label="<?php echo esc_attr__( 'Erase all my preferences', 'a11y-widget' ); ?>"
			title="<?php echo esc_attr__( 'Erase all widget preferences, including favorites and history', 'a11y-widget' ); ?>"
			data-tooltip="<?php echo esc_attr__( 'Erase all my preferences', 'a11y-widget' ); ?>"
			data-confirm-message="<?php echo esc_attr__( 'Erase all widget preferences, including favorites and history?', 'a11y-widget' ); ?>"
		>
			<span class="a11y-btn__icon" aria-hidden="true">
			<?php
			if ( function_exists( 'a11y_widget_get_icon_markup' ) ) {
				echo a11y_widget_get_icon_markup( 'rotate-ccw', array( 'class' => 'a11y-btn__icon-svg' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
			} else {
				echo '<span aria-hidden="true">↺</span>';
			}
			?>
			</span>
			<span class="a11y-btn__text"><?php echo esc_html__( 'Erase all my preferences', 'a11y-widget' ); ?></span>
		</button>
		</div>
		<div class="a11y-footer__group a11y-footer__group--end">
		<button
			type="button"
			class="a11y-btn a11y-btn--icon a11y-footer__close"
			id="a11y-close2"
			aria-label="<?php echo esc_attr__( 'Close panel', 'a11y-widget' ); ?>"
			title="<?php echo esc_attr__( 'Close panel', 'a11y-widget' ); ?>"
			data-tooltip="<?php echo esc_attr__( 'Close', 'a11y-widget' ); ?>"
		>
			<span class="a11y-btn__icon" aria-hidden="true">
			<?php
			if ( function_exists( 'a11y_widget_get_icon_markup' ) ) {
				echo a11y_widget_get_icon_markup( 'x', array( 'class' => 'a11y-btn__icon-svg' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
			} else {
				echo '<span aria-hidden="true">×</span>';
			}
			?>
			</span>
			<span class="a11y-sr-only"><?php echo esc_html__( 'Close', 'a11y-widget' ); ?></span>
		</button>
		</div>
	</footer>
	</section>
</div>

<div
	class="a11y-overlay"
	id="a11y-overlay"
	role="presentation"
	aria-hidden="true"
	data-a11y-filter-exempt
	data-background-mode="<?php echo esc_attr( $background_mode ); ?>"
></div>
