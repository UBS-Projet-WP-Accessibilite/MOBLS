<?php
/**
 * Public feature and section registry.
 *
 * @package A11y_Widget
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Default widget sections definition (hierarchical: level 1 categories + level 2 placeholders).
 *
 * @return array[]
 */
function a11y_widget_get_default_sections() {
	$heading_selector  = function_exists( 'a11y_widget_get_reading_guide_heading_selector' )
		? a11y_widget_get_reading_guide_heading_selector()
		: 'main h2, main h3';
	$syllable_selector = function_exists( 'a11y_widget_get_reading_guide_syllable_selector' )
		? a11y_widget_get_reading_guide_syllable_selector()
		: 'main p, main li';

	return array(
		array(
			'slug'     => 'vision',
			'title'    => __( 'Vision', 'a11y-widget' ),
			'icon'     => 'eye',
			'children' => array(
				array(
					'slug'       => 'vision-daltonisme',
					'label'      => __( 'Color distinction aids', 'a11y-widget' ),
					'aria_label' => __( 'Options for distinguishing colors', 'a11y-widget' ),
					'hint'       => __( 'These visual preferences may help distinguish certain colors. They do not provide a diagnosis or restore normal color vision.', 'a11y-widget' ),
					'settings'   => array(
						'intensity_label'            => __( 'Effect intensity', 'a11y-widget' ),
						'contrast_label'             => __( 'Contrast', 'a11y-widget' ),
						'brightness_label'           => __( 'Brightness', 'a11y-widget' ),
						'text_scale_label'           => __( 'Text size', 'a11y-widget' ),
						'sensitivity_low_label'      => __( 'Weak', 'a11y-widget' ),
						'sensitivity_normal_label'   => __( 'Normal sensitivity', 'a11y-widget' ),
						'sensitivity_high_label'     => __( 'High', 'a11y-widget' ),
						'photophobia_mild_label'     => __( 'Light', 'a11y-widget' ),
						'photophobia_moderate_label' => __( 'Moderate', 'a11y-widget' ),
						'photophobia_severe_label'   => __( 'Strong', 'a11y-widget' ),
						'reset_label'                => __( 'Reset', 'a11y-widget' ),
					),
					'children'   => array(
						array(
							'slug'        => 'vision-daltonisme-deuteranopie',
							'label'       => __( 'Red-green aid — deutan, strong', 'a11y-widget' ),
							'aria_label'  => __( 'Activate strong deutan red-green aid', 'a11y-widget' ),
							'placeholder' => true,
						),
						array(
							'slug'        => 'vision-daltonisme-protanopie',
							'label'       => __( 'Red-green aid — protan, strong', 'a11y-widget' ),
							'aria_label'  => __( 'Activate strong protan red-green aid', 'a11y-widget' ),
							'placeholder' => true,
						),
						array(
							'slug'        => 'vision-daltonisme-deuteranomalie',
							'label'       => __( 'Red-green aid — deutan, moderate', 'a11y-widget' ),
							'aria_label'  => __( 'Activate moderate deutan red-green aid', 'a11y-widget' ),
							'placeholder' => true,
						),
						array(
							'slug'        => 'vision-daltonisme-protanomalie',
							'label'       => __( 'Red-green aid — protan, moderate', 'a11y-widget' ),
							'aria_label'  => __( 'Activate moderate protan red-green aid', 'a11y-widget' ),
							'placeholder' => true,
						),
						array(
							'slug'        => 'vision-daltonisme-tritanopie',
							'label'       => __( 'Blue-yellow aid — strong', 'a11y-widget' ),
							'aria_label'  => __( 'Activate strong blue-yellow aid', 'a11y-widget' ),
							'placeholder' => true,
						),
						array(
							'slug'        => 'vision-daltonisme-tritanomalie',
							'label'       => __( 'Blue-yellow aid — moderate', 'a11y-widget' ),
							'aria_label'  => __( 'Activate moderate blue-yellow aid', 'a11y-widget' ),
							'placeholder' => true,
						),
						array(
							'slug'        => 'vision-daltonisme-achromatopsie',
							'label'       => __( 'Grayscale comfort', 'a11y-widget' ),
							'aria_label'  => __( 'Activate grayscale comfort', 'a11y-widget' ),
							'placeholder' => true,
						),
					),
				),
				array(
					'slug'       => 'vision-migraine',
					'label'      => __( 'Visual comfort and light sensitivity', 'a11y-widget' ),
					'hint'       => '',
					'aria_label' => __( 'Configure visual comfort settings for light sensitivity', 'a11y-widget' ),
					'template'   => 'migraine-relief',
					'settings'   => array(
						'intro'                       => '',
						'theme_label'                 => __( 'Visual comfort theme', 'a11y-widget' ),
						'theme_none_label'            => __( 'Softened standard', 'a11y-widget' ),
						'theme_grayscale_label'       => __( 'Neutral tones', 'a11y-widget' ),
						'theme_amber_label'           => __( 'Warm amber tint', 'a11y-widget' ),
						'theme_hint'                  => '',
						'theme_option_none'           => __( 'Softened standard', 'a11y-widget' ),
						'theme_option_none_aria'      => __( 'Use the softened standard display', 'a11y-widget' ),
						'theme_option_grayscale'      => __( 'Neutral tones', 'a11y-widget' ),
						'theme_option_grayscale_aria' => __( 'Switch to soft grayscale', 'a11y-widget' ),
						'theme_option_amber'          => __( 'Warm amber tint', 'a11y-widget' ),
						'theme_option_amber_aria'     => __( 'Apply a warm amber tint', 'a11y-widget' ),
						'intensity_label'             => __( 'Warm tint intensity', 'a11y-widget' ),
						'intensity_hint'              => '',
						'intensity_value_suffix'      => __( '%', 'a11y-widget' ),
						'intensity_decrease'          => __( 'Reduce the intensity', 'a11y-widget' ),
						'intensity_increase'          => __( 'Increase the intensity', 'a11y-widget' ),
						'remove_patterns_label'       => __( 'Remove repeating patterns', 'a11y-widget' ),
						'patterns_label'              => __( 'Remove repeating patterns', 'a11y-widget' ),
						'remove_patterns_hint'        => '',
						'increase_spacing_label'      => __( 'Increased spacing', 'a11y-widget' ),
						'spacing_label'               => __( 'Increased spacing', 'a11y-widget' ),
						'increase_spacing_hint'       => '',
						'presets_label'               => __( 'Quick settings', 'a11y-widget' ),
						'preset_mild_label'           => __( 'Soft comfort', 'a11y-widget' ),
						'preset_mild_hint'            => '',
						'preset_moderate_label'       => __( 'Focus mode', 'a11y-widget' ),
						'preset_moderate_hint'        => '',
						'preset_strong_label'         => __( 'Stronger attenuation', 'a11y-widget' ),
						'preset_strong_hint'          => '',
						'preset_crisis_label'         => __( 'Very soft mode', 'a11y-widget' ),
						'preset_crisis_hint'          => '',
						'reset_label'                 => __( 'Reset visual comfort', 'a11y-widget' ),
						'reset_aria'                  => __( 'Reset all visual comfort options', 'a11y-widget' ),
						'live_region_label'           => __( 'Notification of visual comfort settings', 'a11y-widget' ),
					),
				),
			),
		),
		array(
			'slug'     => 'luminosite',
			'title'    => __( 'Brightness', 'a11y-widget' ),
			'icon'     => 'sun',
			'children' => array(
				array(
					'slug'       => 'luminosite-reglages',
					'label'      => __( 'Brightness modes', 'a11y-widget' ),
					'hint'       => '',
					'aria_label' => __( 'Configure brightness options', 'a11y-widget' ),
					'template'   => 'brightness-settings',
					'settings'   => array(
						'modes_label'              => __( 'Display mode', 'a11y-widget' ),
						'mode_label'               => __( 'Display mode', 'a11y-widget' ),
						'modes_hint'               => '',
						'mode_normal_label'        => __( 'Normal', 'a11y-widget' ),
						'mode_normal_aria'         => __( 'Return to normal mode', 'a11y-widget' ),
						'mode_night_label'         => __( 'Night mode', 'a11y-widget' ),
						'mode_night_aria'          => __( 'Activate night mode', 'a11y-widget' ),
						'mode_blue_light_label'    => __( 'Warm tint', 'a11y-widget' ),
						'mode_blue_light_aria'     => __( 'Apply a warm display tint', 'a11y-widget' ),
						'mode_high_contrast_label' => __( 'Contrast +', 'a11y-widget' ),
						'mode_high_contrast_aria'  => __( 'Enable high contrast mode', 'a11y-widget' ),
						'mode_low_contrast_label'  => __( 'Contrast -', 'a11y-widget' ),
						'mode_low_contrast_aria'   => __( 'Enable reduced contrast mode', 'a11y-widget' ),
						'mode_grayscale_label'     => __( 'Grayscale', 'a11y-widget' ),
						'mode_grayscale_aria'      => __( 'Enable grayscale mode', 'a11y-widget' ),
						'advanced_label'           => __( 'Advanced settings', 'a11y-widget' ),
						'advanced_hint'            => '',
						'contrast_label'           => __( 'Contrast', 'a11y-widget' ),
						'contrast_decrease'        => __( 'Reduce contrast', 'a11y-widget' ),
						'contrast_increase'        => __( 'Increase the contrast', 'a11y-widget' ),
						'brightness_label'         => __( 'Brightness', 'a11y-widget' ),
						'brightness_decrease'      => __( 'Reduce brightness', 'a11y-widget' ),
						'brightness_increase'      => __( 'Increase brightness', 'a11y-widget' ),
						'saturation_label'         => __( 'Saturation', 'a11y-widget' ),
						'saturation_decrease'      => __( 'Decrease saturation', 'a11y-widget' ),
						'saturation_increase'      => __( 'Increase saturation', 'a11y-widget' ),
						'reset_label'              => __( 'Reset', 'a11y-widget' ),
						'reset_aria'               => __( 'Reset brightness settings', 'a11y-widget' ),
					),
				),
			),
		),
		array(
			'slug'     => 'cognitif',
			'title'    => __( 'Cognitive', 'a11y-widget' ),
			'icon'     => 'brain',
			'children' => array(
				array(
					'slug'       => 'cognitif-reading-guide',
					'label'      => __( 'Reading guide', 'a11y-widget' ),
					'hint'       => '',
					'aria_label' => __( 'Enable reading guide', 'a11y-widget' ),
					'template'   => 'reading-guide',
					'settings'   => array(
						'rule_label'                    => __( 'Reading ruler', 'a11y-widget' ),
						'rule_hint'                     => '',
						'mode_label'                    => __( 'Ruler style', 'a11y-widget' ),
						'mode_bar_label'                => __( 'Bar', 'a11y-widget' ),
						'mode_lightbox_label'           => __( 'Focus', 'a11y-widget' ),
						'mode_shade_label'              => __( 'Shadow', 'a11y-widget' ),
						'mode_underline_label'          => __( 'Underline', 'a11y-widget' ),
						'personalization_label'         => __( 'Customize the ruler', 'a11y-widget' ),
						'color_label'                   => __( 'Color', 'a11y-widget' ),
						'color_hint'                    => '',
						'opacity_label'                 => __( 'Opacity', 'a11y-widget' ),
						'opacity_hint'                  => '',
						'height_label'                  => __( 'Size', 'a11y-widget' ),
						'height_hint'                   => '',
						'summary_label'                 => __( 'Automatic table of contents', 'a11y-widget' ),
						'summary_close_label'           => __( 'Close table of contents', 'a11y-widget' ),
						'summary_hint'                  => '',
						'summary_toggle_label'          => __( 'Show table of contents', 'a11y-widget' ),
						'summary_title_default'         => __( 'Contents', 'a11y-widget' ),
						'syllable_label'                => __( 'Syllable splitting', 'a11y-widget' ),
						'syllable_hint'                 => '',
						'syllable_toggle_label'         => __( 'Enable syllable splitting', 'a11y-widget' ),
						'syllable_selector_label'       => __( 'Areas to split into syllables', 'a11y-widget' ),
						'syllable_selector_hint'        => '',
						'syllable_selector_default'     => $syllable_selector,
						'syllable_selector_placeholder' => __( 'E.g. article p, article li', 'a11y-widget' ),
						'focus_label'                   => __( 'Focus mode', 'a11y-widget' ),
						'focus_hint'                    => '',
						'focus_toggle_label'            => __( 'Enable focus mode', 'a11y-widget' ),
						'reset_label'                   => __( 'Reset reading guide', 'a11y-widget' ),
						'selectors'                     => array(
							'headings'                   => $heading_selector,
							'content_attribute'          => 'data-reading-guide-content',
							'toc_attribute'              => 'data-reading-guide-toc',
							'toc_title_attribute'        => 'data-reading-guide-toc-title',
							'syllable_attribute'         => 'data-reading-guide-syllables',
							'animation_exempt_attribute' => 'data-reading-guide-allow-animation',
						),
					),
				),
				array(
					'slug'       => 'cognitif-dyslexie',
					'label'      => __( 'Reading layout and highlighting', 'a11y-widget' ),
					'hint'       => __( 'Spacing, patterns and text styles as a customizable starting point.', 'a11y-widget' ),
					'aria_label' => __( 'Configure reading layout and highlighting', 'a11y-widget' ),
					'template'   => 'dyslexie-highlighter',
					'settings'   => array(
						'letter_label'               => __( 'Characters to highlight (up to 4, including spaces)', 'a11y-widget' ),
						'letter_placeholder'         => __( 'Enter up to four characters, including spaces', 'a11y-widget' ),
						'color_label'                => __( 'Highlight color', 'a11y-widget' ),
						'accent_label'               => __( 'Take accents into account', 'a11y-widget' ),
						'no_letter_warning'          => __( 'Choose a pattern or enter up to four characters to start highlighting.', 'a11y-widget' ),
						'preset_label'               => __( 'Quick settings', 'a11y-widget' ),
						'preset_hint'                => __( 'Presets are editable starting points, not diagnoses or recommendations.', 'a11y-widget' ),
						'preset_soft_label'          => __( 'Soft airy', 'a11y-widget' ),
						'preset_strong_label'        => __( 'Strong airy', 'a11y-widget' ),
						'preset_calm_label'          => __( 'Calm contrast', 'a11y-widget' ),
						'preset_spacing_label'       => __( 'Text spacing reference', 'a11y-widget' ),
						'layout_label'               => __( 'Reading layout', 'a11y-widget' ),
						'layout_hint'                => __( 'Edit each value directly or use the slider. The spacing reference uses 1.5 line height, 2 paragraph spacing, 0.12 letter spacing, and 0.16 word spacing.', 'a11y-widget' ),
						'pattern_label'              => __( 'Highlight Patterns', 'a11y-widget' ),
						'pattern_hint'               => __( 'Highlighting avoids code, form controls, and editable content.', 'a11y-widget' ),
						'pattern_none_label'         => __( 'None', 'a11y-widget' ),
						'pattern_graphemes_label'    => __( 'Graphemes', 'a11y-widget' ),
						'pattern_confusions_label'   => __( 'Confusions', 'a11y-widget' ),
						'pattern_morphemes_label'    => __( 'Morphemes', 'a11y-widget' ),
						'font_label'                 => __( 'Text font', 'a11y-widget' ),
						'font_help'                  => '',
						'font_option_default'        => __( 'Site font', 'a11y-widget' ),
						'font_option_arial'          => __( 'Arial', 'a11y-widget' ),
						'font_option_verdana'        => __( 'Verdana', 'a11y-widget' ),
						'font_option_trebuchet'      => __( 'Trebuchet MS', 'a11y-widget' ),
						'font_option_comic'          => __( 'Comic Sans MS', 'a11y-widget' ),
						'font_option_open'           => __( 'OpenDyslexic', 'a11y-widget' ),
						'font_option_dyslexic'       => __( 'OpenDyslexic Alta', 'a11y-widget' ),
						'font_option_luciole'        => __( 'Luciole', 'a11y-widget' ),
						'font_option_atkinson'       => __( 'Atkinson Hyperlegible', 'a11y-widget' ),
						'font_option_inconstant'     => __( 'Inconstant', 'a11y-widget' ),
						'font_option_accessible_dfa' => __( 'Accessible DfA', 'a11y-widget' ),
						'size_label'                 => __( 'Text size', 'a11y-widget' ),
						'size_help'                  => '',
						'line_label'                 => __( 'Line spacing', 'a11y-widget' ),
						'line_help'                  => '',
						'spacing_label'              => __( 'Text spacing', 'a11y-widget' ),
						'letter_spacing_label'       => __( 'Letters', 'a11y-widget' ),
						'word_spacing_label'         => __( 'Words', 'a11y-widget' ),
						'paragraph_spacing_label'    => __( 'Paragraphs', 'a11y-widget' ),
						'line_length_label'          => __( 'Line length', 'a11y-widget' ),
						'align_left_label'           => __( 'Align text to the left', 'a11y-widget' ),
						'remove_patterns_label'      => __( 'Remove visual patterns', 'a11y-widget' ),
						'styles_label'               => __( 'Text Styles', 'a11y-widget' ),
						'styles_help'                => '',
						'style_semantics_hint'       => __( 'These display preferences do not remove emphasis or strong importance from the source content.', 'a11y-widget' ),
						'disable_italic_label'       => __( 'Display italic text upright', 'a11y-widget' ),
						'disable_bold_label'         => __( 'Display bold text at regular weight', 'a11y-widget' ),
						'reset_label'                => __( 'Reset text settings', 'a11y-widget' ),
					),
				),
			),
		),
		array(
			'slug'     => 'moteur',
			'title'    => __( 'Motor', 'a11y-widget' ),
			'icon'     => 'hand',
			'children' => array(
				array(
					'slug'       => 'moteur-boutons',
					'label'      => __( 'Buttons', 'a11y-widget' ),
					'hint'       => '',
					'aria_label' => __( 'Configure button appearance', 'a11y-widget' ),
					'template'   => 'button-settings',
					'settings'   => array(
						'size_label'           => __( 'Button size', 'a11y-widget' ),
						'size_help'            => '',
						'theme_label'          => __( 'Button colors', 'a11y-widget' ),
						'theme_help'           => '',
						'theme_prev'           => __( 'Previous theme', 'a11y-widget' ),
						'theme_next'           => __( 'Next theme', 'a11y-widget' ),
						'previous_theme_label' => __( 'Previous theme', 'a11y-widget' ),
						'next_theme_label'     => __( 'Next theme', 'a11y-widget' ),
						'reset_label'          => __( 'Reset buttons', 'a11y-widget' ),
						'theme_default_label'  => __( 'Standard', 'a11y-widget' ),
						'theme_grey_label'     => __( 'Gray', 'a11y-widget' ),
						'theme_dark_label'     => __( 'Dark', 'a11y-widget' ),
						'theme_light_label'    => __( 'Light theme', 'a11y-widget' ),
						'theme_contrast_label' => __( 'Enhanced contrast', 'a11y-widget' ),
					),
				),
				array(
					'slug'       => 'moteur-curseur',
					'label'      => __( 'Cursor', 'a11y-widget' ),
					'hint'       => '',
					'aria_label' => __( 'Configure custom cursor', 'a11y-widget' ),
					'template'   => 'cursor-settings',
					'settings'   => array(
						'size_label'        => __( 'Cursor size', 'a11y-widget' ),
						'size_help'         => '',
						'color_label'       => __( 'Cursor color', 'a11y-widget' ),
						'color_black_label' => __( 'Black cursor', 'a11y-widget' ),
						'color_white_label' => __( 'White cursor', 'a11y-widget' ),
						'color_help'        => '',
					),
				),
			),
		),
		array(
			'slug'     => 'epilepsie',
			'title'    => __( 'Movement and flashes', 'a11y-widget' ),
			'icon'     => 'bolt',
			'children' => array(
				array(
					'slug'       => 'epilepsie-protection',
					'label'      => __( 'Reduction of visual triggers', 'a11y-widget' ),
					'hint'       => __( 'Reduces some page motion and autoplay. Experimental brightness monitoring may miss visual triggers.', 'a11y-widget' ),
					'aria_label' => __( 'Enable reduction of visual triggers', 'a11y-widget' ),
					'template'   => 'epilepsy-protection',
					'settings'   => array(
						'intro'                 => __( 'Provides optional motion and media reductions. Experimental brightness monitoring may miss flashes and is not a medical device or safety guarantee.', 'a11y-widget' ),
						'stop_animations_label' => __( 'Stop animations', 'a11y-widget' ),
						'stop_animations_hint'  => __( 'Sets CSS animation and transition durations to 0s in the page scope.', 'a11y-widget' ),
						'stop_gifs_label'       => __( 'Freeze animated GIFs', 'a11y-widget' ),
						'stop_gifs_hint'        => __( 'Captures the first frame of GIFs and blocks dynamically added ones.', 'a11y-widget' ),
						'stop_videos_label'     => __( 'Block video autoplay', 'a11y-widget' ),
						'stop_videos_hint'      => __( 'Pauses detected HTML videos and changes autoplay parameters in detected YouTube or Vimeo frames.', 'a11y-widget' ),
						'remove_parallax_label' => __( 'Remove parallax effects', 'a11y-widget' ),
						'remove_parallax_hint'  => __( 'Neutralizes common parallax markers, 3D transformations and fixed backgrounds in the page scope.', 'a11y-widget' ),
						'reduce_motion_label'   => __( 'Reduce page motion', 'a11y-widget' ),
						'reduce_motion_hint'    => __( 'Reduces page animations and transitions and disables animated scrolling.', 'a11y-widget' ),
						'block_flashing_label'  => __( 'Dim sudden visual changes (experimental)', 'a11y-widget' ),
						'block_flashing_hint'   => __( 'Monitors changes in average page brightness and may display an alert. It cannot guarantee detection or prevent exposure.', 'a11y-widget' ),
						'activate_all_label'    => __( 'Activate all reductions', 'a11y-widget' ),
						'activate_all_aria'     => __( 'Immediately enable all visual trigger reductions', 'a11y-widget' ),
						'activate_all_confirm'  => __( 'Activate all reductions? This will reduce animations, GIFs, videos, parallax effects and page motion, and enable experimental brightness monitoring.', 'a11y-widget' ),
						'reset_label'           => __( 'Reset reductions', 'a11y-widget' ),
						'reset_aria'            => __( 'Reset visual trigger reductions', 'a11y-widget' ),
						'reset_status'          => __( 'Visual trigger reductions reset.', 'a11y-widget' ),
						'live_region_label'     => __( 'Notifications of visual trigger reductions', 'a11y-widget' ),
						'gif_placeholder_label' => __( 'Animated GIF disabled', 'a11y-widget' ),
						'gif_placeholder_hint'  => __( 'An animated GIF has been hidden to limit potential light triggers.', 'a11y-widget' ),
						'flash_overlay_title'   => __( 'Sudden visual change detected', 'a11y-widget' ),
						'flash_overlay_body'    => __( 'MOBLS detected a rapid change in average page brightness. This alert is experimental and may miss visual triggers.', 'a11y-widget' ),
						'flash_overlay_dismiss' => __( 'Close alert', 'a11y-widget' ),
					),
				),
			),
		),
		array(
			'slug'     => 'braille',
			'title'    => __( 'Visual Braille', 'a11y-widget' ),
			'icon'     => 'braille',
			'children' => array(
				array(
					'slug'       => 'braille-contracte',
					'label'      => __( 'Contracted Braille (visual demo)', 'a11y-widget' ),
					'aria_label' => __( 'Activate the contracted visual Braille demonstration', 'a11y-widget' ),
					'template'   => 'braille-translator',
					'settings'   => array(
						'mode'                 => 'contracted',
						'selection_label'      => __( 'Selected text', 'a11y-widget' ),
						'selection_empty'      => __( 'No selection', 'a11y-widget' ),
						'selection_hint'       => __( 'Select text on the page.', 'a11y-widget' ),
						'selection_missing'    => __( 'No text is selected at the moment.', 'a11y-widget' ),
						'selection_truncated'  => __( 'Only the first 600 characters of the selection have been translated.', 'a11y-widget' ),
						'result_label'         => __( 'Result', 'a11y-widget' ),
						'result_empty'         => __( 'No results', 'a11y-widget' ),
						'result_aria'          => __( 'Visual transcription in contracted braille', 'a11y-widget' ),
						'live_label'           => __( 'Announcement of the visual contracted braille result', 'a11y-widget' ),
						'sr_result_prefix'     => __( 'Visual transcription contracted braille:', 'a11y-widget' ),
						'sr_result_cleared'    => __( 'Contracted braille transcription erased.', 'a11y-widget' ),
						'viewer_title'         => __( 'MOBLS Braille Viewer', 'a11y-widget' ),
						'viewer_aria'          => __( 'Visual example of contracted braille viewer', 'a11y-widget' ),
						'viewer_example'       => __( 'Show the MOBLS braille viewer on startup', 'a11y-widget' ),
						'viewer_mode_label'    => __( 'Mode displayed', 'a11y-widget' ),
						'viewer_mode_value'    => __( 'Contracted braille', 'a11y-widget' ),
						'viewer_startup_label' => __( 'Show Braille viewer on startup', 'a11y-widget' ),
						'viewer_follow_label'  => __( 'Follow the selection to a cell', 'a11y-widget' ),
						'viewer_copy_label'    => __( 'Copy braille transcription', 'a11y-widget' ),
						'viewer_copied_label'  => __( 'Braille transcription copied.', 'a11y-widget' ),
						'viewer_large_label'   => __( 'Enlarge braille dots', 'a11y-widget' ),
						'viewer_normal_label'  => __( 'Reduce braille dots', 'a11y-widget' ),
						'viewer_detach_label'  => __( 'Detach the Braille Viewer', 'a11y-widget' ),
						'viewer_close_label'   => __( 'Close Detached Braille Viewer', 'a11y-widget' ),
						'viewer_copy_text'     => __( 'Copy', 'a11y-widget' ),
						'viewer_large_text'    => __( 'Enlarge', 'a11y-widget' ),
						'viewer_normal_text'   => __( 'Reduce', 'a11y-widget' ),
						'viewer_detach_text'   => __( 'Detach', 'a11y-widget' ),
						'mode_contracted'      => __( 'Contracted braille', 'a11y-widget' ),
						'mode_uncontracted'    => __( 'Uncontracted Braille', 'a11y-widget' ),
						'compact_label'        => __( 'Braille details', 'a11y-widget' ),
					),
				),
				array(
					'slug'       => 'braille-decontracte',
					'label'      => __( 'Uncontracted Braille (visual demo)', 'a11y-widget' ),
					'aria_label' => __( 'Activate the uncontracted visual Braille demonstration', 'a11y-widget' ),
					'template'   => 'braille-translator',
					'settings'   => array(
						'mode'                 => 'uncontracted',
						'selection_label'      => __( 'Selected text', 'a11y-widget' ),
						'selection_empty'      => __( 'No selection', 'a11y-widget' ),
						'selection_hint'       => __( 'Select text on the page.', 'a11y-widget' ),
						'selection_missing'    => __( 'No text is selected at the moment.', 'a11y-widget' ),
						'selection_truncated'  => __( 'Only the first 600 characters of the selection have been translated.', 'a11y-widget' ),
						'result_label'         => __( 'Result', 'a11y-widget' ),
						'result_empty'         => __( 'No results', 'a11y-widget' ),
						'result_aria'          => __( 'Visual transcription in uncontracted braille', 'a11y-widget' ),
						'live_label'           => __( 'Announcement of the visual uncontracted braille result', 'a11y-widget' ),
						'sr_result_prefix'     => __( 'Visual transcription of uncontracted braille:', 'a11y-widget' ),
						'sr_result_cleared'    => __( 'Uncontracted braille transcription erased.', 'a11y-widget' ),
						'viewer_title'         => __( 'MOBLS Braille Viewer', 'a11y-widget' ),
						'viewer_aria'          => __( 'Visual example of uncontracted braille viewer', 'a11y-widget' ),
						'viewer_example'       => __( 'Show the MOBLS braille viewer on startup', 'a11y-widget' ),
						'viewer_mode_label'    => __( 'Mode displayed', 'a11y-widget' ),
						'viewer_mode_value'    => __( 'Uncontracted Braille', 'a11y-widget' ),
						'viewer_startup_label' => __( 'Show Braille viewer on startup', 'a11y-widget' ),
						'viewer_follow_label'  => __( 'Follow the selection to a cell', 'a11y-widget' ),
						'viewer_copy_label'    => __( 'Copy braille transcription', 'a11y-widget' ),
						'viewer_copied_label'  => __( 'Braille transcription copied.', 'a11y-widget' ),
						'viewer_large_label'   => __( 'Enlarge braille dots', 'a11y-widget' ),
						'viewer_normal_label'  => __( 'Reduce braille dots', 'a11y-widget' ),
						'viewer_detach_label'  => __( 'Detach the Braille Viewer', 'a11y-widget' ),
						'viewer_close_label'   => __( 'Close Detached Braille Viewer', 'a11y-widget' ),
						'viewer_copy_text'     => __( 'Copy', 'a11y-widget' ),
						'viewer_large_text'    => __( 'Enlarge', 'a11y-widget' ),
						'viewer_normal_text'   => __( 'Reduce', 'a11y-widget' ),
						'viewer_detach_text'   => __( 'Detach', 'a11y-widget' ),
						'mode_contracted'      => __( 'Contracted braille', 'a11y-widget' ),
						'mode_uncontracted'    => __( 'Uncontracted Braille', 'a11y-widget' ),
						'compact_label'        => __( 'Braille details', 'a11y-widget' ),
					),
				),
			),
		),
		array(
			'slug'     => 'audition',
			'title'    => __( 'Audio playback', 'a11y-widget' ),
			'icon'     => 'ear',
			'children' => array(
				array(
					'slug'       => 'audition-text-to-speech',
					'label'      => __( 'Read aloud', 'a11y-widget' ),
					'hint'       => __( 'Comfort reading: does not replace a screen reader.', 'a11y-widget' ),
					'aria_label' => __( 'Enable comfort reading aloud', 'a11y-widget' ),
					'template'   => 'text-to-speech',
					'settings'   => array(
						'intro'                => __( 'Comfort reading to listen to selected text or the main content of the page. Not a replacement for a screen reader.', 'a11y-widget' ),
						'mode_label'           => __( 'Reading mode', 'a11y-widget' ),
						'mode_hint'            => __( '“Selection” reads only the highlighted text. “Full Page” reads all main content.', 'a11y-widget' ),
						'mode_selection'       => __( 'Selection', 'a11y-widget' ),
						'mode_page'            => __( 'Full page', 'a11y-widget' ),
						'controls_label'       => __( 'Controls', 'a11y-widget' ),
						'play_label'           => __( 'Read', 'a11y-widget' ),
						'pause_label'          => __( 'Pause', 'a11y-widget' ),
						'resume_label'         => __( 'Resume', 'a11y-widget' ),
						'stop_label'           => __( 'Stop', 'a11y-widget' ),
						'status_ready'         => __( 'Ready to read', 'a11y-widget' ),
						'status_selection'     => __( 'Select some text then press “Read”.', 'a11y-widget' ),
						'status_page'          => __( 'Ready to read the whole page.', 'a11y-widget' ),
						'status_playing'       => __( 'Now reading…', 'a11y-widget' ),
						'status_paused'        => __( 'Playback paused', 'a11y-widget' ),
						'status_stopped'       => __( 'Playback stopped', 'a11y-widget' ),
						'status_finished'      => __( 'Reading finished', 'a11y-widget' ),
						'status_error'         => __( 'Reading error', 'a11y-widget' ),
						'volume_label'         => __( 'Volume', 'a11y-widget' ),
						'volume_decrease'      => __( 'Decrease the volume', 'a11y-widget' ),
						'volume_increase'      => __( 'Increase volume', 'a11y-widget' ),
						'rate_label'           => __( 'Reading speed', 'a11y-widget' ),
						'rate_normal'          => __( 'Normal (1×)', 'a11y-widget' ),
						'rate_hint'            => __( '0.5x = slow • 1x = normal • 2x = fast', 'a11y-widget' ),
						'rate_decrease'        => __( 'Decrease reading speed', 'a11y-widget' ),
						'rate_increase'        => __( 'Increase reading speed', 'a11y-widget' ),
						'voice_label'          => __( 'Voice', 'a11y-widget' ),
						'voice_hint'           => __( 'Voices depend on the browser and system. A remote voice may send the text to an external speech service.', 'a11y-widget' ),
						'voice_default'        => __( 'Browser voice (auto)', 'a11y-widget' ),
						'voice_auto'           => __( 'Browser voice (auto)', 'a11y-widget' ),
						'voice_loading'        => __( 'Loading voices…', 'a11y-widget' ),
						'voice_local_label'    => __( 'local voice', 'a11y-widget' ),
						'voice_remote_label'   => __( 'remote voice', 'a11y-widget' ),
						'info_tip'             => '',
						'info_shortcuts'       => '',
						'error_no_text'        => __( 'No text to read at the moment.', 'a11y-widget' ),
						'error_not_allowed'    => __( 'The browser or system blocked speech playback.', 'a11y-widget' ),
						'error_audio'          => __( 'Audio output is unavailable or busy.', 'a11y-widget' ),
						'error_network'        => __( 'The voice service could not be reached.', 'a11y-widget' ),
						'error_voice'          => __( 'The selected voice is no longer available.', 'a11y-widget' ),
						'error_language'       => __( 'No voice is available for this language.', 'a11y-widget' ),
						'error_text_too_long'  => __( 'The text is too long for this voice.', 'a11y-widget' ),
						'tracking_hint'        => __( 'The current word is highlighted when timing is available; otherwise the current phrase is shown.', 'a11y-widget' ),
						'tracking_unavailable' => __( 'Visual tracking is not available in this browser.', 'a11y-widget' ),
						'unsupported'          => __( 'Text-to-speech is not available on this browser.', 'a11y-widget' ),
						'announce_enabled'     => __( 'Audio playback enabled', 'a11y-widget' ),
						'announce_disabled'    => __( 'Audio playback disabled', 'a11y-widget' ),
						'announce_started'     => __( 'Reading started', 'a11y-widget' ),
						'announce_paused'      => __( 'Playback paused', 'a11y-widget' ),
						'announce_resumed'     => __( 'Playback resumed', 'a11y-widget' ),
						'announce_stopped'     => __( 'Playback stopped', 'a11y-widget' ),
						'announce_finished'    => __( 'Reading finished', 'a11y-widget' ),
						'announce_voice'       => __( 'Voice changed', 'a11y-widget' ),
						'compact_label'        => __( 'Audio playback controls', 'a11y-widget' ),
					),
				),
			),
		),
	);
}

/**
 * Retrieve the SVG markup for a named icon.
 *
 * Icon paths are adapted from the Lucide icon set (https://lucide.dev),
 * primarily under ISC with Feather-derived icons under MIT. See
 * THIRD_PARTY_LICENSES.txt for the complete notices.
 *
 * @param string $icon_key Registered icon identifier.
 * @param array  $args     Optional arguments. Supports `class` for custom classes.
 *
 * @return string
 */
function a11y_widget_get_icon_markup( $icon_key, $args = array() ) {
	$icon_key = sanitize_key( $icon_key );

	if ( '' === $icon_key ) {
		return '';
	}

	$icons = array(
		'eye'                => array(
			'viewBox'  => '0 0 24 24',
			'elements' => array(
				array(
					'type' => 'path',
					'd'    => 'M2 12s4.5-6 10-6 10 6 10 6-4.5 6-10 6S2 12 2 12Z',
				),
				array(
					'type' => 'circle',
					'cx'   => '12',
					'cy'   => '12',
					'r'    => '3',
				),
			),
		),
		'sun'                => array(
			'viewBox'  => '0 0 24 24',
			'elements' => array(
				array(
					'type' => 'circle',
					'cx'   => '12',
					'cy'   => '12',
					'r'    => '4',
				),
				array(
					'type' => 'path',
					'd'    => 'M12 2v2',
				),
				array(
					'type' => 'path',
					'd'    => 'M12 20v2',
				),
				array(
					'type' => 'path',
					'd'    => 'M4.93 4.93L6.34 6.34',
				),
				array(
					'type' => 'path',
					'd'    => 'M17.66 17.66L19.07 19.07',
				),
				array(
					'type' => 'path',
					'd'    => 'M2 12h2',
				),
				array(
					'type' => 'path',
					'd'    => 'M20 12h2',
				),
				array(
					'type' => 'path',
					'd'    => 'M4.93 19.07L6.34 17.66',
				),
				array(
					'type' => 'path',
					'd'    => 'M17.66 6.34L19.07 4.93',
				),
			),
		),
		'book-open'          => array(
			'viewBox'  => '0 0 24 24',
			'elements' => array(
				array(
					'type' => 'path',
					'd'    => 'M12 7v14',
				),
				array(
					'type' => 'path',
					'd'    => 'M3 18a1 1 0 0 1 -1 -1V4a1 1 0 0 1 1 -1h5a4 4 0 0 1 4 4v14a4 4 0 0 0 -4 -4H3Z',
				),
				array(
					'type' => 'path',
					'd'    => 'M21 18a1 1 0 0 0 1 -1V4a1 1 0 0 0 -1 -1h-5a4 4 0 0 0 -4 4',
				),
			),
		),
		'sliders-horizontal' => array(
			'viewBox'  => '0 0 24 24',
			'elements' => array(
				array(
					'type' => 'path',
					'd'    => 'M21 4h-7',
				),
				array(
					'type' => 'path',
					'd'    => 'M10 4H3',
				),
				array(
					'type' => 'circle',
					'cx'   => '12',
					'cy'   => '4',
					'r'    => '2',
				),
				array(
					'type' => 'path',
					'd'    => 'M21 12h-9',
				),
				array(
					'type' => 'path',
					'd'    => 'M8 12H3',
				),
				array(
					'type' => 'circle',
					'cx'   => '10',
					'cy'   => '12',
					'r'    => '2',
				),
				array(
					'type' => 'path',
					'd'    => 'M21 20h-5',
				),
				array(
					'type' => 'path',
					'd'    => 'M12 20H3',
				),
				array(
					'type' => 'circle',
					'cx'   => '14',
					'cy'   => '20',
					'r'    => '2',
				),
			),
		),
		'braille'            => array(
			'viewBox'  => '0 0 24 24',
			'elements' => array(
				array(
					'type' => 'circle',
					'cx'   => '7',
					'cy'   => '7',
					'r'    => '1.4',
				),
				array(
					'type' => 'circle',
					'cx'   => '7',
					'cy'   => '12',
					'r'    => '1.4',
				),
				array(
					'type' => 'circle',
					'cx'   => '7',
					'cy'   => '17',
					'r'    => '1.4',
				),
				array(
					'type' => 'circle',
					'cx'   => '17',
					'cy'   => '7',
					'r'    => '1.4',
				),
				array(
					'type' => 'circle',
					'cx'   => '17',
					'cy'   => '12',
					'r'    => '1.4',
				),
				array(
					'type' => 'circle',
					'cx'   => '17',
					'cy'   => '17',
					'r'    => '1.4',
				),
			),
		),
		'ear'                => array(
			'viewBox'  => '0 0 24 24',
			'elements' => array(
				array(
					'type' => 'path',
					'd'    => 'M6 10a7 7 0 1 1 13 3.6a10 10 0 0 1 -2 2a8 8 0 0 0 -2 3a4.5 4.5 0 0 1 -6.8 1.4',
				),
				array(
					'type' => 'path',
					'd'    => 'M10 10a3 3 0 1 1 5 2.2',
				),
			),
		),
		'message-circle'     => array(
			'viewBox'  => '0 0 24 24',
			'elements' => array(
				array(
					'type' => 'path',
					'd'    => 'M21 11.5a8.4 8.4 0 0 1 -9 8.5a8.7 8.7 0 0 1 -4.2 -1.1L3 20l1.2 -4.1A8.3 8.3 0 0 1 3 11.5a8.5 8.5 0 0 1 18 0Z',
				),
			),
		),
		'info'               => array(
			'viewBox'  => '0 0 24 24',
			'elements' => array(
				array(
					'type' => 'circle',
					'cx'   => '12',
					'cy'   => '12',
					'r'    => '9',
				),
				array(
					'type' => 'path',
					'd'    => 'M12 11v5',
				),
				array(
					'type' => 'path',
					'd'    => 'M12 8h.01',
				),
			),
		),
		'rotate-ccw'         => array(
			'viewBox'  => '0 0 24 24',
			'elements' => array(
				array(
					'type' => 'path',
					'd'    => 'M3 12a9 9 0 1 0 9 -9 9.75 9.75 0 0 0 -6.74 2.74L3 8',
				),
				array(
					'type' => 'path',
					'd'    => 'M3 3v5h5',
				),
			),
		),
		'x'                  => array(
			'viewBox'  => '0 0 24 24',
			'elements' => array(
				array(
					'type' => 'path',
					'd'    => 'M18 6 6 18',
				),
				array(
					'type' => 'path',
					'd'    => 'M6 6l12 12',
				),
			),
		),
		'brain'              => array(
			'viewBox'  => '0 0 24 24',
			'elements' => array(
				array(
					'type' => 'path',
					'd'    => 'M15.5 13a3.5 3.5 0 0 0 -3.5 3.5v1a3.5 3.5 0 0 0 7 0v-1.8',
				),
				array(
					'type' => 'path',
					'd'    => 'M8.5 13a3.5 3.5 0 0 1 3.5 3.5v1a3.5 3.5 0 0 1 -7 0v-1.8',
				),
				array(
					'type' => 'path',
					'd'    => 'M17.5 16a3.5 3.5 0 0 0 0 -7h-.5',
				),
				array(
					'type' => 'path',
					'd'    => 'M19 9.3v-2.8a3.5 3.5 0 0 0 -7 0',
				),
				array(
					'type' => 'path',
					'd'    => 'M6.5 16a3.5 3.5 0 0 1 0 -7h.5',
				),
				array(
					'type' => 'path',
					'd'    => 'M5 9.3v-2.8a3.5 3.5 0 0 1 7 0v10',
				),
			),
		),
		'hand'               => array(
			'viewBox'  => '0 0 24 24',
			'elements' => array(
				array(
					'type' => 'path',
					'd'    => 'M10.05 4.575a1.575 1.575 0 1 0 -3.15 0v3m 3.15 -3v-1.5a1.575 1.575 0 0 1 3.15 0v1.5m -3.15 0 .075 5.925m 3.075 .75V4.575m0 0a1.575 1.575 0 0 1 3.15 0V15M6.9 7.575a1.575 1.575 0 1 0 -3.15 0v8.175a6.75 6.75 0 0 0 6.75 6.75h2.018a5.25 5.25 0 0 0 3.712 -1.538l1.732 -1.732a5.25 5.25 0 0 0 1.538 -3.712l.003 -2.024a.668 .668 0 0 1 .198 -.471 1.575 1.575 0 1 0 -2.228 -2.228 3.818 3.818 0 0 0 -1.12 2.687M6.9 7.575V12m6.27 4.318A4.49 4.49 0 0 1 16.35 15',
				),
			),
		),
		'bolt'               => array(
			'viewBox'  => '0 0 24 24',
			'elements' => array(
				array(
					'type' => 'path',
					'd'    => 'M13 2 4 14h7l-1 8 9-12h-7l1-8Z',
				),
			),
		),
	);

	if ( ! isset( $icons[ $icon_key ] ) ) {
		return '';
	}

	$icon   = $icons[ $icon_key ];
	$class  = '';
	$output = '';

	if ( ! empty( $args['class'] ) ) {
		$classes = is_array( $args['class'] ) ? $args['class'] : preg_split( '/\s+/', (string) $args['class'] );
		$classes = array_map( 'sanitize_html_class', array_filter( (array) $classes ) );
		if ( ! empty( $classes ) ) {
			$class = implode( ' ', $classes );
		}
	}

	ob_start();
	?>
	<svg
		viewBox="<?php echo esc_attr( isset( $icon['viewBox'] ) ? $icon['viewBox'] : '0 0 24 24' ); ?>"
		fill="none"
		stroke="currentColor"
		stroke-width="1.8"
		stroke-linecap="round"
		stroke-linejoin="round"
		focusable="false"
		aria-hidden="true"
		<?php
		if ( '' !== $class ) :
			?>
			class="<?php echo esc_attr( $class ); ?>"<?php endif; ?>
	>
		<?php
		foreach ( $icon['elements'] as $element ) :
			$type = isset( $element['type'] ) ? $element['type'] : '';

			if ( 'path' === $type && ! empty( $element['d'] ) ) :
				?>
				<path d="<?php echo esc_attr( $element['d'] ); ?>" />
				<?php
			elseif ( 'circle' === $type && isset( $element['cx'], $element['cy'], $element['r'] ) ) :
				?>
				<circle cx="<?php echo esc_attr( $element['cx'] ); ?>" cy="<?php echo esc_attr( $element['cy'] ); ?>" r="<?php echo esc_attr( $element['r'] ); ?>" />
				<?php
			endif;
		endforeach;
		?>
	</svg>
	<?php
	$output = ob_get_clean();

	return trim( $output );
}

/**
 * Normalize nested children for a feature definition.
 *
 * @param array $feature Feature data.
 *
 * @return array
 */
function a11y_widget_normalize_nested_children( $feature ) {
	if ( ! is_array( $feature ) ) {
		return array();
	}

	if ( empty( $feature['children'] ) || ! is_array( $feature['children'] ) ) {
		if ( isset( $feature['children'] ) && ! is_array( $feature['children'] ) ) {
			unset( $feature['children'] );
		}

		return $feature;
	}

	$normalized_children = array();

	foreach ( $feature['children'] as $child ) {
		if ( ! is_array( $child ) || empty( $child['slug'] ) ) {
			continue;
		}

		$child_slug = sanitize_key( $child['slug'] );

		if ( '' === $child_slug ) {
			continue;
		}

		$child['slug']         = $child_slug;
		$normalized_children[] = a11y_widget_normalize_nested_children( $child );
	}

	$feature['children'] = $normalized_children;

	return $feature;
}

/**
 * Remove hint text from placeholder features, including nested children.
 *
 * A feature is considered a placeholder when it explicitly sets the
 * `placeholder` flag or when it originates from the Markdown directory and
 * does not define a custom template. These entries are meant to be wiring
 * stubs, so their descriptive text should remain hidden in the interface.
 *
 * @param array $feature Feature data.
 *
 * @return array
 */
function a11y_widget_strip_placeholder_hint_from_feature( $feature ) {
	if ( ! is_array( $feature ) ) {
		return $feature;
	}

	$has_placeholder_flag    = ! empty( $feature['placeholder'] );
	$has_markdown_origin     = isset( $feature['source'] );
	$defines_custom_template = isset( $feature['template'] ) && '' !== $feature['template'];

	if ( $has_placeholder_flag || ( $has_markdown_origin && ! $defines_custom_template ) ) {
		$feature['hint'] = '';
	}

	if ( ! empty( $feature['children'] ) && is_array( $feature['children'] ) ) {
		foreach ( $feature['children'] as $index => $child_feature ) {
			$feature['children'][ $index ] = a11y_widget_strip_placeholder_hint_from_feature( $child_feature );
		}
	}

	return $feature;
}

/**
 * Strip hint text from placeholder features within a collection of sections.
 *
 * @param array $sections Sections with their features.
 *
 * @return array
 */
function a11y_widget_strip_placeholder_hints( $sections ) {
	if ( empty( $sections ) || ! is_array( $sections ) ) {
		return $sections;
	}

	foreach ( $sections as $section_index => $section ) {
		if ( empty( $section['children'] ) || ! is_array( $section['children'] ) ) {
			continue;
		}

		foreach ( $section['children'] as $feature_index => $feature ) {
			$section['children'][ $feature_index ] = a11y_widget_strip_placeholder_hint_from_feature( $feature );
		}

		$sections[ $section_index ] = $section;
	}

	return $sections;
}

/**
 * Remove sections with no visible feature.
 *
 * @param array $sections Sections with children.
 *
 * @return array
 */
function a11y_widget_remove_empty_sections( $sections ) {
	if ( empty( $sections ) || ! is_array( $sections ) ) {
		return array();
	}

	$filtered = array();

	foreach ( $sections as $section ) {
		if ( empty( $section['children'] ) || ! is_array( $section['children'] ) ) {
			continue;
		}

		$filtered[] = $section;
	}

	return $filtered;
}

/**
 * Reclassify the default feature model into clearer user-facing categories.
 *
 * Existing feature slugs stay stable so stored preferences, disabled-feature
 * settings and shortcuts keep working across the new information architecture.
 *
 * @param array $sections Sections with children.
 *
 * @return array
 */
function a11y_widget_apply_phase2_section_model( $sections ) {
	if ( empty( $sections ) || ! is_array( $sections ) ) {
		return $sections;
	}

	$feature_map       = array();
	$feature_section   = array();
	$section_map       = array();
	$section_order     = array();
	$section_icon_map  = array();
	$section_title_map = array();

	foreach ( $sections as $section ) {
		if ( empty( $section['slug'] ) ) {
			continue;
		}

		$section_slug = sanitize_title( $section['slug'] );

		if ( '' === $section_slug ) {
			continue;
		}

		if ( ! isset( $section_map[ $section_slug ] ) ) {
			$section_map[ $section_slug ]       = $section;
			$section_order[]                    = $section_slug;
			$section_icon_map[ $section_slug ]  = isset( $section['icon'] ) ? sanitize_key( $section['icon'] ) : '';
			$section_title_map[ $section_slug ] = isset( $section['title'] ) ? $section['title'] : '';
		}

		if ( empty( $section['children'] ) || ! is_array( $section['children'] ) ) {
			continue;
		}

		foreach ( $section['children'] as $feature ) {
			if ( empty( $feature['slug'] ) ) {
				continue;
			}

			$feature_slug = sanitize_key( $feature['slug'] );

			if ( '' === $feature_slug || isset( $feature_map[ $feature_slug ] ) ) {
				continue;
			}

			$feature['slug']                  = $feature_slug;
			$feature_map[ $feature_slug ]     = $feature;
			$feature_section[ $feature_slug ] = $section_slug;
		}
	}

	$statement_options           = function_exists( 'a11y_widget_get_accessibility_statement_options' )
		? a11y_widget_get_accessibility_statement_options()
		: array();
	$statement_status_choices    = function_exists( 'a11y_widget_get_accessibility_statement_status_choices' )
		? a11y_widget_get_accessibility_statement_status_choices()
		: array();
	$statement_status            = isset( $statement_options['audit_status'] )
		? sanitize_key( (string) $statement_options['audit_status'] )
		: 'not_assessed';
	$statement_status_label      = isset( $statement_status_choices[ $statement_status ] )
		? $statement_status_choices[ $statement_status ]
		: __( 'Not rated', 'a11y-widget' );
	$feedback_collection_enabled = function_exists( 'a11y_widget_feedback_collection_enabled' )
		? a11y_widget_feedback_collection_enabled()
		: false;

	$phase2_features = array(
		'profils-recommandes'             => array(
			'slug'       => 'profils-recommandes',
			'label'      => __( 'Starting points', 'a11y-widget' ),
			'hint'       => __( 'Choose a quick profile, then adjust the settings one by one.', 'a11y-widget' ),
			'aria_label' => __( 'Choose a settings profile', 'a11y-widget' ),
			'template'   => 'profile-presets',
			'settings'   => array(
				'intro'                                   => __( 'Choose a starting point, then adjust the settings one by one. A profile does not replace a user choice or a diagnosis.', 'a11y-widget' ),
				'profile_reading_label'                   => __( 'Comfortable reading', 'a11y-widget' ),
				'profile_reading_hint'                    => __( 'Reading guide, spacing, patterns and comfort audio playback.', 'a11y-widget' ),
				'profile_visual_label'                    => __( 'Enhanced contrast', 'a11y-widget' ),
				'profile_visual_hint'                     => __( 'Brightness, contrast and visual attenuation as a starting point.', 'a11y-widget' ),
				'profile_focus_label'                     => __( 'Concentration', 'a11y-widget' ),
				'profile_focus_hint'                      => __( 'Fewer distractions and help to follow the text.', 'a11y-widget' ),
				'profile_text_label'                      => __( 'Text only', 'a11y-widget' ),
				'profile_text_hint'                       => __( 'Page centered on the text, with images and media hidden.', 'a11y-widget' ),
				'profile_motor_label'                     => __( 'Easier navigation', 'a11y-widget' ),
				'profile_motor_hint'                      => __( 'More visible buttons and a stronger cursor.', 'a11y-widget' ),
				'profile_safety_label'                    => __( 'Visual safety', 'a11y-widget' ),
				'profile_safety_hint'                     => __( 'Reduced animations, automatic videos and potential visual triggers.', 'a11y-widget' ),
				'apply_label'                             => __( 'Apply', 'a11y-widget' ),
				'active_profile_label'                    => __( 'Profile applied', 'a11y-widget' ),
				'partial_profile_label'                   => __( 'Partially active profile', 'a11y-widget' ),
				'active_badge_label'                      => __( 'Active', 'a11y-widget' ),
				'partial_badge_label'                     => __( 'Partial', 'a11y-widget' ),
				'clear_label'                             => __( 'Deactivate this profile', 'a11y-widget' ),
				'applied_status'                          => __( 'Profile applied.', 'a11y-widget' ),
				'cleared_status'                          => __( 'Profile disabled.', 'a11y-widget' ),
				'last_profile_label'                      => __( 'Last profile applied', 'a11y-widget' ),
				'live_region_label'                       => __( 'Settings profile notifications', 'a11y-widget' ),
				'system_preview_label'                    => __( 'See system suggestions', 'a11y-widget' ),
				'system_observations_title'               => __( 'Preferences already supported', 'a11y-widget' ),
				'system_actions_title'                    => __( 'Applicable suggestions', 'a11y-widget' ),
				'system_forced_colors_label'              => __( 'Forced contrast mode is already respected without adding a filter.', 'a11y-widget' ),
				'system_color_scheme_dark_label'          => __( 'The system prefers a dark interface. No page filters are applied automatically.', 'a11y-widget' ),
				'system_color_scheme_light_label'         => __( 'The system prefers a light interface. No page filters are applied automatically.', 'a11y-widget' ),
				'system_color_scheme_no_preference_label' => __( 'The system does not indicate any theme preferences.', 'a11y-widget' ),
				'system_color_scheme_unsupported_label'   => __( 'Theme preference is not available in this browser.', 'a11y-widget' ),
				'system_contrast_less_label'              => __( 'The system prefers reduced contrast. The suggestion below can apply it.', 'a11y-widget' ),
				'system_contrast_custom_label'            => __( 'The system uses a custom contrast, kept without any extra filter.', 'a11y-widget' ),
				'system_reduce_motion_label'              => __( 'Reduce animations and page movements.', 'a11y-widget' ),
				'system_increase_contrast_label'          => __( 'Increase contrast if no manual visual adjustment is active.', 'a11y-widget' ),
				'system_decrease_contrast_label'          => __( 'Reduce contrast if no manual visual adjustment is active.', 'a11y-widget' ),
				'system_apply_label'                      => __( 'Apply these suggestions', 'a11y-widget' ),
				'system_applied_status'                   => __( 'System suggestions have been applied. You can still adjust each setting.', 'a11y-widget' ),
				'system_error_status'                     => __( 'The suggestions could not be applied. Your previous settings were restored.', 'a11y-widget' ),
				'profiles'                                => function_exists( 'a11y_widget_get_enabled_profile_presets' ) ? a11y_widget_get_enabled_profile_presets() : array(),
			),
		),
		'feedback-utilisateur'            => array(
			'slug'       => 'feedback-utilisateur',
			'label'      => __( 'User feedback entry', 'a11y-widget' ),
			'hint'       => __( 'Send feedback to the site team when collection is enabled.', 'a11y-widget' ),
			'aria_label' => __( 'Give feedback on widget settings', 'a11y-widget' ),
			'template'   => 'user-feedback',
			'settings'   => array(
				'intro'               => __( 'This feedback is transmitted to the WordPress administration of the site to help the team improve the module.', 'a11y-widget' ),
				'rating_label'        => __( 'Does this setting help you?', 'a11y-widget' ),
				'rating_yes'          => __( 'Yes', 'a11y-widget' ),
				'rating_partial'      => __( 'Partially', 'a11y-widget' ),
				'rating_no'           => __( 'No', 'a11y-widget' ),
				'comment_label'       => __( 'Comment', 'a11y-widget' ),
				'comment_placeholder' => __( 'E.g. the contrast helps, but the images are still distracting.', 'a11y-widget' ),
				'save_label'          => __( 'Send', 'a11y-widget' ),
				'clear_label'         => __( 'Clear', 'a11y-widget' ),
				'sending_status'      => __( 'Sending feedback…', 'a11y-widget' ),
				'saved_status'        => __( 'Thank you, your feedback has been sent.', 'a11y-widget' ),
				'cleared_status'      => __( 'Feedback cleared.', 'a11y-widget' ),
				'submit_error_status' => __( 'Unable to send your feedback at the moment.', 'a11y-widget' ),
				'empty_status'        => __( 'Choose a response before sending.', 'a11y-widget' ),
				'consent_status'      => __( 'Confirm that you agree to send this feedback before continuing.', 'a11y-widget' ),
				'consent_label'       => __( 'I agree to send this feedback to the site team.', 'a11y-widget' ),
				'privacy_note'        => __( 'Feedback is stored in WordPress with the page concerned and the active settings. This module does not record your IP address.', 'a11y-widget' ),
				'submit_endpoint'     => admin_url( 'admin-ajax.php' ),
				'submit_action'       => 'a11y_widget_submit_feedback',
				'submit_nonce'        => wp_create_nonce( 'a11y_widget_submit_feedback' ),
				'live_region_label'   => __( 'User feedback notifications', 'a11y-widget' ),
			),
		),
		'lecture-texte-seul'              => array(
			'slug'       => 'lecture-texte-seul',
			'label'      => __( 'Text only mode', 'a11y-widget' ),
			'hint'       => __( 'Centers text and offers a local reveal control for each hidden visual without changing the source content.', 'a11y-widget' ),
			'aria_label' => __( 'Enable text-only mode', 'a11y-widget' ),
			'template'   => 'reader-view-toggle',
			'settings'   => array(
				'reveal_label'        => __( 'Show hidden visual: {label}', 'a11y-widget' ),
				'hide_label'          => __( 'Hide visual again: {label}', 'a11y-widget' ),
				'hidden_summary'      => __( 'A visual is hidden in this reading view.', 'a11y-widget' ),
				'unknown_media_label' => __( 'visual content', 'a11y-widget' ),
			),
		),
		'lecture-structure-page'          => array(
			'slug'       => 'lecture-structure-page',
			'label'      => __( 'Page structure', 'a11y-widget' ),
			'hint'       => __( 'Lists headings and landmarks to help you understand how the page is organized.', 'a11y-widget' ),
			'aria_label' => __( 'Show page structure', 'a11y-widget' ),
			'template'   => 'page-structure',
			'settings'   => array(
				'intro'              => __( 'This view lists the headings and landmarks found on the page. It helps you find your way, but does not replace an HTML structure check.', 'a11y-widget' ),
				'headings_label'     => __( 'Headings', 'a11y-widget' ),
				'landmarks_label'    => __( 'Landmarks', 'a11y-widget' ),
				'refresh_label'      => __( 'Refresh', 'a11y-widget' ),
				'go_label'           => __( 'Go', 'a11y-widget' ),
				'empty_headings'     => __( 'No headings found in the page content.', 'a11y-widget' ),
				'empty_landmarks'    => __( 'No main landmarks found on the page.', 'a11y-widget' ),
				'summary_label'      => __( 'Structure summary', 'a11y-widget' ),
				'heading_level_text' => __( 'Level', 'a11y-widget' ),
				'live_region_label'  => __( 'Page structure notifications', 'a11y-widget' ),
			),
		),
		'lecture-masquer-images'          => array(
			'slug'       => 'lecture-masquer-images',
			'label'      => __( 'Hide images', 'a11y-widget' ),
			'hint'       => __( 'Temporarily hides non-interactive images and videos, with a local reveal control for every hidden visual.', 'a11y-widget' ),
			'aria_label' => __( 'Hide page images', 'a11y-widget' ),
			'template'   => 'reader-view-toggle',
			'settings'   => array(
				'reveal_label'        => __( 'Show hidden visual: {label}', 'a11y-widget' ),
				'hide_label'          => __( 'Hide visual again: {label}', 'a11y-widget' ),
				'hidden_summary'      => __( 'A visual is hidden in this reading view.', 'a11y-widget' ),
				'unknown_media_label' => __( 'visual content', 'a11y-widget' ),
			),
		),
		'cognitif-dictionnaire-glossaire' => array(
			'slug'       => 'cognitif-dictionnaire-glossaire',
			'label'      => __( 'Dictionary/glossary', 'a11y-widget' ),
			'hint'       => __( 'Explains common terms and abbreviations on the page, without external service.', 'a11y-widget' ),
			'aria_label' => __( 'Open dictionary and glossary', 'a11y-widget' ),
			'template'   => 'dictionary-glossary',
			'settings'   => array(
				'intro'               => __( 'The glossary uses built-in definitions and abbreviations or definitions found on the page. No external request is sent.', 'a11y-widget' ),
				'search_label'        => __( 'Term to search', 'a11y-widget' ),
				'search_placeholder'  => __( 'E.g. RGAA, ARIA, focus…', 'a11y-widget' ),
				'selection_label'     => __( 'Use selection', 'a11y-widget' ),
				'clear_label'         => __( 'Clear', 'a11y-widget' ),
				'builtin_label'       => __( 'Built-in glossary', 'a11y-widget' ),
				'page_label'          => __( 'Terms found on the page', 'a11y-widget' ),
				'empty_label'         => __( 'No matching terms yet.', 'a11y-widget' ),
				'no_selection_status' => __( 'Select a word on the page, then try again.', 'a11y-widget' ),
				'results_status'      => __( 'Glossary results updated.', 'a11y-widget' ),
				'live_region_label'   => __( 'Dictionary and glossary notifications', 'a11y-widget' ),
				'glossary_entries'    => array(
					array(
						'term'       => __( 'RGAA', 'a11y-widget' ),
						'aliases'    => array( __( 'general accessibility improvement framework', 'a11y-widget' ) ),
						'definition' => __( 'French framework which describes how to check the digital accessibility of a site or service.', 'a11y-widget' ),
					),
					array(
						'term'       => __( 'WCAG', 'a11y-widget' ),
						'aliases'    => array( __( 'web content accessibility guidelines', 'a11y-widget' ) ),
						'definition' => __( 'W3C international rules which serve as the basis for numerous standards, including the RGAA.', 'a11y-widget' ),
					),
					array(
						'term'       => __( 'ARIA', 'a11y-widget' ),
						'aliases'    => array( __( 'wai aria', 'a11y-widget' ), __( 'aria role', 'a11y-widget' ) ),
						'definition' => __( 'Attributes that complement HTML semantics when a custom component needs them.', 'a11y-widget' ),
					),
					array(
						'term'       => __( 'Screen reader', 'a11y-widget' ),
						'aliases'    => array( __( 'screen reader', 'a11y-widget' ) ),
						'definition' => __( 'Assistive technology that renders structure, roles, states and content.', 'a11y-widget' ),
					),
					array(
						'term'       => __( 'Focus', 'a11y-widget' ),
						'aliases'    => array( __( 'keyboard focus', 'a11y-widget' ) ),
						'definition' => __( 'Active keyboard location on the page, visible and moved in a consistent order.', 'a11y-widget' ),
					),
					array(
						'term'       => __( 'Landmark', 'a11y-widget' ),
						'aliases'    => array( __( 'landmark', 'a11y-widget' ), __( 'region', 'a11y-widget' ) ),
						'definition' => __( 'Main area of the page, for example navigation, main content or footer.', 'a11y-widget' ),
					),
					array(
						'term'       => __( 'Alternative text', 'a11y-widget' ),
						'aliases'    => array( __( 'alt', 'a11y-widget' ), __( 'textual alternative', 'a11y-widget' ) ),
						'definition' => __( 'Text that replaces an image when it cannot be viewed or loaded.', 'a11y-widget' ),
					),
					array(
						'term'       => __( 'Contrast', 'a11y-widget' ),
						'aliases'    => array( __( 'contrast ratio', 'a11y-widget' ) ),
						'definition' => __( 'Difference in brightness between text and its background.', 'a11y-widget' ),
					),
					array(
						'term'       => __( 'TTS', 'a11y-widget' ),
						'aliases'    => array( __( 'text to speech', 'a11y-widget' ), __( 'speech synthesis', 'a11y-widget' ), __( 'audio playback', 'a11y-widget' ) ),
						'definition' => __( 'Comfort read-aloud that does not replace a screen reader.', 'a11y-widget' ),
					),
					array(
						'term'       => __( 'Braille Unicode', 'a11y-widget' ),
						'aliases'    => array( __( 'visual braille', 'a11y-widget' ) ),
						'definition' => __( 'Braille characters displayed visually, without controlling a hardware braille display.', 'a11y-widget' ),
					),
					array(
						'term'       => __( 'Local storage', 'a11y-widget' ),
						'aliases'    => array( __( 'localStorage', 'a11y-widget' ) ),
						'definition' => __( 'Browser storage retaining preferences on this device.', 'a11y-widget' ),
					),
					array(
						'term'       => __( 'Visual trigger', 'a11y-widget' ),
						'aliases'    => array( __( 'flash', 'a11y-widget' ), __( 'animation', 'a11y-widget' ) ),
						'definition' => __( 'Potentially distracting visual effect, such as flashing or rapid movement.', 'a11y-widget' ),
					),
				),
			),
		),
		'cognitif-reduire-distractions'   => array(
			'slug'       => 'cognitif-reduire-distractions',
			'label'      => __( 'Reduce distractions', 'a11y-widget' ),
			'hint'       => __( 'Emphasizes the main reading surface without fading navigation, forms, status messages, tables or controls.', 'a11y-widget' ),
			'aria_label' => __( 'Enable visual distraction reduction', 'a11y-widget' ),
			'template'   => 'reader-view-toggle',
		),
	);

	if ( ! $feedback_collection_enabled ) {
		unset( $phase2_features['feedback-utilisateur'] );
	}

	if ( ! empty( $statement_options['enabled'] ) && ! empty( $statement_options['declaration_url'] ) ) {
		$phase2_features['declaration-accessibilite'] = array(
			'slug'       => 'declaration-accessibilite',
			'label'      => __( 'Accessibility statement', 'a11y-widget' ),
			'hint'       => __( 'View the published statement and a summary from the administrators, without an audit grid in the widget.', 'a11y-widget' ),
			'aria_label' => __( 'View the site accessibility statement', 'a11y-widget' ),
			'template'   => 'accessibility-statement',
			'settings'   => array(
				'enabled'           => '1',
				'intro'             => __( 'This card links to the public statement. Detailed audit follow-up stays in the site administration.', 'a11y-widget' ),
				'not_configured'    => __( 'The accessibility statement is not yet configured for this site.', 'a11y-widget' ),
				'source_note'       => __( 'The information shown here is declarative. Check it in the official statement.', 'a11y-widget' ),
				'declaration_url'   => isset( $statement_options['declaration_url'] ) ? (string) $statement_options['declaration_url'] : '',
				'audit_url'         => isset( $statement_options['audit_url'] ) ? (string) $statement_options['audit_url'] : '',
				'audit_date'        => isset( $statement_options['audit_date'] ) ? (string) $statement_options['audit_date'] : '',
				'audit_scope'       => isset( $statement_options['audit_scope'] ) ? (string) $statement_options['audit_scope'] : '',
				'audit_status'      => $statement_status,
				'audit_status_text' => $statement_status_label,
				'compliance_rate'   => isset( $statement_options['compliance_rate'] ) ? (string) $statement_options['compliance_rate'] : '',
				'auditor'           => isset( $statement_options['auditor'] ) ? (string) $statement_options['auditor'] : '',
				'notes'             => isset( $statement_options['notes'] ) ? (string) $statement_options['notes'] : '',
				'status_label'      => __( 'Declared status', 'a11y-widget' ),
				'date_label'        => __( 'Audit date', 'a11y-widget' ),
				'scope_label'       => __( 'Scope', 'a11y-widget' ),
				'rate_label'        => __( 'Stated rate', 'a11y-widget' ),
				'auditor_label'     => __( 'Carried out by', 'a11y-widget' ),
				'notes_label'       => __( 'Notes', 'a11y-widget' ),
				'declaration_label' => __( 'Open statement', 'a11y-widget' ),
				'audit_label'       => __( 'Open audit', 'a11y-widget' ),
				'percent_suffix'    => __( '%', 'a11y-widget' ),
			),
		);

		$phase2_features['credits-application'] = array(
			'slug'       => 'credits-application',
			'label'      => __( 'Creators of the application', 'a11y-widget' ),
			'hint'       => __( 'Show the names of the creators of the MOBLS module.', 'a11y-widget' ),
			'aria_label' => __( 'View the creators of the application', 'a11y-widget' ),
			'template'   => 'project-credits',
			'settings'   => array(
				'intro'          => __( 'This module was designed and produced as part of the MOBLS project.', 'a11y-widget' ),
				'credits_label'  => __( 'Creators of the application', 'a11y-widget' ),
				'credits_people' => a11y_widget_get_project_creators(),
				'credits_names'  => implode( ', ', a11y_widget_get_project_creators() ),
			),
		);
	}

	foreach ( $phase2_features as $feature_slug => $feature ) {
		if ( ! isset( $feature_map[ $feature_slug ] ) ) {
			$feature_map[ $feature_slug ]     = $feature;
			$feature_section[ $feature_slug ] = '';
		}
	}

	if ( isset( $feature_map['luminosite-reglages'] ) ) {
		$feature_map['luminosite-reglages']['label'] = __( 'Brightness and contrast', 'a11y-widget' );
		$feature_map['luminosite-reglages']['hint']  = __( 'Night modes, warm tint, contrast, grayscale and fine adjustments.', 'a11y-widget' );
	}

	if ( isset( $feature_map['cognitif-reading-guide'] ) ) {
		$feature_map['cognitif-reading-guide']['label'] = __( 'Reading guide and structure', 'a11y-widget' );
		$feature_map['cognitif-reading-guide']['hint']  = __( 'Reading ruler, automatic table of contents, syllable splitting and focus mode.', 'a11y-widget' );
	}

	if ( isset( $feature_map['cognitif-dyslexie'] ) ) {
		$feature_map['cognitif-dyslexie']['label'] = __( 'Reading layout and highlighting', 'a11y-widget' );
		$feature_map['cognitif-dyslexie']['hint']  = __( 'Customizable font, spacing, patterns, pattern removal and highlighting.', 'a11y-widget' );
	}

	if ( isset( $feature_map['braille-contracte'] ) ) {
		$feature_map['braille-contracte']['label'] = __( 'Contracted visual braille', 'a11y-widget' );
		$feature_map['braille-contracte']['hint']  = __( 'Demonstration in Braille Unicode characters. Does not drive a hardware braille display.', 'a11y-widget' );
	}

	if ( isset( $feature_map['braille-decontracte'] ) ) {
		$feature_map['braille-decontracte']['label'] = __( 'Uncontracted visual braille', 'a11y-widget' );
		$feature_map['braille-decontracte']['hint']  = __( 'Demonstration in Braille Unicode characters. Does not drive a hardware braille display.', 'a11y-widget' );
	}

	$model = array(
		array(
			'slug'     => 'profils',
			'title'    => __( 'Quick profiles', 'a11y-widget' ),
			'icon'     => 'sliders-horizontal',
			'children' => array(
				'profils-recommandes',
			),
		),
		array(
			'slug'     => 'vision',
			'title'    => __( 'Vision', 'a11y-widget' ),
			'icon'     => 'eye',
			'children' => array(
				'vision-daltonisme',
				'luminosite-reglages',
				'vision-migraine',
			),
		),
		array(
			'slug'     => 'lecture',
			'title'    => __( 'Reading', 'a11y-widget' ),
			'icon'     => 'book-open',
			'children' => array(
				'cognitif-reading-guide',
				'lecture-structure-page',
				'cognitif-dyslexie',
				'lecture-texte-seul',
				'lecture-masquer-images',
				'braille-contracte',
				'braille-decontracte',
			),
		),
		array(
			'slug'     => 'cognitif',
			'title'    => __( 'Cognitive', 'a11y-widget' ),
			'icon'     => 'brain',
			'children' => array(
				'cognitif-dictionnaire-glossaire',
				'cognitif-reduire-distractions',
			),
		),
		array(
			'slug'     => 'moteur',
			'title'    => __( 'Motor', 'a11y-widget' ),
			'icon'     => 'hand',
			'children' => array(
				'moteur-boutons',
				'moteur-curseur',
			),
		),
		array(
			'slug'     => 'securite-visuelle',
			'title'    => __( 'Movement', 'a11y-widget' ),
			'icon'     => 'bolt',
			'children' => array(
				'epilepsie-protection',
			),
		),
		array(
			'slug'     => 'audio-video',
			'title'    => __( 'Audio/video', 'a11y-widget' ),
			'icon'     => 'ear',
			'children' => array(
				'audition-text-to-speech',
			),
		),
		array(
			'slug'     => 'retours-informations',
			'title'    => __( 'Feedback and information', 'a11y-widget' ),
			'icon'     => 'message-circle',
			'children' => array(
				'feedback-utilisateur',
				'declaration-accessibilite',
				'credits-application',
			),
		),
	);

	$rebuilt  = array();
	$assigned = array();

	foreach ( $model as $section ) {
		$children = array();

		foreach ( $section['children'] as $feature_slug ) {
			if ( ! isset( $feature_map[ $feature_slug ] ) ) {
				continue;
			}

			$children[]                = $feature_map[ $feature_slug ];
			$assigned[ $feature_slug ] = true;
		}

		if ( ! empty( $children ) ) {
			$section['children'] = $children;
			$rebuilt[]           = $section;
		}
	}

	foreach ( $section_order as $section_slug ) {
		if ( empty( $section_map[ $section_slug ]['children'] ) || ! is_array( $section_map[ $section_slug ]['children'] ) ) {
			continue;
		}

		foreach ( $section_map[ $section_slug ]['children'] as $feature ) {
			if ( empty( $feature['slug'] ) ) {
				continue;
			}

			$feature_slug = sanitize_key( $feature['slug'] );

			if ( '' === $feature_slug || isset( $assigned[ $feature_slug ] ) ) {
				continue;
			}

			$fallback_slug = isset( $feature_section[ $feature_slug ] ) ? $feature_section[ $feature_slug ] : $section_slug;
			$fallback_key  = '';

			foreach ( $rebuilt as $index => $rebuilt_section ) {
				if ( isset( $rebuilt_section['slug'] ) && $fallback_slug === $rebuilt_section['slug'] ) {
					$fallback_key = $index;
					break;
				}
			}

			if ( '' === $fallback_key ) {
				$rebuilt[]    = array(
					'slug'     => $fallback_slug,
					'title'    => isset( $section_title_map[ $fallback_slug ] ) ? $section_title_map[ $fallback_slug ] : $fallback_slug,
					'icon'     => isset( $section_icon_map[ $fallback_slug ] ) ? $section_icon_map[ $fallback_slug ] : '',
					'children' => array(),
				);
				$fallback_key = count( $rebuilt ) - 1;
			}

			$rebuilt[ $fallback_key ]['children'][] = $feature_map[ $feature_slug ];
			$assigned[ $feature_slug ]              = true;
		}
	}

	return $rebuilt;
}

/**
 * Parse Markdown feature files located in the plugin `features/` directory.
 *
 * File format (per line, bullet list):
 *   # Mon titre de section (catégorie niveau 1)
 *   - `slug` **Label** : Hint optionnel (placeholders niveau 2)
 *
 * @return array[] Parsed sections.
 */
function a11y_widget_parse_markdown_sections() {
	static $cache = array();
	$locale       = function_exists( 'get_locale' ) ? (string) get_locale() : 'default';
	$cache_key    = '' !== $locale ? $locale : 'default';

	if ( isset( $cache[ $cache_key ] ) ) {
		return $cache[ $cache_key ];
	}

	$dir = trailingslashit( A11Y_WIDGET_PATH ) . 'features';

	if ( ! is_dir( $dir ) ) {
		return array();
	}

	$files = glob( trailingslashit( $dir ) . '*.md' );
	if ( false === $files || empty( $files ) ) {
		return array();
	}

	sort( $files );

	$sections      = array();
	$section_order = array();

	foreach ( $files as $file ) {
		$lines = file( $file, FILE_IGNORE_NEW_LINES );
		if ( false === $lines ) {
			continue;
		}

		$current_section = null;

		foreach ( $lines as $raw_line ) {
			$line = trim( $raw_line );

			if ( '' === $line ) {
				continue;
			}

			if ( preg_match( '/^#{1,6}\s*(.+)$/u', $line, $matches ) ) {
				$title = wp_strip_all_tags( trim( $matches[1] ) );
				if ( '' === $title ) {
					continue;
				}

				$slug = sanitize_title( $title );
				if ( '' === $slug ) {
					$current_section = null;
					continue;
				}

				if ( ! isset( $sections[ $slug ] ) ) {
					$sections[ $slug ] = array(
						'slug'           => $slug,
						'title'          => $title,
						'children'       => array(),
						'children_order' => array(),
					);
					$section_order[]   = $slug;
				} elseif ( '' === $sections[ $slug ]['title'] ) {
					$sections[ $slug ]['title'] = $title;
				}

				$current_section = $slug;
				continue;
			}

			if ( 0 !== strpos( $line, '-' ) || null === $current_section ) {
				continue;
			}

			if ( preg_match( '/-\s*`([^`]+)`\s*(?:\*\*(.+?)\*\*|([^:]+))?\s*(?::\s*(.+))?$/u', $line, $matches ) ) {
				$slug = sanitize_key( $matches[1] );
				if ( '' === $slug ) {
					continue;
				}

				if ( isset( $sections[ $current_section ]['children'][ $slug ] ) ) {
					continue;
				}

				$raw_label = '';
				if ( ! empty( $matches[2] ) ) {
					$raw_label = $matches[2];
				} elseif ( ! empty( $matches[3] ) ) {
					$raw_label = trim( $matches[3] );
				}

				if ( '' === $raw_label ) {
					$raw_label = $slug;
				}

				$raw_label = wp_strip_all_tags( $raw_label );

				$hint = '';
				if ( isset( $matches[4] ) ) {
					$hint = wp_strip_all_tags( trim( $matches[4] ) );
				}

				$sections[ $current_section ]['children'][ $slug ] = array(
					'slug'       => $slug,
					'label'      => $raw_label,
					'hint'       => $hint,
					// translators: %s is the public label of a widget feature.
					'aria_label' => sprintf( __( 'Enable %s', 'a11y-widget' ), $raw_label ),
					'source'     => basename( $file ),
				);
				$sections[ $current_section ]['children_order'][]  = $slug;
			}
		}
	}

	$ordered_sections = array();
	foreach ( $section_order as $slug ) {
		if ( ! isset( $sections[ $slug ] ) ) {
			continue;
		}

		$section          = $sections[ $slug ];
		$ordered_children = array();
		if ( ! empty( $section['children_order'] ) ) {
			foreach ( $section['children_order'] as $child_slug ) {
				if ( isset( $section['children'][ $child_slug ] ) ) {
					$ordered_children[] = $section['children'][ $child_slug ];
				}
			}
		}

		$section['children'] = $ordered_children;
		unset( $section['children_order'] );

		$ordered_sections[] = $section;
	}

	$cache[ $cache_key ] = $ordered_sections;

	return $cache[ $cache_key ];
}

/**
 * Merge default and Markdown-defined sections without overwriting existing slugs.
 *
 * @return array[]
 */
function a11y_widget_get_sections() {
	$defaults          = a11y_widget_get_default_sections();
	$sections_by_slug  = array();
	$ordered_slugs     = array();
	$child_slug_global = array();

	foreach ( $defaults as $section ) {
		if ( empty( $section['slug'] ) ) {
			continue;
		}

		$slug = sanitize_title( $section['slug'] );
		if ( '' === $slug ) {
			continue;
		}

		if ( ! isset( $sections_by_slug[ $slug ] ) ) {
			$sections_by_slug[ $slug ] = array(
				'slug'           => $slug,
				'title'          => isset( $section['title'] ) ? $section['title'] : '',
				'icon'           => isset( $section['icon'] ) ? sanitize_key( $section['icon'] ) : '',
				'children'       => array(),
				'children_order' => array(),
			);
			$ordered_slugs[]           = $slug;
		} else {
			if ( isset( $section['title'] ) && '' !== $section['title'] && '' === $sections_by_slug[ $slug ]['title'] ) {
				$sections_by_slug[ $slug ]['title'] = $section['title'];
			}

			if ( isset( $section['icon'] ) && '' === $sections_by_slug[ $slug ]['icon'] ) {
				$sections_by_slug[ $slug ]['icon'] = sanitize_key( $section['icon'] );
			}
		}

		$children = array();
		if ( isset( $section['children'] ) && is_array( $section['children'] ) ) {
			$children = $section['children'];
		}

		foreach ( $children as $child ) {
			if ( empty( $child['slug'] ) ) {
				continue;
			}

			$child_slug = sanitize_key( $child['slug'] );
			if ( '' === $child_slug ) {
				continue;
			}

			if ( isset( $sections_by_slug[ $slug ]['children'][ $child_slug ] ) ) {
				continue;
			}

			$child['slug'] = $child_slug;
			$child         = a11y_widget_normalize_nested_children( $child );
			$sections_by_slug[ $slug ]['children'][ $child_slug ] = $child;
			$sections_by_slug[ $slug ]['children_order'][]        = $child_slug;
			$child_slug_global[ $child_slug ]                     = true;
		}
	}

	$extra_sections = a11y_widget_parse_markdown_sections();

	foreach ( $extra_sections as $section ) {
		if ( empty( $section['slug'] ) ) {
			continue;
		}

		$slug = sanitize_title( $section['slug'] );
		if ( '' === $slug ) {
			continue;
		}

		if ( ! isset( $sections_by_slug[ $slug ] ) ) {
			$sections_by_slug[ $slug ] = array(
				'slug'           => $slug,
				'title'          => isset( $section['title'] ) ? $section['title'] : '',
				'icon'           => isset( $section['icon'] ) ? sanitize_key( $section['icon'] ) : '',
				'children'       => array(),
				'children_order' => array(),
			);
			$ordered_slugs[]           = $slug;
		} else {
			if ( '' !== $section['title'] && '' === $sections_by_slug[ $slug ]['title'] ) {
				$sections_by_slug[ $slug ]['title'] = $section['title'];
			}

			if ( isset( $section['icon'] ) && '' === $sections_by_slug[ $slug ]['icon'] ) {
				$sections_by_slug[ $slug ]['icon'] = sanitize_key( $section['icon'] );
			}
		}

		if ( empty( $section['children'] ) ) {
			continue;
		}

		foreach ( $section['children'] as $child ) {
			if ( empty( $child['slug'] ) ) {
				continue;
			}

			$child_slug = sanitize_key( $child['slug'] );
			if ( '' === $child_slug ) {
				continue;
			}

			if ( isset( $child_slug_global[ $child_slug ] ) ) {
				continue;
			}

			if ( isset( $sections_by_slug[ $slug ]['children'][ $child_slug ] ) ) {
				continue;
			}

			$child['slug']                    = $child_slug;
			$child                            = a11y_widget_normalize_nested_children( $child );
			$child_slug_global[ $child_slug ] = true;
			$sections_by_slug[ $slug ]['children'][ $child_slug ] = $child;
			$sections_by_slug[ $slug ]['children_order'][]        = $child_slug;
		}
	}

	$sections = array();
	foreach ( $ordered_slugs as $slug ) {
		if ( ! isset( $sections_by_slug[ $slug ] ) ) {
			continue;
		}

		$section = $sections_by_slug[ $slug ];
		if ( ! isset( $section['title'] ) || ! is_string( $section['title'] ) ) {
			$section['title'] = '';
		}

		$ordered_children = array();
		if ( isset( $section['children_order'] ) && is_array( $section['children_order'] ) ) {
			foreach ( $section['children_order'] as $child_slug ) {
				if ( isset( $section['children'][ $child_slug ] ) ) {
					$ordered_children[] = $section['children'][ $child_slug ];
				}
			}
		}

		$section['children'] = $ordered_children;
		unset( $section['children_order'] );

		$sections[] = $section;
	}

	$sections = a11y_widget_apply_phase2_section_model( $sections );
	$sections = a11y_widget_apply_custom_feature_layout( $sections );
	$sections = a11y_widget_apply_custom_section_order( $sections );
	$sections = a11y_widget_remove_empty_sections( $sections );
	$sections = a11y_widget_strip_placeholder_hints( $sections );

	/**
	 * Filter the final list of sections sent to the template.
	 *
	 * @param array $sections Sections with children.
	 */
	return apply_filters( 'a11y_widget_sections', $sections );
}

/**
 * Apply the administrator-defined feature layout to sections.
 *
 * @param array $sections Sections with their features.
 *
 * @return array
 */
function a11y_widget_apply_custom_feature_layout( $sections ) {
	if ( empty( $sections ) || ! is_array( $sections ) ) {
		return array();
	}

	if ( ! function_exists( 'a11y_widget_get_feature_layout' ) ) {
		return $sections;
	}

	$layout            = a11y_widget_get_feature_layout();
	$subfeature_layout = array();

	if ( function_exists( 'a11y_widget_get_subfeature_layout' ) ) {
		$subfeature_layout = a11y_widget_get_subfeature_layout();
	}

	if ( empty( $layout ) || ! is_array( $layout ) ) {
		return $sections;
	}

	foreach ( $layout as $layout_section_slug => &$layout_children ) {
		if ( ! is_array( $layout_children ) ) {
			continue;
		}

		$layout_children = array_values(
			array_filter(
				$layout_children,
				static function ( $child_slug ) {
					$child_slug = sanitize_key( (string) $child_slug );
					return ! in_array( $child_slug, array( 'feedback-utilisateur', 'declaration-accessibilite', 'credits-application' ), true );
				}
			)
		);
	}
	unset( $layout_children );

	$layout['retours-informations'] = array( 'feedback-utilisateur', 'declaration-accessibilite', 'credits-application' );

	$feature_map = array();

	foreach ( $sections as $section ) {
		if ( empty( $section['children'] ) || ! is_array( $section['children'] ) ) {
			continue;
		}

		foreach ( $section['children'] as $feature ) {
			if ( empty( $feature['slug'] ) ) {
				continue;
			}

			$feature_slug = sanitize_key( $feature['slug'] );

			if ( '' === $feature_slug ) {
				continue;
			}

			$feature['slug']              = $feature_slug;
			$feature_map[ $feature_slug ] = $feature;
		}
	}

	if ( empty( $feature_map ) ) {
		return $sections;
	}

	$assigned            = array();
	$feature_destination = array();

	foreach ( $layout as $section_slug => $child_slugs ) {
		if ( ! is_array( $child_slugs ) ) {
			continue;
		}

		$section_slug = sanitize_title( $section_slug );

		if ( '' === $section_slug ) {
			continue;
		}

		foreach ( $child_slugs as $child_slug ) {
			$child_slug = sanitize_key( $child_slug );

			if ( '' === $child_slug ) {
				continue;
			}

			if ( isset( $feature_destination[ $child_slug ] ) ) {
				continue;
			}

			$feature_destination[ $child_slug ] = $section_slug;
		}
	}

	foreach ( $sections as &$section ) {
		if ( empty( $section['slug'] ) ) {
			continue;
		}

		$section_slug = sanitize_title( $section['slug'] );

		if ( '' === $section_slug ) {
			continue;
		}

		$ordered_children = array();

		if ( isset( $layout[ $section_slug ] ) && is_array( $layout[ $section_slug ] ) ) {
			foreach ( $layout[ $section_slug ] as $child_slug ) {
				$child_slug = sanitize_key( $child_slug );

				if ( '' === $child_slug ) {
					continue;
				}

				if ( isset( $assigned[ $child_slug ] ) || ! isset( $feature_map[ $child_slug ] ) ) {
					continue;
				}

				$feature         = $feature_map[ $child_slug ];
				$feature['slug'] = $child_slug;

				$ordered_children[]      = $feature;
				$assigned[ $child_slug ] = true;
			}
		}

		if ( isset( $section['children'] ) && is_array( $section['children'] ) ) {
			foreach ( $section['children'] as $feature ) {
				if ( empty( $feature['slug'] ) ) {
					continue;
				}

				$child_slug = sanitize_key( $feature['slug'] );

				if ( '' === $child_slug || isset( $assigned[ $child_slug ] ) || ! isset( $feature_map[ $child_slug ] ) ) {
					continue;
				}

				if ( isset( $feature_destination[ $child_slug ] ) && $feature_destination[ $child_slug ] !== $section_slug ) {
					continue;
				}

				$feature['slug']         = $child_slug;
				$ordered_children[]      = $feature;
				$assigned[ $child_slug ] = true;
			}
		}

		$section['children'] = $ordered_children;

		if ( ! empty( $section['children'] ) && ! empty( $subfeature_layout ) ) {
			foreach ( $section['children'] as &$feature ) {
				if ( empty( $feature['slug'] ) || empty( $feature['children'] ) || ! is_array( $feature['children'] ) ) {
					continue;
				}

				$feature_slug = sanitize_key( $feature['slug'] );

				if ( '' === $feature_slug || empty( $subfeature_layout[ $feature_slug ] ) || ! is_array( $subfeature_layout[ $feature_slug ] ) ) {
					continue;
				}

				$ordered_subfeatures  = array();
				$assigned_subfeatures = array();

				foreach ( $subfeature_layout[ $feature_slug ] as $sub_slug ) {
					$sub_slug = sanitize_key( $sub_slug );

					if ( '' === $sub_slug || isset( $assigned_subfeatures[ $sub_slug ] ) ) {
						continue;
					}

					foreach ( $feature['children'] as $child ) {
						if ( empty( $child['slug'] ) ) {
							continue;
						}

						$child_slug = sanitize_key( $child['slug'] );

						if ( '' === $child_slug || $child_slug !== $sub_slug || isset( $assigned_subfeatures[ $child_slug ] ) ) {
							continue;
						}

						$child['slug']                       = $child_slug;
						$ordered_subfeatures[]               = $child;
						$assigned_subfeatures[ $child_slug ] = true;
						break;
					}
				}

				if ( count( $ordered_subfeatures ) !== count( $feature['children'] ) ) {
					foreach ( $feature['children'] as $child ) {
						if ( empty( $child['slug'] ) ) {
							continue;
						}

						$child_slug = sanitize_key( $child['slug'] );

						if ( '' === $child_slug || isset( $assigned_subfeatures[ $child_slug ] ) ) {
							continue;
						}

						$child['slug']                       = $child_slug;
						$ordered_subfeatures[]               = $child;
						$assigned_subfeatures[ $child_slug ] = true;
					}
				}

				$feature['children'] = $ordered_subfeatures;
			}
			unset( $feature );
		}
	}
	unset( $section );

	return $sections;
}

/**
 * Apply the administrator-defined section order.
 *
 * @param array $sections Sections with their features.
 *
 * @return array
 */
function a11y_widget_apply_custom_section_order( $sections ) {
	if ( empty( $sections ) || ! is_array( $sections ) ) {
		return $sections;
	}

	if ( ! function_exists( 'a11y_widget_get_section_order' ) ) {
		return $sections;
	}

	$order = a11y_widget_get_section_order();

	if ( empty( $order ) || ! is_array( $order ) ) {
		return $sections;
	}

	$sections_by_slug = array();

	foreach ( $sections as $section ) {
		if ( empty( $section['slug'] ) ) {
			continue;
		}

		$slug = sanitize_title( $section['slug'] );

		if ( '' === $slug || isset( $sections_by_slug[ $slug ] ) ) {
			continue;
		}

		$section['slug']           = $slug;
		$sections_by_slug[ $slug ] = $section;
	}

	if ( empty( $sections_by_slug ) ) {
		return $sections;
	}

	$ordered = array();

	foreach ( $order as $slug ) {
		$slug = sanitize_title( $slug );

		if ( '' === $slug || ! isset( $sections_by_slug[ $slug ] ) ) {
			continue;
		}

		$ordered[] = $sections_by_slug[ $slug ];
		unset( $sections_by_slug[ $slug ] );
	}

	if ( empty( $ordered ) ) {
		return $sections;
	}

	foreach ( $sections as $section ) {
		if ( empty( $section['slug'] ) ) {
			continue;
		}

		$slug = sanitize_title( $section['slug'] );

		if ( '' === $slug || ! isset( $sections_by_slug[ $slug ] ) ) {
			continue;
		}

		$ordered[] = $sections_by_slug[ $slug ];
		unset( $sections_by_slug[ $slug ] );
	}

	return array_values( $ordered );
}
