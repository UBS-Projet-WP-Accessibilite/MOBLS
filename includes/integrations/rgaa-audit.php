<?php
/**
 * Bounded RGAA Audit companion link integration.
 *
 * @package A11y_Widget
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Return the RGAA_Audit admin URL when the companion audit plugin is active.
 *
 * @return string
 */
function a11y_widget_get_rgaa_audit_admin_url() {
	$url = '';

	if ( defined( 'RGAA_AUDIT_VERSION' ) ) {
		$url = admin_url( 'admin.php?page=rgaa-audit' );
	}

	/**
	 * Filter the RGAA_Audit admin URL used by the widget integration.
	 *
	 * Return an empty string to hide the companion-app link.
	 *
	 * @param string $url RGAA_Audit admin URL, or an empty string.
	 */
	return (string) apply_filters( 'a11y_widget_rgaa_audit_admin_url', $url );
}
