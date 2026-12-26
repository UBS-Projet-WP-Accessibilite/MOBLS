<?php
/**
 * Cron lifecycle service.
 *
 * @package A11yWidget
 */

declare( strict_types=1 );

namespace MOBLS\A11yWidget\Runtime;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Registers and clears the feedback-retention cron lifecycle.
 */
final class Cron_Lifecycle {

	/**
	 * Stable feedback-retention event hook.
	 *
	 * @var string
	 */
	public const DEFAULT_HOOK = 'a11y_widget_daily_feedback_retention';

	/**
	 * Scheduled event hook.
	 *
	 * @var string
	 */
	private string $hook;

	/**
	 * Scheduled recurrence key.
	 *
	 * @var string
	 */
	private string $recurrence;

	/**
	 * Delay before the first event in seconds.
	 *
	 * @var int
	 */
	private int $initial_delay;

	/**
	 * Whether WordPress hooks were registered explicitly.
	 *
	 * @var bool
	 */
	private bool $hooks_registered = false;

	/**
	 * Constructs the cron lifecycle service.
	 *
	 * @param string $hook          Scheduled event hook.
	 * @param string $recurrence    Scheduled recurrence key.
	 * @param int    $initial_delay Delay before the first event in seconds.
	 */
	public function __construct(
		string $hook = self::DEFAULT_HOOK,
		string $recurrence = 'daily',
		int $initial_delay = 3600
	) {
		$this->hook          = $hook;
		$this->recurrence    = $recurrence;
		$this->initial_delay = max( 0, $initial_delay );
	}

	/**
	 * Registers runtime and plugin lifecycle hooks after an explicit root call.
	 *
	 * @param string $plugin_file Absolute path to the main plugin file.
	 *
	 * @return void
	 */
	public function register_hooks( string $plugin_file ): void {
		if ( $this->hooks_registered ) {
			return;
		}

		add_action( 'init', array( $this, 'ensure_scheduled' ) );
		register_activation_hook( $plugin_file, array( $this, 'activate' ) );
		register_deactivation_hook( $plugin_file, array( $this, 'deactivate' ) );
		$this->hooks_registered = true;
	}

	/**
	 * Schedules maintenance on plugin activation.
	 *
	 * @return void
	 */
	public function activate(): void {
		$this->ensure_scheduled();
	}

	/**
	 * Clears maintenance on plugin deactivation.
	 *
	 * @return void
	 */
	public function deactivate(): void {
		$this->clear_scheduled();
	}

	/**
	 * Ensures one feedback-retention event is scheduled.
	 *
	 * @return void
	 */
	public function ensure_scheduled(): void {
		if ( false !== wp_next_scheduled( $this->hook ) ) {
			return;
		}

		wp_schedule_event( time() + $this->initial_delay, $this->recurrence, $this->hook );
	}

	/**
	 * Clears every scheduled feedback-retention event.
	 *
	 * @return void
	 */
	public function clear_scheduled(): void {
		if ( function_exists( 'wp_clear_scheduled_hook' ) ) {
			wp_clear_scheduled_hook( $this->hook );
			return;
		}

		$timestamp = wp_next_scheduled( $this->hook );

		while ( false !== $timestamp ) {
			wp_unschedule_event( $timestamp, $this->hook );
			$timestamp = wp_next_scheduled( $this->hook );
		}
	}
}
