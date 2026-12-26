<?php
/**
 * Public feedback collection and storage helpers.
 *
 * @package A11y_Widget
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Option name helper for backend feedback collection.
 *
 * @return string
 */
function a11y_widget_get_feedback_collection_option_name() {
	return 'a11y_widget_feedback_collection_enabled';
}

/**
 * Sanitize backend feedback collection setting.
 *
 * @param mixed $value Raw option value.
 *
 * @return bool
 */
function a11y_widget_sanitize_feedback_collection_enabled( $value ) {
	return ! empty( $value );
}

/**
 * Whether the widget may submit feedback to WordPress.
 *
 * @return bool
 */
function a11y_widget_feedback_collection_enabled() {
	return (bool) get_option( a11y_widget_get_feedback_collection_option_name(), false );
}

/**
 * Option name helper for backend feedback retention.
 *
 * @return string
 */
function a11y_widget_get_feedback_retention_option_name() {
	return 'a11y_widget_feedback_retention_days';
}

/**
 * Feedback retention choices.
 *
 * @return array<string, string>
 */
function a11y_widget_get_feedback_retention_choices() {
	return array(
		'30'        => __( '30 days', 'a11y-widget' ),
		'90'        => __( '90 days', 'a11y-widget' ),
		'180'       => __( '180 days', 'a11y-widget' ),
		'unlimited' => __( 'Unlimited', 'a11y-widget' ),
	);
}

/**
 * Sanitize backend feedback retention.
 *
 * @param mixed $value Raw option value.
 *
 * @return string
 */
function a11y_widget_sanitize_feedback_retention_days( $value ) {
	$value   = sanitize_key( (string) $value );
	$choices = a11y_widget_get_feedback_retention_choices();

	return isset( $choices[ $value ] ) ? $value : '90';
}

/**
 * Return the configured feedback retention value.
 *
 * @return string
 */
function a11y_widget_get_feedback_retention_days() {
	return a11y_widget_sanitize_feedback_retention_days(
		get_option( a11y_widget_get_feedback_retention_option_name(), '90' )
	);
}

/**
 * Feedback post type slug.
 *
 * @return string
 */
function a11y_widget_get_feedback_post_type() {
	return 'a11y_widget_feedback';
}

/**
 * Register the private post type used to store widget feedback.
 */
function a11y_widget_register_feedback_post_type() {
	register_post_type(
		a11y_widget_get_feedback_post_type(),
		array(
			'labels'              => array(
				'name'          => __( 'User feedback', 'a11y-widget' ),
				'singular_name' => __( 'User feedback entry', 'a11y-widget' ),
			),
			'public'              => false,
			'show_ui'             => false,
			'show_in_menu'        => false,
			'show_in_rest'        => false,
			'exclude_from_search' => true,
			'supports'            => array( 'title', 'editor' ),
			'capability_type'     => 'post',
			'map_meta_cap'        => true,
		)
	);
}
/**
 * Feedback rating labels.
 *
 * @return array<string, string>
 */
function a11y_widget_get_feedback_rating_choices() {
	return array(
		'yes'     => __( 'Yes', 'a11y-widget' ),
		'partial' => __( 'Partially', 'a11y-widget' ),
		'no'      => __( 'No', 'a11y-widget' ),
	);
}

/**
 * Feedback workflow status labels.
 *
 * @return array<string, string>
 */
function a11y_widget_get_feedback_status_choices() {
	return array(
		'new'      => __( 'New', 'a11y-widget' ),
		'seen'     => __( 'Seen', 'a11y-widget' ),
		'todo'     => __( 'To do', 'a11y-widget' ),
		'done'     => __( 'Done', 'a11y-widget' ),
		'archived' => __( 'Archived', 'a11y-widget' ),
	);
}

/**
 * Profile keys that may be reported by the public widget feedback form.
 *
 * @return array<string, string>
 */
function a11y_widget_get_feedback_profile_choices() {
	if ( function_exists( 'a11y_widget_get_enabled_profile_presets' ) ) {
		$choices = array();

		foreach ( a11y_widget_get_enabled_profile_presets() as $profile ) {
			$profile_key = isset( $profile['key'] ) ? sanitize_key( (string) $profile['key'] ) : '';
			$label       = isset( $profile['label'] ) ? trim( (string) $profile['label'] ) : '';

			if ( '' !== $profile_key && '' !== $label ) {
				$choices[ $profile_key ] = $label;
			}
		}

		if ( ! empty( $choices ) ) {
			return $choices;
		}
	}

	return array(
		'reading' => __( 'Comfortable reading', 'a11y-widget' ),
		'visual'  => __( 'Enhanced contrast', 'a11y-widget' ),
		'focus'   => __( 'Concentration', 'a11y-widget' ),
		'text'    => __( 'Text only', 'a11y-widget' ),
		'motor'   => __( 'Easier navigation', 'a11y-widget' ),
		'safety'  => __( 'Visual safety', 'a11y-widget' ),
	);
}

/**
 * Sanitize the active profile key submitted with feedback.
 *
 * @param mixed $value Raw profile key.
 *
 * @return string
 */
function a11y_widget_sanitize_feedback_profile( $value ) {
	$profile = sanitize_key( (string) $value );
	$choices = a11y_widget_get_feedback_profile_choices();

	return isset( $choices[ $profile ] ) ? $profile : '';
}

/**
 * Keep feedback page URLs scoped to the current WordPress site.
 *
 * @param mixed $value Raw page URL.
 *
 * @return string
 */
function a11y_widget_sanitize_feedback_page_url( $value ) {
	$url = esc_url_raw( trim( (string) $value ) );

	if ( '' === $url ) {
		return '';
	}

	if ( function_exists( 'mb_substr' ) ) {
		$url = mb_substr( $url, 0, 2048 );
	} else {
		$url = substr( $url, 0, 2048 );
	}

	$submitted_host = wp_parse_url( $url, PHP_URL_HOST );

	if ( empty( $submitted_host ) ) {
		return $url;
	}

	$allowed_hosts = array_filter(
		array_unique(
			array_map(
				'strtolower',
				array(
					(string) wp_parse_url( home_url(), PHP_URL_HOST ),
					(string) wp_parse_url( site_url(), PHP_URL_HOST ),
				)
			)
		)
	);

	return in_array( strtolower( (string) $submitted_host ), $allowed_hosts, true ) ? $url : '';
}

/**
 * Return a transient key for anonymous feedback rate limiting without storing raw IP data.
 *
 * @return string
 */
function a11y_widget_get_feedback_rate_limit_key() {
	$remote_addr = isset( $_SERVER['REMOTE_ADDR'] ) ? sanitize_text_field( wp_unslash( $_SERVER['REMOTE_ADDR'] ) ) : '';
	$user_agent  = isset( $_SERVER['HTTP_USER_AGENT'] ) ? sanitize_text_field( wp_unslash( $_SERVER['HTTP_USER_AGENT'] ) ) : '';

	if ( function_exists( 'mb_substr' ) ) {
		$user_agent = mb_substr( $user_agent, 0, 200 );
	} else {
		$user_agent = substr( $user_agent, 0, 200 );
	}

	$fingerprint = trim( $remote_addr . '|' . $user_agent, '|' );

	if ( '' === $fingerprint ) {
		return '';
	}

	return 'a11y_w_feedback_rl_' . substr( hash_hmac( 'sha256', $fingerprint, wp_salt( 'nonce' ) ), 0, 32 );
}

/**
 * Whether the current visitor has submitted feedback too recently.
 *
 * @return bool
 */
function a11y_widget_feedback_is_rate_limited() {
	$key = a11y_widget_get_feedback_rate_limit_key();

	return '' !== $key && false !== get_transient( $key );
}

/**
 * Mark the current visitor as having submitted feedback recently.
 */
function a11y_widget_mark_feedback_rate_limit() {
	$key = a11y_widget_get_feedback_rate_limit_key();

	if ( '' !== $key ) {
		set_transient( $key, '1', MINUTE_IN_SECONDS );
	}
}

/**
 * Handle public widget feedback submission.
 */
function a11y_widget_handle_feedback_submission() {
	if ( ! a11y_widget_feedback_collection_enabled() ) {
		wp_send_json_error(
			array( 'message' => __( 'Feedback collection is not enabled for this site.', 'a11y-widget' ) ),
			403
		);
	}

	$nonce = isset( $_POST['nonce'] ) ? sanitize_text_field( wp_unslash( $_POST['nonce'] ) ) : '';

	if ( ! wp_verify_nonce( $nonce, 'a11y_widget_submit_feedback' ) ) {
		wp_send_json_error(
			array( 'message' => __( 'The session has expired. Reload the page then try again.', 'a11y-widget' ) ),
			403
		);
	}

	$honeypot = isset( $_POST['website'] ) ? sanitize_text_field( wp_unslash( $_POST['website'] ) ) : '';

	if ( '' !== $honeypot ) {
		wp_send_json_success(
			array( 'message' => __( 'Thank you, your feedback has been sent.', 'a11y-widget' ) )
		);
	}

	$consent = isset( $_POST['consent'] ) && '1' === sanitize_text_field( wp_unslash( $_POST['consent'] ) );

	if ( ! $consent ) {
		wp_send_json_error(
			array( 'message' => __( 'Confirm that you agree to send this feedback before continuing.', 'a11y-widget' ) ),
			400
		);
	}

	$rating_choices = a11y_widget_get_feedback_rating_choices();
	$rating         = isset( $_POST['rating'] ) ? sanitize_key( (string) wp_unslash( $_POST['rating'] ) ) : '';

	if ( ! isset( $rating_choices[ $rating ] ) ) {
		wp_send_json_error(
			array( 'message' => __( 'Choose a response before sending.', 'a11y-widget' ) ),
			400
		);
	}

	if ( a11y_widget_feedback_is_rate_limited() ) {
		wp_send_json_error(
			array( 'message' => __( 'Wait a few moments before sending more feedback.', 'a11y-widget' ) ),
			429
		);
	}

	$comment = isset( $_POST['comment'] ) ? sanitize_textarea_field( wp_unslash( $_POST['comment'] ) ) : '';

	if ( function_exists( 'mb_substr' ) ) {
		$comment = mb_substr( $comment, 0, 1000 );
	} else {
		$comment = substr( $comment, 0, 1000 );
	}

	$page_url = isset( $_POST['page_url'] ) ? a11y_widget_sanitize_feedback_page_url( esc_url_raw( wp_unslash( $_POST['page_url'] ) ) ) : '';
	$profile  = isset( $_POST['profile'] ) ? a11y_widget_sanitize_feedback_profile( sanitize_key( wp_unslash( $_POST['profile'] ) ) ) : '';
	$features = array();

	if ( isset( $_POST['active_features'] ) ) {
		$active_features_raw = sanitize_textarea_field( wp_unslash( $_POST['active_features'] ) );

		if ( function_exists( 'mb_substr' ) ) {
			$active_features_raw = mb_substr( $active_features_raw, 0, 5000 );
		} else {
			$active_features_raw = substr( $active_features_raw, 0, 5000 );
		}

		$decoded = json_decode( $active_features_raw, true );

		if ( is_array( $decoded ) ) {
			foreach ( $decoded as $feature_slug ) {
				$feature_slug = sanitize_key( (string) $feature_slug );

				if ( '' !== $feature_slug ) {
					$features[] = $feature_slug;
				}

				if ( count( $features ) >= 60 ) {
					break;
				}
			}
		}
	}

	$post_id = wp_insert_post(
		array(
			'post_type'    => a11y_widget_get_feedback_post_type(),
			'post_status'  => 'private',
			'post_title'   => sprintf(
				/* translators: %s: feedback date */
				__( 'Widget feedback - %s', 'a11y-widget' ),
				current_time( 'mysql' )
			),
			'post_content' => $comment,
		),
		true
	);

	if ( is_wp_error( $post_id ) ) {
		wp_send_json_error(
			array( 'message' => __( 'Unable to save your feedback at the moment.', 'a11y-widget' ) ),
			500
		);
	}

	update_post_meta( $post_id, '_a11y_widget_feedback_rating', $rating );
	update_post_meta( $post_id, '_a11y_widget_feedback_page_url', $page_url );
	update_post_meta( $post_id, '_a11y_widget_feedback_profile', $profile );
	update_post_meta( $post_id, '_a11y_widget_feedback_features', $features );
	update_post_meta( $post_id, '_a11y_widget_feedback_status', 'new' );
	update_post_meta( $post_id, '_a11y_widget_feedback_created_at', current_time( 'mysql' ) );

	a11y_widget_mark_feedback_rate_limit();

	wp_send_json_success(
		array( 'message' => __( 'Thank you, your feedback has been sent.', 'a11y-widget' ) )
	);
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
