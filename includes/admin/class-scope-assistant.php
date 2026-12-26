<?php
/**
 * Same-origin scope assistant admin page and preview bridge.
 *
 * @package A11yWidget
 */

declare( strict_types=1 );

namespace MOBLS\A11yWidget\Admin;

use MOBLS\A11yWidget\Runtime\Scope_Rules;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

// phpcs:disable Generic.Commenting.DocComment.MissingShort -- Internal typed helpers are documented inline.

/**
 * Owns the opt-in admin page and its authenticated frontend preview.
 */
final class Scope_Assistant {

	public const PAGE_SLUG            = 'a11y-widget-scope';
	public const SAVE_ACTION          = 'a11y_widget_save_scope_assistant';
	public const SAVE_NONCE_ACTION    = 'a11y_widget_scope_assistant_save';
	public const SAVE_NONCE_NAME      = 'a11y_widget_scope_assistant_nonce';
	public const PREVIEW_QUERY        = 'a11y_widget_scope_preview';
	public const PREVIEW_NONCE_QUERY  = 'a11y_widget_scope_preview_nonce';
	public const PREVIEW_NONCE_ACTION = 'a11y_widget_scope_preview_v1_';
	public const PROTOCOL             = 'a11y-widget-scope-assistant';
	public const VERSION              = 1;

	/** @var string Hook suffix for page-specific assets. */
	private static string $page_hook = '';

	/** Registers the module hooks explicitly. */
	public static function register_hooks(): void {
		add_action( 'admin_menu', array( self::class, 'register_page' ), 30 );
		add_action( 'admin_enqueue_scripts', array( self::class, 'enqueue_admin_assets' ) );
		add_action( 'admin_post_' . self::SAVE_ACTION, array( self::class, 'handle_save' ) );
		add_action( 'wp_enqueue_scripts', array( self::class, 'enqueue_preview_assets' ), 30 );
	}

	/** Registers the assistant beneath the existing plugin menu. */
	public static function register_page(): void {
		self::$page_hook = (string) add_submenu_page(
			'a11y-widget',
			__( 'Scope assistant', 'a11y-widget' ),
			__( 'Scope assistant', 'a11y-widget' ),
			'manage_options',
			self::PAGE_SLUG,
			array( self::class, 'render_page' )
		);
	}

	/**
	 * Converts staged JSON to the canonical public model.
	 *
	 * @param mixed       $json Untrusted staged JSON.
	 * @param Scope_Rules $rules Scope rule sanitizer.
	 * @return array{version:int,scopes:array,exemptions:array}
	 */
	public static function sanitize_staged_json( $json, Scope_Rules $rules ): array {
		if ( ! is_string( $json ) || strlen( $json ) > 131072 ) {
			return Scope_Rules::defaults();
		}
		$decoded = json_decode( $json, true );

		return $rules->sanitize( is_array( $decoded ) ? $decoded : Scope_Rules::defaults() );
	}

	/**
	 * Applies all preview authorization checks without resolving a remote URL.
	 *
	 * @param int      $post_id Post ID.
	 * @param string   $nonce Preview nonce.
	 * @param callable $can Capability resolver.
	 * @param callable $verify Nonce resolver.
	 * @param callable $post_resolver Post resolver.
	 */
	public static function authorize_preview( int $post_id, string $nonce, callable $can, callable $verify, callable $post_resolver ): bool {
		if ( $post_id <= 0 || ! $can( 'manage_options' ) || ! $verify( $nonce, self::PREVIEW_NONCE_ACTION . $post_id ) ) {
			return false;
		}
		$post = $post_resolver( $post_id );

		return is_object( $post )
			&& in_array( $post->post_type ?? '', array( 'post', 'page' ), true )
			&& 'publish' === ( $post->post_status ?? '' );
	}

	/**
	 * Enqueues assets only on the assistant admin page.
	 *
	 * @param string $hook_suffix Current admin page hook suffix.
	 */
	public static function enqueue_admin_assets( string $hook_suffix ): void {
		if ( self::$page_hook !== $hook_suffix || ! current_user_can( 'manage_options' ) || ! defined( 'A11Y_WIDGET_URL' ) || ! defined( 'A11Y_WIDGET_VERSION' ) ) {
			return;
		}
		self::enqueue_assets();
		wp_add_inline_script(
			'a11y-widget-scope-assistant',
			'window.a11yScopeAssistant=' . wp_json_encode(
				array(
					'mode'     => 'admin',
					'protocol' => self::PROTOCOL,
					'version'  => self::VERSION,
					'origin'   => self::site_origin(),
				)
			) . ';',
			'before'
		);
	}

	/** Enqueues the selector bridge only for an authorized preview request. */
	public static function enqueue_preview_assets(): void {
		$post_id = get_queried_object_id();
		$nonce   = isset( $_GET[ self::PREVIEW_NONCE_QUERY ] ) ? sanitize_text_field( wp_unslash( $_GET[ self::PREVIEW_NONCE_QUERY ] ) ) : ''; // phpcs:ignore WordPress.Security.NonceVerification.Recommended -- Verified below.
		$flag    = isset( $_GET[ self::PREVIEW_QUERY ] ) ? sanitize_text_field( wp_unslash( $_GET[ self::PREVIEW_QUERY ] ) ) : ''; // phpcs:ignore WordPress.Security.NonceVerification.Recommended -- Verified below.
		if ( '1' !== $flag || ! self::authorize_preview( $post_id, $nonce, 'current_user_can', 'wp_verify_nonce', 'get_post' ) || ! defined( 'A11Y_WIDGET_URL' ) || ! defined( 'A11Y_WIDGET_VERSION' ) ) {
			return;
		}

		self::enqueue_assets();
		wp_add_inline_script(
			'a11y-widget-scope-assistant',
			'window.a11yScopeAssistant=' . wp_json_encode(
				array(
					'mode'     => 'preview',
					'protocol' => self::PROTOCOL,
					'version'  => self::VERSION,
					'origin'   => self::site_origin(),
					'postId'   => $post_id,
				)
			) . ';',
			'before'
		);
	}

	/** Persists only a nonce-protected, sanitized staged model. */
	public static function handle_save(): void {
		if ( ! current_user_can( 'manage_options' ) ) {
			wp_die( esc_html__( 'You do not have the required permission.', 'a11y-widget' ), '', array( 'response' => 403 ) );
		}
		check_admin_referer( self::SAVE_NONCE_ACTION, self::SAVE_NONCE_NAME );
		$json  = isset( $_POST['a11y_widget_scope_rules_json'] ) ? sanitize_textarea_field( wp_unslash( $_POST['a11y_widget_scope_rules_json'] ) ) : '';
		$model = self::sanitize_staged_json( $json, new Scope_Rules() );
		update_option( Scope_Rules::OPTION_NAME, $model, false );
		wp_safe_redirect( add_query_arg( 'updated', '1', admin_url( 'admin.php?page=' . self::PAGE_SLUG ) ) );
		exit;
	}

	/** Renders the bounded admin application and same-origin iframe. */
	public static function render_page(): void {
		if ( ! current_user_can( 'manage_options' ) ) {
			wp_die( esc_html__( 'You do not have the required permission.', 'a11y-widget' ), '', array( 'response' => 403 ) );
		}

		$preview_id = isset( $_GET['preview_id'] ) ? absint( $_GET['preview_id'] ) : 0; // phpcs:ignore WordPress.Security.NonceVerification.Recommended -- Read-only selection.
		$post       = self::published_post( $preview_id );
		$stored     = ( new Scope_Rules() )->sanitize( get_option( Scope_Rules::OPTION_NAME, Scope_Rules::defaults() ) );
		$posts      = get_posts(
			array(
				'post_type'      => array( 'page', 'post' ),
				'post_status'    => 'publish',
				'posts_per_page' => 100,
				'orderby'        => 'title',
				'order'          => 'ASC',
			)
		);
		?>
		<div class="wrap a11y-scope-assistant" data-scope-assistant-admin>
			<h1><?php esc_html_e( 'Scope assistant', 'a11y-widget' ); ?></h1>
			<p><?php esc_html_e( 'Choose a published page, then visually select a scope or exemption. No content is modified.', 'a11y-widget' ); ?></p>
			<form method="get" class="a11y-scope-assistant__picker">
				<input type="hidden" name="page" value="<?php echo esc_attr( self::PAGE_SLUG ); ?>">
				<label for="a11y-scope-page-search"><?php esc_html_e( 'Search published pages and posts', 'a11y-widget' ); ?></label>
				<input type="search" id="a11y-scope-page-search" data-scope-page-search autocomplete="off">
				<label for="a11y-scope-preview-id"><?php esc_html_e( 'Page to preview', 'a11y-widget' ); ?></label>
				<select id="a11y-scope-preview-id" name="preview_id" data-scope-page-select>
					<option value="0"><?php esc_html_e( 'Select a published page or post', 'a11y-widget' ); ?></option>
					<?php foreach ( $posts as $candidate ) : ?>
						<option value="<?php echo esc_attr( (string) $candidate->ID ); ?>" <?php selected( $preview_id, $candidate->ID ); ?>><?php echo esc_html( get_the_title( $candidate ) ); ?></option>
					<?php endforeach; ?>
				</select>
				<div class="a11y-scope-assistant__pagination">
					<button type="button" class="button" data-scope-page-prev><?php esc_html_e( 'Previous results', 'a11y-widget' ); ?></button>
					<button type="button" class="button" data-scope-page-next><?php esc_html_e( 'Next results', 'a11y-widget' ); ?></button>
				</div>
				<p class="a11y-scope-assistant__picker-status" data-scope-page-status aria-live="polite"></p>
				<button class="button"><?php esc_html_e( 'Open preview', 'a11y-widget' ); ?></button>
			</form>

			<div class="a11y-scope-assistant__workspace">
				<section class="a11y-scope-assistant__controls" aria-labelledby="a11y-scope-rules-title">
					<h2 id="a11y-scope-rules-title"><?php esc_html_e( 'Prepared rules', 'a11y-widget' ); ?></h2>
					<div class="a11y-scope-assistant__mode" role="group" aria-label="<?php esc_attr_e( 'Rule type', 'a11y-widget' ); ?>">
						<button type="button" class="button button-primary" data-scope-mode="scope" aria-pressed="true"><?php esc_html_e( 'Scope', 'a11y-widget' ); ?></button>
						<button type="button" class="button" data-scope-mode="exemption" aria-pressed="false"><?php esc_html_e( 'Exemption', 'a11y-widget' ); ?></button>
					</div>
					<label for="a11y-scope-context"><?php esc_html_e( 'Context', 'a11y-widget' ); ?></label>
					<select id="a11y-scope-context" data-scope-context>
						<option value="site"><?php esc_html_e( 'Entire site', 'a11y-widget' ); ?></option>
						<option value="front_page"><?php esc_html_e( 'Home page', 'a11y-widget' ); ?></option>
						<?php
						if ( $post ) :
							?>
							<?php // translators: %d is the selected published post or page ID. ?>
							<option value="singular" data-id="<?php echo esc_attr( (string) $post->ID ); ?>"><?php echo esc_html( sprintf( __( 'This post (#%d)', 'a11y-widget' ), $post->ID ) ); ?></option><?php endif; ?>
					</select>
					<div data-scope-candidate aria-live="polite"></div>
					<ul class="a11y-scope-assistant__rules" data-scope-rules-list></ul>
					<form method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>" data-scope-save-form>
						<input type="hidden" name="action" value="<?php echo esc_attr( self::SAVE_ACTION ); ?>">
						<?php wp_nonce_field( self::SAVE_NONCE_ACTION, self::SAVE_NONCE_NAME ); ?>
						<textarea hidden name="a11y_widget_scope_rules_json" data-scope-rules-json><?php echo esc_textarea( wp_json_encode( $stored ) ); ?></textarea>
						<button class="button button-primary"><?php esc_html_e( 'Save', 'a11y-widget' ); ?></button>
						<button type="button" class="button" data-scope-undo disabled><?php esc_html_e( 'Undo last change', 'a11y-widget' ); ?></button>
						<button type="button" class="button" data-scope-cancel><?php esc_html_e( 'Cancel', 'a11y-widget' ); ?></button>
						<button type="button" class="button button-link-delete" data-scope-reset><?php esc_html_e( 'Reset', 'a11y-widget' ); ?></button>
					</form>
					<p class="a11y-scope-assistant__status" data-scope-status aria-live="polite"></p>
				</section>
				<section class="a11y-scope-assistant__preview" aria-label="<?php esc_attr_e( 'Page preview', 'a11y-widget' ); ?>">
					<?php if ( $post ) : ?>
						<iframe data-scope-preview title="<?php esc_attr_e( 'Visual scope selection', 'a11y-widget' ); ?>" src="<?php echo esc_url( self::preview_url( $post->ID ) ); ?>"></iframe>
						<?php
					else :
						?>
						<p><?php esc_html_e( 'Choose a post to get started.', 'a11y-widget' ); ?></p><?php endif; ?>
				</section>
			</div>
		</div>
		<?php
	}

	/** Enqueues the shared assistant assets. */
	private static function enqueue_assets(): void {
		wp_enqueue_style( 'a11y-widget-scope-assistant', A11Y_WIDGET_URL . 'assets/scope-assistant.css', array(), A11Y_WIDGET_VERSION );
		wp_enqueue_script( 'a11y-widget-scope-assistant', A11Y_WIDGET_URL . 'assets/scope-assistant.js', array( 'wp-i18n' ), A11Y_WIDGET_VERSION, true );
		if ( function_exists( 'wp_set_script_translations' ) ) {
			wp_set_script_translations( 'a11y-widget-scope-assistant', 'a11y-widget', A11Y_WIDGET_PATH . 'languages' );
		}
	}

	/**
	 * Returns a published post/page or null.
	 *
	 * @param int $post_id Candidate post ID.
	 */
	private static function published_post( int $post_id ): ?\WP_Post {
		$post = $post_id > 0 ? get_post( $post_id ) : null;

		return $post instanceof \WP_Post && in_array( $post->post_type, array( 'post', 'page' ), true ) && 'publish' === $post->post_status ? $post : null;
	}

	/**
	 * Builds a server-owned same-origin preview URL.
	 *
	 * @param int $post_id Published post or page ID.
	 */
	private static function preview_url( int $post_id ): string {
		return add_query_arg(
			array(
				self::PREVIEW_QUERY       => '1',
				self::PREVIEW_NONCE_QUERY => wp_create_nonce( self::PREVIEW_NONCE_ACTION . $post_id ),
			),
			get_permalink( $post_id )
		);
	}

	/** Returns only the canonical site origin. */
	private static function site_origin(): string {
		$parts = wp_parse_url( home_url( '/' ) );
		if ( ! is_array( $parts ) || ! isset( $parts['scheme'], $parts['host'] ) ) {
			return '';
		}

		return strtolower( $parts['scheme'] . '://' . $parts['host'] ) . ( isset( $parts['port'] ) ? ':' . (int) $parts['port'] : '' );
	}
}

// phpcs:enable Generic.Commenting.DocComment.MissingShort

if ( function_exists( 'add_action' ) ) {
	Scope_Assistant::register_hooks();
}
