<?php
/**
 * Public widget locale resolver and scoped switch helper.
 *
 * @package A11yWidget
 */

declare( strict_types=1 );

namespace MOBLS\A11yWidget\Runtime;

use Closure;
use Throwable;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

// phpcs:disable Generic.Commenting.DocComment.MissingShort -- Internal typed helpers document their parameters and returns inline.

/**
 * Resolves the bounded public locales without changing the admin locale.
 */
final class Public_Locale {

	public const SETTING_AUTO = 'auto';
	public const LOCALE_FR    = 'fr_FR';
	public const LOCALE_EN    = 'en_US';

	/** @var Closure|null Public locale filter. */
	private ?Closure $filter;
	/** @var Closure Current locale resolver. */
	private Closure $current_locale;
	/** @var Closure Locale switch callback. */
	private Closure $switch_locale;
	/** @var Closure Locale restore callback. */
	private Closure $restore_locale;
	/** @var bool Whether the bundled catalogue replaced a missing WordPress language pack. */
	private bool $uses_bundled_catalogue = false;

	/**
	 * @param callable|null $filter         WordPress-compatible filter callback.
	 * @param callable|null $current_locale Current public locale resolver.
	 * @param callable|null $switch_locale  Locale switch callback.
	 * @param callable|null $restore_locale Locale restore callback.
	 */
	public function __construct( ?callable $filter = null, ?callable $current_locale = null, ?callable $switch_locale = null, ?callable $restore_locale = null ) {
		$this->filter         = null === $filter ? null : Closure::fromCallable( $filter );
		$this->current_locale = Closure::fromCallable( $current_locale ?? array( $this, 'default_current_locale' ) );
		$this->switch_locale  = Closure::fromCallable( $switch_locale ?? array( $this, 'default_switch_locale' ) );
		$this->restore_locale = Closure::fromCallable( $restore_locale ?? array( $this, 'default_restore_locale' ) );
	}

	/**
	 * @return string[]
	 */
	public static function settings(): array {
		return array( self::SETTING_AUTO, self::LOCALE_FR, self::LOCALE_EN );
	}

	/**
	 * @param mixed $setting Stored setting.
	 */
	public static function sanitize_setting( $setting ): string {
		$setting = is_string( $setting ) ? trim( $setting ) : '';

		return in_array( $setting, self::settings(), true ) ? $setting : self::SETTING_AUTO;
	}

	/**
	 * Resolves a supported locale and applies the public filter.
	 *
	 * @param mixed $setting Stored setting.
	 */
	public function resolve( $setting = self::SETTING_AUTO ): string {
		$setting = self::sanitize_setting( $setting );
		$current = $this->current_locale;
		$locale  = self::SETTING_AUTO === $setting ? (string) $current() : $setting;
		$locale  = $this->normalize_locale( $locale );
		$locale  = $this->apply_filter( 'a11y_widget_public_locale', $locale, $setting );

		return $this->normalize_locale( is_string( $locale ) ? $locale : '' );
	}

	/**
	 * Runs a callback under the requested locale and always restores it.
	 *
	 * @template T
	 * @param mixed    $setting Stored locale setting.
	 * @param callable $callback Callback to run.
	 * @return mixed
	 * @throws Throwable Re-throws callback failures after restoring locale.
	 */
	public function with_locale( $setting, callable $callback ) {
		$locale   = $this->resolve( $setting );
		$current  = $this->current_locale;
		$active   = str_replace( '-', '_', (string) $current() );
		$previous = $this->normalize_locale( $active );
		$switch   = $this->switch_locale;
		$restore  = $this->restore_locale;
		$switched = $locale !== $active && (bool) $switch( $locale );

		// Never announce a language that the visitor does not receive.
		if ( ! $switched ) {
			$locale = $previous;
		}

		try {
			return $callback( $locale );
		} finally {
			if ( $switched ) {
				$restore();
			}
		}
	}

	/**
	 * @param string $locale Candidate locale.
	 */
	private function normalize_locale( string $locale ): string {
		$locale = str_replace( '-', '_', trim( $locale ) );
		if ( 0 === stripos( $locale, 'fr' ) ) {
			return self::LOCALE_FR;
		}

		return self::LOCALE_EN;
	}

	/** Resolves the WordPress request locale without changing it. */
	private function default_current_locale(): string {
		if ( function_exists( 'get_locale' ) ) {
			return (string) get_locale();
		}
		if ( function_exists( 'determine_locale' ) ) {
			return (string) determine_locale();
		}

		return self::LOCALE_EN;
	}

	/**
	 * @param string $locale Locale to switch to.
	 */
	private function default_switch_locale( string $locale ): bool {
		if ( function_exists( 'switch_to_locale' ) && switch_to_locale( $locale ) ) {
			return true;
		}

		// WordPress refuses a locale without a core language pack: use the bundled catalogue.
		$catalogue                    = defined( 'A11Y_WIDGET_PATH' ) ? A11Y_WIDGET_PATH . 'languages/a11y-widget-' . $locale . '.mo' : '';
		$this->uses_bundled_catalogue = '' !== $catalogue
			&& function_exists( 'load_textdomain' )
			&& is_readable( $catalogue )
			&& load_textdomain( 'a11y-widget', $catalogue );

		return $this->uses_bundled_catalogue;
	}

	/** Restores the previously active WordPress locale. */
	private function default_restore_locale(): bool {
		if ( $this->uses_bundled_catalogue ) {
			$this->uses_bundled_catalogue = false;

			return unload_textdomain( 'a11y-widget' );
		}

		return function_exists( 'restore_previous_locale' ) && (bool) restore_previous_locale();
	}

	/**
	 * @param string $hook Hook name.
	 * @param mixed  $value Value.
	 * @param mixed  $context Context.
	 * @return mixed
	 */
	private function apply_filter( string $hook, $value, $context = null ) {
		if ( null !== $this->filter ) {
			$filter = $this->filter;

			return $filter( $hook, $value, $context );
		}
		if ( function_exists( 'apply_filters' ) ) {
			return apply_filters( $hook, $value, $context );
		}

		return $value;
	}
}
// phpcs:enable Generic.Commenting.DocComment.MissingShort
