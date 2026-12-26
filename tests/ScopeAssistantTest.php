<?php
/**
 * Direct tests for the scope assistant security boundary.
 */

use MOBLS\A11yWidget\Admin\Scope_Assistant;
use MOBLS\A11yWidget\Runtime\Scope_Rules;
use PHPUnit\Framework\TestCase;

require_once dirname( __DIR__ ) . '/includes/runtime/class-scope-rules.php';
require_once dirname( __DIR__ ) . '/includes/admin/class-scope-assistant.php';

final class ScopeAssistantTest extends TestCase {

	public function test_staged_json_is_bounded_by_scope_rules_sanitizer(): void {
		$json = json_encode(
			array(
				'version'    => 1,
				'scopes'     => array(
					array( 'id' => 'safe', 'selector' => 'main', 'context' => 'site', 'label' => 'Main' ),
					array( 'id' => 'unsafe', 'selector' => 'iframe', 'context' => 'site', 'label' => 'Unsafe' ),
				),
				'exemptions' => array(),
			)
		);
		$model = Scope_Assistant::sanitize_staged_json( $json, new Scope_Rules() );

		self::assertSame( array( 'safe' ), array_column( $model['scopes'], 'id' ) );
		self::assertSame( Scope_Rules::defaults(), Scope_Assistant::sanitize_staged_json( '{broken', new Scope_Rules() ) );
	}

	public function test_staged_singular_context_is_persisted_with_id_only(): void {
		$json = json_encode(
			array(
				'version'    => 1,
				'scopes'     => array( array( 'id' => 'legacy', 'selector' => 'article', 'context' => array( 'type' => 'singular', 'object_id' => 42 ), 'label' => 'Post' ) ),
				'exemptions' => array(),
			)
		);
		$model = Scope_Assistant::sanitize_staged_json( $json, new Scope_Rules() );

		self::assertSame( array( 'type' => 'singular', 'id' => 42 ), $model['scopes'][0]['context'] );
		self::assertStringNotContainsString( 'object_id', json_encode( $model ) );
	}

	public function test_preview_requires_capability_nonce_and_published_post_or_page(): void {
		$post = (object) array( 'post_type' => 'page', 'post_status' => 'publish' );
		$can = static fn( string $capability ): bool => 'manage_options' === $capability;
		$verify = static fn( string $nonce, string $action ): bool => 'valid' === $nonce && Scope_Assistant::PREVIEW_NONCE_ACTION . '42' === $action;
		$resolver = static fn( int $post_id ) => 42 === $post_id ? $post : null;

		self::assertTrue( Scope_Assistant::authorize_preview( 42, 'valid', $can, $verify, $resolver ) );
		self::assertFalse( Scope_Assistant::authorize_preview( 42, 'bad', $can, $verify, $resolver ) );
		self::assertFalse( Scope_Assistant::authorize_preview( 42, 'valid', static fn(): bool => false, $verify, $resolver ) );

		$post->post_status = 'draft';
		self::assertFalse( Scope_Assistant::authorize_preview( 42, 'valid', $can, $verify, $resolver ) );
		$post->post_status = 'publish';
		$post->post_type = 'attachment';
		self::assertFalse( Scope_Assistant::authorize_preview( 42, 'valid', $can, $verify, $resolver ) );
	}

	public function test_save_handler_source_pairs_capability_nonce_and_sanitized_option_write(): void {
		$source = file_get_contents( dirname( __DIR__ ) . '/includes/admin/class-scope-assistant.php' );

		self::assertStringContainsString( "current_user_can( 'manage_options' )", $source );
		self::assertStringContainsString( 'check_admin_referer( self::SAVE_NONCE_ACTION, self::SAVE_NONCE_NAME )', $source );
		self::assertStringContainsString( 'self::sanitize_staged_json', $source );
		self::assertStringContainsString( 'update_option( Scope_Rules::OPTION_NAME, $model, false )', $source );
		self::assertStringNotContainsString( 'wp_remote_get', $source );
		self::assertStringNotContainsString( 'wp_remote_post', $source );
	}
}
