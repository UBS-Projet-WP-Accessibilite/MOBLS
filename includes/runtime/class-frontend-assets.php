<?php
/**
 * Conditional frontend asset registration and enqueue service.
 *
 * @package A11yWidget
 */

declare( strict_types=1 );

namespace MOBLS\A11yWidget\Runtime;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Registers and conditionally enqueues public widget assets.
 */
final class Frontend_Assets {

	/**
	 * Runtime asset manifest.
	 *
	 * @var Asset_Manifest
	 */
	private Asset_Manifest $manifest;

	/**
	 * Current request render intent.
	 *
	 * @var Render_Intent
	 */
	private Render_Intent $intent;

	/**
	 * Whether WordPress hooks were registered explicitly.
	 *
	 * @var bool
	 */
	private bool $hooks_registered = false;

	/**
	 * Whether the WordPress Script Modules API is active.
	 *
	 * @var bool
	 */
	private bool $uses_script_module_api = false;

	/**
	 * Constructs the frontend asset service.
	 *
	 * @param Asset_Manifest $manifest Runtime asset manifest.
	 * @param Render_Intent  $intent   Current request render intent.
	 */
	public function __construct( Asset_Manifest $manifest, Render_Intent $intent ) {
		$this->manifest = $manifest;
		$this->intent   = $intent;
	}

	/**
	 * Registers WordPress hooks after an explicit root call.
	 *
	 * @return void
	 */
	public function register_hooks(): void {
		if ( $this->hooks_registered ) {
			return;
		}

		add_action( 'wp_enqueue_scripts', array( $this, 'maybe_enqueue' ), 20 );
		add_filter( 'script_loader_tag', array( $this, 'filter_fallback_module_tag' ), 10, 3 );
		$this->hooks_registered = true;
	}

	/**
	 * Registers assets and enqueues them when rendering is intended.
	 *
	 * @return void
	 */
	public function maybe_enqueue(): void {
		$this->register_assets();

		if ( ! $this->intent->should_enqueue() ) {
			return;
		}

		$style = $this->manifest->style();
		$core  = $this->manifest->core();

		wp_enqueue_style( $style['handle'] );

		if ( $this->uses_script_module_api && function_exists( 'wp_enqueue_script_module' ) ) {
			wp_enqueue_script_module( $core['handle'] );
			return;
		}

		wp_enqueue_script( $core['handle'] );
	}

	/**
	 * Registers stylesheet and core module entries.
	 *
	 * @return void
	 */
	public function register_assets(): void {
		$style = $this->manifest->style();
		$core  = $this->manifest->core();

		wp_register_style(
			$style['handle'],
			$style['src'],
			$style['dependencies'],
			$style['version']
		);

		if ( function_exists( 'wp_register_script_module' ) ) {
			wp_register_script_module(
				$core['handle'],
				$core['src'],
				$core['dependencies'],
				$core['version']
			);
			$this->uses_script_module_api = true;
			return;
		}

		wp_register_script(
			$core['handle'],
			$core['src'],
			$core['dependencies'],
			$core['version'],
			true
		);
		$this->uses_script_module_api = false;
	}

	/**
	 * Adds module semantics to the bounded legacy fallback handle.
	 *
	 * @param string $tag    Original script tag.
	 * @param string $handle Registered script handle.
	 * @param string $src    Registered script source URL.
	 *
	 * @return string Filtered script tag.
	 */
	public function filter_fallback_module_tag( string $tag, string $handle, string $src = '' ): string {
		unset( $src );

		if ( $this->uses_script_module_api || Asset_Manifest::CORE_HANDLE !== $handle ) {
			return $tag;
		}

		if ( false !== strpos( $tag, ' type=' ) ) {
			return $tag;
		}

		$module_tag = preg_replace( '/<script\b/', '<script type="module"', $tag, 1 );

		return is_string( $module_tag ) ? $module_tag : $tag;
	}
}
