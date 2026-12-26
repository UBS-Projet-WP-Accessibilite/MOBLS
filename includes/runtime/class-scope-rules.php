<?php
/**
 * Versioned content scope and exemption model.
 *
 * @package A11yWidget
 */

declare( strict_types=1 );

namespace MOBLS\A11yWidget\Runtime;

use Closure;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

// phpcs:disable Generic.Commenting.DocComment.MissingShort -- Internal typed helpers document parameters and returns inline.

/**
 * Sanitizes and resolves bounded public scope and exemption entries.
 */
final class Scope_Rules {

	public const OPTION_NAME         = 'a11y_widget_scope_rules';
	public const VERSION             = 1;
	public const MAX_ENTRIES         = 50;
	public const MAX_SELECTOR_LENGTH = 256;
	public const MAX_LABEL_LENGTH    = 80;

	/**
	 * Optional WordPress-compatible filter callback.
	 *
	 * @var Closure|null
	 */
	private ?Closure $filter;

	/**
	 * @param callable|null $filter Receives hook, value, and optional context.
	 */
	public function __construct( ?callable $filter = null ) {
		$this->filter = null === $filter ? null : Closure::fromCallable( $filter );
	}

	/**
	 * @return array{version:int,scopes:array<int,array<string,mixed>>,exemptions:array<int,array<string,mixed>>}
	 */
	public static function defaults(): array {
		return array(
			'version'    => self::VERSION,
			'scopes'     => array(),
			'exemptions' => array(),
		);
	}

	/**
	 * Applies the public rule filter and always sanitizes its output again.
	 *
	 * @param mixed $value Untrusted option value.
	 * @return array{version:int,scopes:array<int,array<string,mixed>>,exemptions:array<int,array<string,mixed>>}
	 */
	public function sanitize( $value ): array {
		$clean    = $this->sanitize_model( $value );
		$filtered = $this->apply_filter( 'a11y_widget_scope_rules', $clean );

		return $this->sanitize_model( $filtered );
	}

	/**
	 * Resolves applicable canonical entries for a request context.
	 *
	 * @param mixed $value Stored model.
	 * @param array $request Request context.
	 * @return array{version:int,scopes:array<int,array<string,mixed>>,exemptions:array<int,array<string,mixed>>}
	 */
	public function resolve( $value, array $request ): array {
		$model   = $this->sanitize( $value );
		$request = $this->sanitize_request_context( $request );
		$result  = self::defaults();

		foreach ( array( 'scopes', 'exemptions' ) as $collection ) {
			foreach ( $model[ $collection ] as $entry ) {
				if ( $this->applies( $entry['context'], $request ) ) {
					$result[ $collection ][] = $entry;
				}
			}
		}

		$result = $this->apply_filter( 'a11y_widget_resolved_scope_rules', $result, $request );

		return $this->sanitize_model( $result );
	}

	/**
	 * Sanitizes a selector according to its collection policy.
	 *
	 * @param mixed  $selector Candidate selector.
	 * @param string $kind     Either scope or exemption.
	 */
	public static function sanitize_selector( $selector, string $kind = 'scope' ): string {
		if ( ! is_string( $selector ) ) {
			return '';
		}

		$selector = trim( $selector );
		if ( '' === $selector || strlen( $selector ) > self::MAX_SELECTOR_LENGTH || 1 !== preg_match( '//u', $selector ) ) {
			return '';
		}
		if ( preg_match( '/[\x00-\x1F\x7F{};\\\\<>]/u', $selector ) || ! self::balanced( $selector, '[', ']' ) || ! self::balanced( $selector, '(', ')' ) ) {
			return '';
		}
		if ( str_contains( $selector, ',' ) ) {
			return '';
		}

		$unstable = '/(^|[\s>+~,])\*($|[\s>+~,.#[:])|::|:(?:active|checked|empty|first|focus|focus-within|has|hover|last|link|nth|target|visited)\b|\[(?:class|id)\s*[*^$|~]?=|\[on[a-z]+\s*=/i';
		if ( preg_match( $unstable, $selector ) || self::contains_forbidden_target( $selector, array( 'html', 'body' ) ) || self::targets_widget_or_admin_bar( $selector ) ) {
			return '';
		}
		$generated = '/[.#](?:(?:css|elementor-element|fl-node)-[a-z0-9_-]*|[a-z0-9_-]*(?:[a-f0-9]{8,}|\d{5,})[a-z0-9_-]*)/i';
		if ( preg_match( $generated, $selector ) ) {
			return '';
		}

		if ( 'scope' === $kind && self::contains_forbidden_target( $selector, array( 'iframe', 'embed', 'object' ) ) ) {
			return '';
		}

		return preg_replace( '/\s+/', ' ', $selector ) ?? '';
	}

	/**
	 * @param mixed $value Raw model.
	 * @return array{version:int,scopes:array<int,array<string,mixed>>,exemptions:array<int,array<string,mixed>>}
	 */
	private function sanitize_model( $value ): array {
		if ( ! is_array( $value ) || self::VERSION !== (int) ( $value['version'] ?? self::VERSION ) ) {
			return self::defaults();
		}

		$result    = self::defaults();
		$seen      = array();
		$remaining = self::MAX_ENTRIES;
		foreach ( array(
			'scopes'     => 'scope',
			'exemptions' => 'exemption',
		) as $collection => $kind ) {
			$entries = is_array( $value[ $collection ] ?? null ) ? $value[ $collection ] : array();
			foreach ( $entries as $index => $entry ) {
				if ( 0 === $remaining ) {
					break 2;
				}
				$entry = $this->sanitize_entry( $entry, $kind, $index );
				if ( null === $entry || isset( $seen[ $entry['id'] ] ) ) {
					continue;
				}
				$seen[ $entry['id'] ]    = true;
				$result[ $collection ][] = $entry;
				--$remaining;
			}
		}

		return $result;
	}

	/**
	 * @param mixed  $entry Raw entry.
	 * @param string $kind Entry kind.
	 * @param int    $index Entry index.
	 * @return array{id:string,selector:string,context:array{type:string,id?:int},label:string}|null
	 */
	private function sanitize_entry( $entry, string $kind, int $index ): ?array {
		if ( ! is_array( $entry ) ) {
			return null;
		}
		$id       = $this->sanitize_key( $entry['id'] ?? $kind . '-' . ( $index + 1 ) );
		$selector = self::sanitize_selector( $entry['selector'] ?? '', $kind );
		$context  = $this->sanitize_entry_context( $entry['context'] ?? array() );
		if ( '' === $id || '' === $selector || null === $context ) {
			return null;
		}

		return array(
			'id'       => $id,
			'selector' => $selector,
			'context'  => $context,
			'label'    => $this->sanitize_label( $entry['label'] ?? '' ),
		);
	}

	/**
	 * @param mixed $context Raw entry context.
	 * @return array{type:string,id?:int}|null
	 */
	private function sanitize_entry_context( $context ): ?array {
		if ( is_string( $context ) ) {
			$context = array( 'type' => $context );
		}
		if ( ! is_array( $context ) ) {
			return null;
		}

		$type = strtolower( trim( (string) ( $context['type'] ?? '' ) ) );
		$id   = max( 0, (int) ( $context['id'] ?? $context['object_id'] ?? 0 ) );
		if ( ! in_array( $type, array( 'site', 'front_page', 'singular' ), true ) ) {
			return null;
		}
		if ( 'singular' === $type && 0 === $id ) {
			return null;
		}
		if ( 'singular' !== $type && 0 !== $id ) {
			return null;
		}

		return 'singular' === $type ? array(
			'type' => $type,
			'id'   => $id,
		) : array( 'type' => $type );
	}

	/**
	 * @param array $request Raw request context.
	 * @return array{is_front_page:bool,is_singular:bool,object_id:int}
	 */
	private function sanitize_request_context( array $request ): array {
		return array(
			'is_front_page' => $this->to_bool( $request['is_front_page'] ?? false ),
			'is_singular'   => $this->to_bool( $request['is_singular'] ?? false ),
			'object_id'     => max( 0, (int) ( $request['object_id'] ?? 0 ) ),
		);
	}

	/**
	 * @param array{type:string,id?:int} $context Entry context.
	 * @param array                      $request Request context.
	 */
	private function applies( array $context, array $request ): bool {
		if ( 'site' === $context['type'] ) {
			return true;
		}
		if ( 'front_page' === $context['type'] ) {
			return $request['is_front_page'];
		}

		return $request['is_singular'] && ( $context['id'] ?? 0 ) === $request['object_id'];
	}

	/**
	 * @param mixed $value Candidate key.
	 */
	private function sanitize_key( $value ): string {
		$value = preg_replace( '/[^a-z0-9_-]/', '-', strtolower( (string) $value ) ) ?? '';

		return trim( substr( $value, 0, 64 ), '-' );
	}

	/**
	 * @param mixed $value Candidate label.
	 */
	private function sanitize_label( $value ): string {
		$label = is_string( $value ) ? $value : '';
		$label = function_exists( 'wp_strip_all_tags' ) ? wp_strip_all_tags( $label, true ) : call_user_func( 'strip_tags', $label );
		$label = preg_replace( '/[\x00-\x1F\x7F]+|\s+/u', ' ', $label ) ?? '';

		return trim( substr( $label, 0, self::MAX_LABEL_LENGTH ) );
	}

	/**
	 * @param mixed $value Candidate boolean.
	 */
	private function to_bool( $value ): bool {
		return true === $value || 1 === $value || '1' === $value || 'true' === $value || 'on' === $value;
	}

	/**
	 * @param string   $selector Candidate selector.
	 * @param string[] $targets Forbidden element targets.
	 */
	private static function contains_forbidden_target( string $selector, array $targets ): bool {
		$pattern = '/(^|[\s>+~,])(?:' . implode( '|', array_map( 'preg_quote', $targets ) ) . ')(?=$|[\s>+~,.#[:])/i';

		return 1 === preg_match( $pattern, $selector );
	}

	/**
	 * @param string $selector Candidate selector.
	 */
	private static function targets_widget_or_admin_bar( string $selector ): bool {
		return 1 === preg_match( '/(?:#wpadminbar\b|\[id=["\']?wpadminbar|#a11y-widget-root\b|\.a11y-root\b|\[data-a11y-widget\b)/i', $selector );
	}

	/**
	 * @param string $value String to inspect.
	 * @param string $open Opening character.
	 * @param string $close Closing character.
	 */
	private static function balanced( string $value, string $open, string $close ): bool {
		$level = 0;
		for ( $index = 0, $length = strlen( $value ); $index < $length; $index++ ) {
			if ( $open === $value[ $index ] ) {
				++$level;
			} elseif ( $close === $value[ $index ] && --$level < 0 ) {
				return false;
			}
		}

		return 0 === $level;
	}

	/**
	 * @param string $hook Hook name.
	 * @param mixed  $value Filtered value.
	 * @param mixed  $context Optional context.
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
