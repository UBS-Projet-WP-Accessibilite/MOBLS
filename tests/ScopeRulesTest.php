<?php
/**
 * Tests for the public scope and exemption contract.
 */

use MOBLS\A11yWidget\Runtime\Scope_Rules;
use PHPUnit\Framework\TestCase;

require_once dirname( __DIR__ ) . '/includes/runtime/class-scope-rules.php';

final class ScopeRulesTest extends TestCase {

	private function entry( string $id, string $selector, $context = 'site', string $label = '' ): array {
		return compact( 'id', 'selector', 'context', 'label' );
	}

	public function test_canonical_contract_contains_only_version_scopes_and_exemptions(): void {
		$model = ( new Scope_Rules() )->sanitize(
			array(
				'version'    => 1,
				'scopes'     => array( $this->entry( 'Main Area', 'main', 'site', '<b>Main</b>' ) ),
				'exemptions' => array( $this->entry( 'Media', 'iframe', 'site', 'Media') ),
				'rules'      => array( array( 'legacy' => true ) ),
			)
		);

		self::assertSame( array( 'version', 'scopes', 'exemptions' ), array_keys( $model ) );
		self::assertSame( array( 'id', 'selector', 'context', 'label' ), array_keys( $model['scopes'][0] ) );
		self::assertSame( 'main-area', $model['scopes'][0]['id'] );
		self::assertSame( 'Main', $model['scopes'][0]['label'] );
		self::assertSame( 'iframe', $model['exemptions'][0]['selector'] );
	}

	public function test_scope_and_exemption_selector_policies_are_distinct(): void {
		$service = new Scope_Rules();
		$model   = $service->sanitize(
			array(
				'version'    => 1,
				'scopes'     => array_map( fn( string $selector ): array => $this->entry( 's-' . md5( $selector ), $selector ), array( 'main', 'html', 'body', '*', '#a11y-widget-root', '#wpadminbar', 'iframe', 'embed', 'object', '.item:hover' ) ),
				'exemptions' => array_map( fn( string $selector ): array => $this->entry( 'e-' . md5( $selector ), $selector ), array( 'iframe', 'embed', 'object', 'video', 'audio', 'img', 'html', 'body', '*', '#a11y-widget-root', '#wpadminbar', '.item:nth-child(2)' ) ),
			)
		);

		self::assertSame( array( 'main' ), array_column( $model['scopes'], 'selector' ) );
		self::assertSame( array( 'iframe', 'embed', 'object', 'video', 'audio', 'img' ), array_column( $model['exemptions'], 'selector' ) );
	}

	public function test_grouped_and_manifestly_generated_selectors_are_rejected_without_editorial_false_positives(): void {
		$service = new Scope_Rules();
		$model   = $service->sanitize(
			array(
				'version'    => 1,
				'scopes'     => array_map(
					fn( string $selector ): array => $this->entry( 'selector-' . md5( $selector ), $selector ),
					array( '.foo, .bar', '.elementor-element-a1b2c3d4', '.fl-node-123456', '#css-a1b2c3d4', '#checkout', '.content-42', '[data-region="main"]' )
				),
				'exemptions' => array(),
			)
		);

		self::assertSame( array( '#checkout', '.content-42', '[data-region="main"]' ), array_column( $model['scopes'], 'selector' ) );
	}

	public function test_singular_requires_a_positive_id_and_total_is_limited_to_fifty(): void {
		$scopes = array(
			$this->entry( 'invalid-singular', 'article', array( 'type' => 'singular', 'id' => 0 ) ),
			$this->entry( 'valid-singular', 'article', array( 'type' => 'singular', 'id' => 42 ) ),
		);
		for ( $index = 0; $index < 60; $index++ ) {
			$scopes[] = $this->entry( 'site-' . $index, '.content-' . $index );
		}

		$model = ( new Scope_Rules() )->sanitize( array( 'version' => 1, 'scopes' => $scopes, 'exemptions' => array( $this->entry( 'late', 'video' ) ) ) );

		self::assertCount( 50, $model['scopes'] );
		self::assertSame( array(), $model['exemptions'] );
		self::assertSame( array( 'type' => 'singular', 'id' => 42 ), $model['scopes'][0]['context'] );
		self::assertArrayNotHasKey( 'object_id', $model['scopes'][0]['context'] );
	}

	public function test_legacy_object_id_is_accepted_but_never_re_emitted(): void {
		$model = ( new Scope_Rules() )->sanitize(
			array(
				'version'    => 1,
				'scopes'     => array( $this->entry( 'legacy', 'article', array( 'type' => 'singular', 'object_id' => 42 ) ) ),
				'exemptions' => array(),
			)
		);

		self::assertSame( array( 'type' => 'singular', 'id' => 42 ), $model['scopes'][0]['context'] );
		self::assertStringNotContainsString( 'object_id', json_encode( $model ) );
	}

	public function test_public_filter_is_exact_and_filtered_data_is_resanitized(): void {
		$hooks   = array();
		$filter  = static function ( string $hook, $value ) use ( &$hooks ) {
			$hooks[] = $hook;
			if ( 'a11y_widget_scope_rules' === $hook ) {
				$value['scopes'][]     = array( 'id' => 'bad', 'selector' => 'iframe', 'context' => 'site', 'label' => 'Bad' );
				$value['exemptions'][] = array( 'id' => 'good', 'selector' => 'iframe', 'context' => 'site', 'label' => 'Good' );
			}

			return $value;
		};
		$model = ( new Scope_Rules( $filter ) )->sanitize( Scope_Rules::defaults() );

		self::assertSame( array( 'a11y_widget_scope_rules' ), $hooks );
		self::assertSame( array(), $model['scopes'] );
		self::assertSame( array( 'iframe' ), array_column( $model['exemptions'], 'selector' ) );
	}

	public function test_resolver_preserves_canonical_entries_for_applicable_contexts(): void {
		$model = array(
			'version'    => 1,
			'scopes'     => array(
				$this->entry( 'site', 'main', 'site', 'Site'),
				$this->entry( 'front', '.home', 'front_page', 'Front'),
				$this->entry( 'post', 'article', array( 'type' => 'singular', 'id' => 42 ), 'Post'),
			),
			'exemptions' => array( $this->entry( 'media', 'video', 'site', 'Media') ),
		);

		$resolved = ( new Scope_Rules() )->resolve( $model, array( 'is_front_page' => false, 'is_singular' => true, 'object_id' => 42 ) );

		self::assertSame( array( 'site', 'post' ), array_column( $resolved['scopes'], 'id' ) );
		self::assertSame( array( 'media' ), array_column( $resolved['exemptions'], 'id' ) );
		self::assertSame( array( 'id', 'selector', 'context', 'label' ), array_keys( $resolved['scopes'][0] ) );
		self::assertSame( array( 'type' => 'singular', 'id' => 42 ), $resolved['scopes'][1]['context'] );
	}
}
