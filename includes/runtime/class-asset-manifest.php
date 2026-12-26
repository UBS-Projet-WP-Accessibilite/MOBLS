<?php
/**
 * Runtime asset manifest.
 *
 * @package A11yWidget
 */

declare( strict_types=1 );

namespace MOBLS\A11yWidget\Runtime;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Resolves stable asset metadata for the frontend runtime.
 */
final class Asset_Manifest {

	/**
	 * Public stylesheet handle.
	 *
	 * @var string
	 */
	public const STYLE_HANDLE = 'a11y-widget';

	/**
	 * Public core module handle.
	 *
	 * @var string
	 */
	public const CORE_HANDLE = 'a11y-widget-core';

	/**
	 * Plugin base URL.
	 *
	 * @var string
	 */
	private string $base_url;

	/**
	 * Plugin base filesystem path.
	 *
	 * @var string
	 */
	private string $base_path;

	/**
	 * Public plugin version.
	 *
	 * @var string
	 */
	private string $version;

	/**
	 * Stylesheet path relative to the plugin root.
	 *
	 * @var string
	 */
	private string $style_relative_path;

	/**
	 * Core module path relative to the plugin root.
	 *
	 * @var string
	 */
	private string $core_relative_path;

	/**
	 * Constructs an asset manifest from plugin bootstrap values.
	 *
	 * Root integration should pass A11Y_WIDGET_URL, A11Y_WIDGET_PATH, and
	 * A11Y_WIDGET_VERSION explicitly. The constant fallback preserves the
	 * version contract during staged integration.
	 *
	 * @param string      $base_url            Plugin base URL.
	 * @param string      $base_path           Plugin base filesystem path.
	 * @param string|null $version             Public plugin version.
	 * @param string      $style_relative_path Stylesheet path relative to the plugin root.
	 * @param string      $core_relative_path  Core module path relative to the plugin root.
	 */
	public function __construct(
		string $base_url,
		string $base_path,
		?string $version = null,
		string $style_relative_path = 'assets/widget.css',
		string $core_relative_path = 'assets/widget-core.js'
	) {
		$this->base_url            = rtrim( $base_url, '/\\' ) . '/';
		$this->base_path           = rtrim( $base_path, '/\\' ) . DIRECTORY_SEPARATOR;
		$this->version             = $version ?? ( defined( 'A11Y_WIDGET_VERSION' ) ? (string) constant( 'A11Y_WIDGET_VERSION' ) : '0.0.0' );
		$this->style_relative_path = ltrim( $style_relative_path, '/\\' );
		$this->core_relative_path  = ltrim( $core_relative_path, '/\\' );
	}

	/**
	 * Returns stylesheet metadata.
	 *
	 * @return array<string, mixed> Stylesheet asset metadata.
	 */
	public function style(): array {
		return $this->entry( self::STYLE_HANDLE, $this->style_relative_path );
	}

	/**
	 * Returns core module metadata.
	 *
	 * @return array<string, mixed> Core module asset metadata.
	 */
	public function core(): array {
		return $this->entry( self::CORE_HANDLE, $this->core_relative_path );
	}

	/**
	 * Builds metadata for an asset entry.
	 *
	 * @param string $handle        Registered WordPress asset handle.
	 * @param string $relative_path Asset path relative to the plugin root.
	 *
	 * @return array<string, mixed> Asset metadata.
	 */
	private function entry( string $handle, string $relative_path ): array {
		$path     = $this->base_path . str_replace( array( '/', '\\' ), DIRECTORY_SEPARATOR, $relative_path );
		$src      = $this->base_url . str_replace( '\\', '/', $relative_path );
		$modified = is_file( $path ) ? filemtime( $path ) : false;
		$version  = false === $modified ? $this->version : $this->version . '-' . $modified;

		return array(
			'handle'       => $handle,
			'src'          => $src,
			'path'         => $path,
			'version'      => $version,
			'dependencies' => array(),
		);
	}
}
