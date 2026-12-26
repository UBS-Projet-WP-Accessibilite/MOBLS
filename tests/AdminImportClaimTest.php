<?php
/**
 * Direct tests for exclusive import-preview consumption.
 */

use PHPUnit\Framework\TestCase;

final class AdminImportClaimTest extends TestCase {
	public static function setUpBeforeClass(): void {
		if ( function_exists( 'a11y_widget_claim_configuration_import_preview' ) ) {
			return;
		}

		$source = file_get_contents( dirname( __DIR__ ) . '/includes/admin-settings.php' );
		self::assertIsString( $source );
		self::assertSame(
			1,
			preg_match( '/^function a11y_widget_claim_configuration_import_preview[\s\S]*?^}\R/m', $source, $matches )
		);
		eval( $matches[0] );
	}

	public function test_confirm_or_cancel_preview_has_only_one_winner(): void {
		$locked       = false;
		$preview      = array( 'changes' => array( 'launcher' => array() ) );
		$remove_count = 0;
		$inner_result = null;

		$claim = static function () use ( &$locked, &$inner_result, &$preview, &$remove_count ) {
			if ( $locked ) {
				return false;
			}

			$locked = true;
			$inner_result = a11y_widget_claim_configuration_import_preview(
				static function () use ( &$locked ) {
					if ( $locked ) {
						return false;
					}
					$locked = true;
					return true;
				},
				static function () use ( &$preview ) {
					return $preview;
				},
				static function () use ( &$preview, &$remove_count ) {
					$preview = null;
					++$remove_count;
				},
				static function () use ( &$locked ) {
					$locked = false;
				}
			);

			return true;
		};
		$read = static function () use ( &$preview ) {
			return $preview;
		};
		$remove = static function () use ( &$preview, &$remove_count ) {
			$preview = null;
			++$remove_count;
		};
		$release = static function () use ( &$locked ) {
			$locked = false;
		};

		$first  = a11y_widget_claim_configuration_import_preview( $claim, $read, $remove, $release );
		$second = a11y_widget_claim_configuration_import_preview( $claim, $read, $remove, $release );

		self::assertIsArray( $first );
		self::assertFalse( $inner_result, 'A concurrent request must lose while the first claim is held.' );
		self::assertFalse( $second, 'The consumed preview must not be applied again after claim release.' );
		self::assertSame( 1, $remove_count );
		self::assertFalse( $locked );
	}
}
