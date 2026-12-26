<?php
/**
 * Tests for public locale resolution and scoped switching.
 */

use MOBLS\A11yWidget\Runtime\Public_Locale;
use PHPUnit\Framework\TestCase;

require_once dirname( __DIR__ ) . '/includes/runtime/class-public-locale.php';

final class PublicLocaleTest extends TestCase {

	public function test_setting_and_auto_resolution_are_bounded(): void {
		$service = new Public_Locale( null, static fn(): string => 'fr_CA' );

		self::assertSame( 'auto', Public_Locale::sanitize_setting( 'de_DE' ) );
		self::assertSame( 'fr_FR', $service->resolve( 'auto' ) );
		self::assertSame( 'en_US', $service->resolve( 'en_US' ) );
	}

	public function test_filter_cannot_escape_supported_locales(): void {
		$filter  = static fn( string $hook, $value ) => 'de_DE';
		$service = new Public_Locale( $filter, static fn(): string => 'fr_FR' );

		self::assertSame( 'en_US', $service->resolve( 'auto' ) );
	}

	public function test_failed_switch_never_announces_another_language(): void {
		$service = new Public_Locale( null, static fn(): string => 'en_US', static fn(): bool => false );

		self::assertSame( 'en_US', $service->with_locale( 'fr_FR', static fn( string $locale ): string => $locale ) );
	}

	public function test_locale_is_restored_after_success_and_exception(): void {
		$current  = 'en_US';
		$switches = array();
		$restores = 0;
		$service  = new Public_Locale(
			null,
			static function () use ( &$current ): string { return $current; },
			static function ( string $locale ) use ( &$current, &$switches ): bool { $switches[] = $locale; $current = $locale; return true; },
			static function () use ( &$current, &$restores ): bool { ++$restores; $current = 'en_US'; return true; }
		);

		self::assertSame( 'fr_FR', $service->with_locale( 'fr_FR', static fn( string $locale ): string => $locale ) );
		self::assertSame( 'en_US', $current );

		try {
			$service->with_locale( 'fr_FR', static function (): void { throw new RuntimeException( 'failure' ); } );
			self::fail( 'The callback exception must be re-thrown.' );
		} catch ( RuntimeException $error ) {
			self::assertSame( 'failure', $error->getMessage() );
		}

		self::assertSame( array( 'fr_FR', 'fr_FR' ), $switches );
		self::assertSame( 2, $restores );
		self::assertSame( 'en_US', $current );
	}
}
