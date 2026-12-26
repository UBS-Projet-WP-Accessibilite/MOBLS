<?php
/**
 * Frontend render-intent decision service.
 *
 * @package A11yWidget
 */

declare( strict_types=1 );

namespace MOBLS\A11yWidget\Runtime;

use Closure;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Determines whether the current request intends to render the widget.
 */
final class Render_Intent {

	/**
	 * Auto-injection decision resolver.
	 *
	 * @var Closure
	 */
	private Closure $auto_injection_resolver;

	/**
	 * Current public content resolver.
	 *
	 * @var Closure
	 */
	private Closure $content_resolver;

	/**
	 * Root-owned public decision filter.
	 *
	 * @var Closure
	 */
	private Closure $public_decision_filter;

	/**
	 * Public shortcode tag.
	 *
	 * @var string
	 */
	private string $shortcode_tag;

	/**
	 * Constructs a render-intent service from root-owned callbacks.
	 *
	 * @param callable $auto_injection_resolver Resolves public auto-injection.
	 * @param callable $content_resolver        Resolves detectable current content.
	 * @param callable $public_decision_filter  Applies the root-owned public filter.
	 * @param string   $shortcode_tag           Public shortcode tag.
	 */
	public function __construct(
		callable $auto_injection_resolver,
		callable $content_resolver,
		callable $public_decision_filter,
		string $shortcode_tag = 'a11y_widget'
	) {
		$this->auto_injection_resolver = Closure::fromCallable( $auto_injection_resolver );
		$this->content_resolver        = Closure::fromCallable( $content_resolver );
		$this->public_decision_filter  = Closure::fromCallable( $public_decision_filter );
		$this->shortcode_tag           = $shortcode_tag;
	}

	/**
	 * Determines whether frontend assets should be enqueued.
	 *
	 * @return bool True when the request intends to render the widget.
	 */
	public function should_enqueue(): bool {
		$auto_injection_resolver = $this->auto_injection_resolver;
		$content_resolver        = $this->content_resolver;
		$public_decision_filter  = $this->public_decision_filter;
		$auto_injection          = (bool) $auto_injection_resolver();
		$content                 = (string) $content_resolver();
		$shortcode_detected      = $this->contains_shortcode( $content );
		$decision                = $auto_injection || $shortcode_detected;

		return (bool) $public_decision_filter(
			$decision,
			array(
				'auto_injection'     => $auto_injection,
				'shortcode_detected' => $shortcode_detected,
				'shortcode'          => $this->shortcode_tag,
			)
		);
	}

	/**
	 * Detects the widget shortcode in known content.
	 *
	 * @param string $content Public content to inspect.
	 *
	 * @return bool True when the widget shortcode is detectable.
	 */
	public function contains_shortcode( string $content ): bool {
		if ( '' === trim( $content ) ) {
			return false;
		}

		if ( function_exists( 'has_shortcode' ) ) {
			return has_shortcode( $content, $this->shortcode_tag );
		}

		$tag = preg_quote( $this->shortcode_tag, '/' );

		return 1 === preg_match( '/\[' . $tag . '(?:\s|\]|\/)/', $content );
	}
}
