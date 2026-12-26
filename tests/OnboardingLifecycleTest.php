<?php
/**
 * Direct tests for the current-site onboarding lifecycle.
 */

namespace MOBLS\A11yWidget\Runtime {
	if ( ! class_exists( Cron_Lifecycle::class ) ) {
		final class Cron_Lifecycle {
			public bool $scheduled = false;

			public function __construct( string $hook ) {
				unset( $hook );
			}

			public function ensure_scheduled(): void {
				$this->scheduled = true;
			}

			public function clear_scheduled(): void {
				$this->scheduled = false;
			}
		}
	}
}

namespace {
	use PHPUnit\Framework\TestCase;

	if ( ! defined( 'ABSPATH' ) ) {
		define( 'ABSPATH', __DIR__ . '/' );
	}

	if ( ! defined( 'A11Y_WIDGET_FEEDBACK_RETENTION_HOOK' ) ) {
		define( 'A11Y_WIDGET_FEEDBACK_RETENTION_HOOK', 'a11y_widget_daily_feedback_retention' );
	}

	$GLOBALS['a11y_widget_test_options']         = array();
	$GLOBALS['a11y_widget_test_deleted_options'] = array();

	if ( ! function_exists( 'get_option' ) ) {
		function get_option( $name, $default = false ) {
			return array_key_exists( $name, $GLOBALS['a11y_widget_test_options'] )
				? $GLOBALS['a11y_widget_test_options'][ $name ]
				: $default;
		}
	}

	if ( ! function_exists( 'update_option' ) ) {
		function update_option( $name, $value, $autoload = null ) {
			$GLOBALS['a11y_widget_test_options'][ $name ] = $value;
			$GLOBALS['a11y_widget_test_option_autoload']  = $autoload;
			return true;
		}
	}

	if ( ! function_exists( 'delete_option' ) ) {
		function delete_option( $name ) {
			$GLOBALS['a11y_widget_test_deleted_options'][] = $name;
			unset( $GLOBALS['a11y_widget_test_options'][ $name ] );
			return true;
		}
	}

	require_once dirname( __DIR__ ) . '/includes/runtime/lifecycle.php';

	final class OnboardingLifecycleTest extends TestCase {
		protected function setUp(): void {
			$GLOBALS['a11y_widget_test_options']         = array();
			$GLOBALS['a11y_widget_test_deleted_options'] = array();
			$GLOBALS['a11y_widget_test_option_autoload']  = null;
		}

		public function test_activation_marks_only_the_current_site_pending_without_autoload(): void {
			a11y_widget_activate( true );

			self::assertSame( 'a11y_widget_onboarding_status', a11y_widget_get_onboarding_option_name() );
			self::assertSame( 'pending', get_option( a11y_widget_get_onboarding_option_name() ) );
			self::assertFalse( $GLOBALS['a11y_widget_test_option_autoload'] );
			self::assertTrue( a11y_widget_onboarding_is_pending() );
		}

		public function test_completion_removes_the_ephemeral_indicator(): void {
			a11y_widget_mark_onboarding_pending();
			a11y_widget_complete_onboarding();

			self::assertFalse( a11y_widget_onboarding_is_pending() );
			self::assertContains( 'a11y_widget_onboarding_status', $GLOBALS['a11y_widget_test_deleted_options'] );
		}
	}
}
