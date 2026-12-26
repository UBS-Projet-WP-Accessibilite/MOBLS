<?php
/**
 * Shared public feature metadata helpers.
 *
 * @package A11y_Widget
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Option name helper for the accessibility statement metadata.
 *
 * @return string
 */
function a11y_widget_get_accessibility_statement_option_name() {
	return 'a11y_widget_accessibility_statement';
}

/**
 * Default accessibility statement metadata.
 *
 * @return array<string, mixed>
 */
function a11y_widget_get_accessibility_statement_default() {
	return array(
		'enabled'         => false,
		'declaration_url' => '',
		'audit_url'       => '',
		'audit_date'      => '',
		'audit_scope'     => '',
		'audit_status'    => 'not_assessed',
		'compliance_rate' => '',
		'auditor'         => '',
		'notes'           => '',
	);
}

/**
 * Return the project creators displayed in admin and public credits areas.
 *
 * @return array<int, string>
 */
function a11y_widget_get_project_creators() {
	return array(
		__( 'Amandine Bouteloup', 'a11y-widget' ),
		__( 'Marie Le Bout', 'a11y-widget' ),
		__( 'Noémie Masclef', 'a11y-widget' ),
		__( 'Miranda Oger', 'a11y-widget' ),
		__( 'Gaëlle Sing Ling', 'a11y-widget' ),
	);
}

/**
 * Status labels used by the accessibility statement settings.
 *
 * @return array<string, string>
 */
function a11y_widget_get_accessibility_statement_status_choices() {
	return array(
		'not_assessed'        => __( 'Not rated', 'a11y-widget' ),
		'in_progress'         => __( 'Audit in progress', 'a11y-widget' ),
		'compliant'           => __( 'Fully compliant', 'a11y-widget' ),
		'partially_compliant' => __( 'Partially compliant', 'a11y-widget' ),
		'non_compliant'       => __( 'Non-compliant', 'a11y-widget' ),
	);
}

/**
 * Sanitize accessibility statement metadata.
 *
 * @param mixed $input Raw option value.
 *
 * @return array<string, mixed>
 */
function a11y_widget_sanitize_accessibility_statement_options( $input ) {
	$defaults = a11y_widget_get_accessibility_statement_default();

	if ( ! is_array( $input ) ) {
		$input = array();
	}

	$statuses = a11y_widget_get_accessibility_statement_status_choices();
	$status   = isset( $input['audit_status'] ) ? sanitize_key( (string) $input['audit_status'] ) : $defaults['audit_status'];

	if ( ! isset( $statuses[ $status ] ) ) {
		$status = $defaults['audit_status'];
	}

	$date = isset( $input['audit_date'] ) ? trim( (string) $input['audit_date'] ) : '';

	if ( '' !== $date && ! preg_match( '/^\d{4}-\d{2}-\d{2}$/', $date ) ) {
		$date = '';
	}

	$rate = '';

	if ( isset( $input['compliance_rate'] ) && '' !== trim( (string) $input['compliance_rate'] ) ) {
		$normalized_rate = str_replace( ',', '.', trim( (string) $input['compliance_rate'] ) );

		if ( is_numeric( $normalized_rate ) ) {
			$rate_number = (float) $normalized_rate;
			$rate_number = max( 0, min( 100, $rate_number ) );
			$rate        = rtrim( rtrim( number_format( $rate_number, 1, '.', '' ), '0' ), '.' );
		}
	}

	return array(
		'enabled'         => ! empty( $input['enabled'] ),
		'declaration_url' => isset( $input['declaration_url'] ) ? esc_url_raw( (string) $input['declaration_url'] ) : '',
		'audit_url'       => isset( $input['audit_url'] ) ? esc_url_raw( (string) $input['audit_url'] ) : '',
		'audit_date'      => $date,
		'audit_scope'     => isset( $input['audit_scope'] ) ? sanitize_text_field( (string) $input['audit_scope'] ) : '',
		'audit_status'    => $status,
		'compliance_rate' => $rate,
		'auditor'         => isset( $input['auditor'] ) ? sanitize_text_field( (string) $input['auditor'] ) : '',
		'notes'           => isset( $input['notes'] ) ? sanitize_textarea_field( (string) $input['notes'] ) : '',
	);
}

/**
 * Retrieve sanitized accessibility statement metadata.
 *
 * @return array<string, mixed>
 */
function a11y_widget_get_accessibility_statement_options() {
	$stored = get_option(
		a11y_widget_get_accessibility_statement_option_name(),
		a11y_widget_get_accessibility_statement_default()
	);

	return a11y_widget_sanitize_accessibility_statement_options( $stored );
}
