<?php
/**
 * Unit tests for production helpers without booting WordPress.
 */

use PHPUnit\Framework\TestCase;

if ( ! defined( 'ABSPATH' ) ) {
    define( 'ABSPATH', __DIR__ . '/' );
}

$GLOBALS['a11y_widget_test_options'] = array();
$GLOBALS['a11y_widget_test_deleted_options'] = array();
$GLOBALS['a11y_widget_test_privacy_content'] = array();
$GLOBALS['a11y_widget_test_filter_value'] = null;

if ( ! function_exists( 'get_option' ) ) {
    function get_option( $name, $default = false ) {
        return array_key_exists( $name, $GLOBALS['a11y_widget_test_options'] )
            ? $GLOBALS['a11y_widget_test_options'][ $name ]
            : $default;
    }
}

if ( ! function_exists( 'delete_option' ) ) {
    function delete_option( $name ) {
        $GLOBALS['a11y_widget_test_deleted_options'][] = $name;
        unset( $GLOBALS['a11y_widget_test_options'][ $name ] );
        return true;
    }
}

function register_setting() {}
function add_action() {}
function get_posts() { return array(); }
function wp_delete_post() { return false; }
function __( $text ) { return $text; }
function esc_html__( $text ) { return $text; }
function wp_kses_post( $text ) { return $text; }

function apply_filters( $hook, $value ) {
    if ( 'a11y_widget_content_scope' === $hook && null !== $GLOBALS['a11y_widget_test_filter_value'] ) {
        return $GLOBALS['a11y_widget_test_filter_value'];
    }
    return $value;
}

function wp_add_privacy_policy_content( $title, $content ) {
    $GLOBALS['a11y_widget_test_privacy_content'] = compact( 'title', 'content' );
}

require_once dirname( __DIR__ ) . '/includes/runtime/class-scope-rules.php';
require_once dirname( __DIR__ ) . '/includes/runtime/class-public-locale.php';
require_once dirname( __DIR__ ) . '/includes/production.php';

final class ProductionTest extends TestCase {
    protected function setUp(): void {
        $GLOBALS['a11y_widget_test_options'] = array();
        $GLOBALS['a11y_widget_test_deleted_options'] = array();
        $GLOBALS['a11y_widget_test_privacy_content'] = array();
        $GLOBALS['a11y_widget_test_filter_value'] = null;
    }

    public function test_delete_data_is_opt_in(): void {
        self::assertFalse( a11y_widget_delete_data_on_uninstall_enabled() );
        $GLOBALS['a11y_widget_test_options']['a11y_widget_delete_data_on_uninstall'] = '1';
        self::assertTrue( a11y_widget_delete_data_on_uninstall_enabled() );
    }

    public function test_content_scope_uses_safe_presets_and_filter(): void {
        self::assertSame( 'body', a11y_widget_sanitize_content_scope( 'body > main' ) );
        self::assertSame( 'main, [role="main"]', a11y_widget_sanitize_content_scope( 'main, [role="main"]' ) );

        $GLOBALS['a11y_widget_test_options']['a11y_widget_content_scope'] = 'main';
        self::assertSame( 'main', a11y_widget_get_stored_content_scope() );

        $GLOBALS['a11y_widget_test_filter_value'] = '.custom-content';
        self::assertSame( '.custom-content', a11y_widget_get_content_scope() );
    }

    public function test_configuration_scope_migration_preserves_schema_compatibility(): void {
		$defaults = array(
			'scope_rules'  => \MOBLS\A11yWidget\Runtime\Scope_Rules::defaults(),
			'public_locale' => 'auto',
		);
        self::assertSame(
			array_merge( array( 'visual' => array(), 'content_scope' => 'body' ), $defaults ),
            a11y_widget_migrate_configuration_options( 1, array( 'visual' => array() ) )
        );
        self::assertSame(
			array_merge( array( 'content_scope' => 'main' ), $defaults ),
            a11y_widget_migrate_configuration_options( 2, array( 'content_scope' => 'main' ) )
        );
		self::assertSame(
			array(
				'content_scope' => 'main',
				'scope_rules'  => \MOBLS\A11yWidget\Runtime\Scope_Rules::defaults(),
				'public_locale' => 'fr_FR',
			),
			a11y_widget_migrate_configuration_options(
				3,
				array(
					'content_scope' => 'main',
					'scope_rules'  => \MOBLS\A11yWidget\Runtime\Scope_Rules::defaults(),
					'public_locale' => 'fr_FR',
				)
			)
		);
    }

	public function test_effective_scope_prefers_the_most_specific_context_and_latest_tie(): void {
		$resolved = array(
			'scopes' => array(
				array( 'selector' => 'main', 'context' => array( 'type' => 'site' ) ),
				array( 'selector' => '.home-main', 'context' => array( 'type' => 'front_page' ) ),
				array( 'selector' => 'article:first-of-type', 'context' => array( 'type' => 'singular' ) ),
				array( 'selector' => 'article.current', 'context' => array( 'type' => 'singular' ) ),
			),
		);

		self::assertSame( 'article.current', a11y_widget_get_effective_scope_rule( $resolved )['selector'] );
		self::assertNull( a11y_widget_get_effective_scope_rule( array( 'scopes' => array() ) ) );
	}

    public function test_option_purge_uses_the_central_registry(): void {
        a11y_widget_purge_registered_options();
        self::assertSame(
            a11y_widget_get_registered_option_names(),
            $GLOBALS['a11y_widget_test_deleted_options']
        );
    }

    public function test_privacy_policy_content_is_registered(): void {
        a11y_widget_add_privacy_policy_content();
        self::assertSame( 'A11y Widget', $GLOBALS['a11y_widget_test_privacy_content']['title'] );
        self::assertStringContainsString( 'local storage', $GLOBALS['a11y_widget_test_privacy_content']['content'] );
        self::assertStringContainsString( 'feedback collection', $GLOBALS['a11y_widget_test_privacy_content']['content'] );
    }
}
