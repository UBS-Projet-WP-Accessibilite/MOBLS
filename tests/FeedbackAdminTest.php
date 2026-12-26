<?php
// phpcs:ignoreFile -- Isolated PHPUnit test stubs intentionally provide global WordPress symbols in one file.
// phpcs:disable WordPress.NamingConventions, Squiz.Commenting, Generic.Files, Universal.Files, Squiz.Functions, Squiz.Strings, Generic.Formatting, WordPress.WP.AlternativeFunctions -- This isolated test file provides minimal WordPress-compatible stubs.
/**
 * Unit tests for feedback administration helpers without booting WordPress.
 */

use PHPUnit\Framework\TestCase;

if ( ! defined( 'ABSPATH' ) ) {
	define( 'ABSPATH', __DIR__ . '/' );
}

$GLOBALS['a11y_widget_feedback_test_posts'] = array();
$GLOBALS['a11y_widget_feedback_test_meta']  = array();

if ( ! class_exists( 'WP_Query' ) ) {
	class WP_Query {
		public $found_posts = 0;
		public $max_num_pages = 0;
		public $posts = array();

		public function __construct( $args = array() ) {}
	}
}

if ( ! class_exists( 'WP_Post' ) ) {
	class WP_Post {
		public $ID;
		public $post_type;
		public $post_status;

		public function __construct( $id, $post_type, $post_status ) {
			$this->ID          = $id;
			$this->post_type   = $post_type;
			$this->post_status = $post_status;
		}
	}
}

if ( ! function_exists( 'add_action' ) ) {
	function add_action() {}
}
if ( ! function_exists( 'add_filter' ) ) {
	function add_filter() {}
}
if ( ! function_exists( 'absint' ) ) {
	function absint( $value ) { return abs( (int) $value ); }
}
if ( ! function_exists( 'sanitize_key' ) ) {
	function sanitize_key( $value ) { return strtolower( preg_replace( '/[^a-z0-9_-]/', '', (string) $value ) ); }
}
if ( ! function_exists( 'sanitize_text_field' ) ) {
	function sanitize_text_field( $value ) { return trim( strip_tags( (string) $value ) ); }
}
if ( ! function_exists( 'wp_unslash' ) ) {
	function wp_unslash( $value ) { return $value; }
}
if ( ! function_exists( 'number_format_i18n' ) ) {
	function number_format_i18n( $number ) { return number_format( $number, 0, '.', ',' ); }
}
if ( ! function_exists( '__' ) ) {
	function __( $text ) { return $text; }
}
if ( ! function_exists( 'esc_html__' ) ) {
	function esc_html__( $text ) { return $text; }
}
if ( ! function_exists( 'esc_attr__' ) ) {
	function esc_attr__( $text ) { return $text; }
}
if ( ! function_exists( 'get_post' ) ) {
	function get_post( $id ) { return isset( $GLOBALS['a11y_widget_feedback_test_posts'][ $id ] ) ? $GLOBALS['a11y_widget_feedback_test_posts'][ $id ] : null; }
}
if ( ! function_exists( 'get_post_status' ) ) {
	function get_post_status( $post ) { return $post->post_status; }
}
if ( ! function_exists( 'update_post_meta' ) ) {
	function update_post_meta( $id, $key, $value ) { $GLOBALS['a11y_widget_feedback_test_meta'][ $id ][ $key ] = $value; return true; }
}
function a11y_widget_get_feedback_post_type() { return 'a11y_widget_feedback'; }
function a11y_widget_get_feedback_status_choices() { return array( 'new' => 'New', 'in_progress' => 'In progress', 'archived' => 'Archived' ); }

require_once dirname( __DIR__ ) . '/includes/admin-settings.php';

final class FeedbackAdminTest extends TestCase {
	protected function setUp(): void {
		$GLOBALS['a11y_widget_feedback_test_posts'] = array(
			10 => new WP_Post( 10, 'a11y_widget_feedback', 'private' ),
			11 => new WP_Post( 11, 'post', 'private' ),
			12 => new WP_Post( 12, 'a11y_widget_feedback', 'publish' ),
		);
		$GLOBALS['a11y_widget_feedback_test_meta'] = array();
		$_POST = array();
	}

	public function test_list_query_is_bounded_and_sanitizes_search_and_page(): void {
		$query = a11y_widget_get_feedback_list_query_args( 'new', " <b>Need help</b> ", 0 );

		self::assertSame( 20, $query['posts_per_page'] );
		self::assertFalse( $query['no_found_rows'] );
		self::assertSame( 1, $query['paged'] );
		self::assertSame( 'Need help', $query['s'] );
		self::assertArrayHasKey( 'meta_query', $query );
	}

	public function test_badge_labels_are_bounded_and_empty_at_zero(): void {
		self::assertSame( '', a11y_widget_get_feedback_new_badge_label( 0 ) );
		self::assertSame( '1', a11y_widget_get_feedback_new_badge_label( 1 ) );
		self::assertSame( '99', a11y_widget_get_feedback_new_badge_label( 99 ) );
		self::assertSame( '99+', a11y_widget_get_feedback_new_badge_label( 100 ) );
	}

	public function test_archive_reports_invalid_ids_and_updates_only_private_feedback(): void {
		$result = a11y_widget_archive_feedback_items( array( 10, 11, 12, 999, 10 ) );

		self::assertSame( array( 10 ), $result['updated'] );
		self::assertSame( array( 11, 12, 999 ), $result['invalid'] );
		self::assertSame( 'archived', $GLOBALS['a11y_widget_feedback_test_meta'][10]['_a11y_widget_feedback_status'] );
		self::assertArrayNotHasKey( 11, $GLOBALS['a11y_widget_feedback_test_meta'] );
	}

	public function test_redirect_context_preserves_status_search_and_page(): void {
		$_POST = array(
			'feedback_status_filter' => 'in_progress',
			'feedback_search'        => 'keyboard focus',
			'feedback_paged'         => '3',
		);

		self::assertSame(
			array(
				'feedback_status' => 'in_progress',
				's'               => 'keyboard focus',
				'paged'           => '3',
			),
			a11y_widget_get_feedback_redirect_args_from_post()
		);
	}
}
