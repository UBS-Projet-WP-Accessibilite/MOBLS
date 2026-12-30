=== MOBLS A11Y Widget — Personnalisation et confort de lecture ===
Tags: accessibility, a11y, widget, reading, usability
Requires at least: 6.6
Tested up to: 7.2
Requires PHP: 8.1
Stable tag: 1.9.3
License: GPLv2 or later
License URI: https://www.gnu.org/licenses/gpl-2.0.html

An accessibility and reading comfort widget with visual, cognitive, motor, audio, and navigation preferences.

== Description ==

MOBLS A11Y Widget lets visitors adjust the presentation and selected behaviours of a WordPress page to suit their reading and interaction preferences.

The widget includes visual, cognitive, movement, reading, audio, page structure, and visual braille demonstration tools. Preferences are stored in the visitor's browser. Optional feedback is sent only when the site administrator enables the feature and the visitor submits the form.

The plugin does not audit a website, calculate accessibility conformance, replace assistive technology, or correct structural problems in site content. WCAG or RGAA conformance still depends on the theme, content, semantic structure, keyboard support, forms, media, and testing of the actual pages.

The public interface is available through automatic injection or the `[a11y_widget]` shortcode. Page builders can call `a11y_widget_enqueue_assets()` before rendering the widget. Developers can extend the widget through its documented PHP hooks and `window.A11yWidget` JavaScript API.

== Installation ==

1. Upload the plugin folder to `/wp-content/plugins/` or install the release ZIP from the WordPress Plugins screen.
2. Activate MOBLS A11Y Widget.
3. Open Settings > MOBLS A11Y to configure display, feedback, profiles, and data retention.
4. Use Settings > MOBLS A11Y > Scope and exclusions to define one transformable root and protected areas without changing page content.
5. Keep automatic injection enabled, add `[a11y_widget]` to a page, or use the explicit enqueue function for a page builder integration.

== Frequently Asked Questions ==

= Does this plugin make a website WCAG or RGAA compliant? =

No. It provides visitor preferences and comfort tools. It does not audit, certify, or automatically repair a website.

= Does the plugin send telemetry? =

No. The plugin includes no telemetry. Optional visitor feedback is stored on the WordPress site only when the administrator enables feedback and a visitor submits it.

= What happens to data when the plugin is removed? =

By default, uninstalling removes scheduled tasks but preserves settings and feedback. Administrators can explicitly enable data removal before uninstalling. This destructive preference is excluded from configuration exports.

= Can I prevent page transformations in a sensitive area? =

Yes. Add the public `data-a11y-exempt` attribute to payment, consent, CAPTCHA, media player, embedded, or other critical interface containers that must not be transformed.

= Are existing version 1 preferences supported? =

Yes. Version 1 local-storage keys and public APIs remain supported. Configuration imports accept schemas 1, 2, and 3.

= Does the block-editor panel replace an accessibility audit? =

No. It only highlights a short, local list of source-level authoring problems, items to verify, and rendered surfaces it cannot analyze. Its motion/flash inventory cannot certify pixels, video frames, external CSS, canvas, WebGL/WebGPU, or WCAG flash thresholds. Its structure/reflow inventory cannot inspect theme CSS, the final DOM or accessibility tree, responsive breakpoints, rendered target spacing, focus order, dynamic status announcements, or actual overflow. Its media/chart inventory cannot judge captions, transcripts or descriptions, infer chart meaning from pixels, inspect drawing scripts, or prove keyboard, touch, color, contrast or hover behavior. Its language/glossary inventory can only recognize declared expansions and typographic candidates; it cannot decide what is jargon, validate a definition, or prove understanding. It does not score content, block publication, store results, send text to a service, or replace the audit and evidence managed in `RGAA_Audit`.

= Does Reader view remove page content? =

No. It keeps the source DOM and critical controls in place. Non-interactive images and videos may be hidden temporarily, but each hidden visual receives a local reveal control. Linked graphics, control icons, interactive canvas, forms, status messages, tables, embedded applications, editable content, and `data-a11y-exempt` branches remain available. The view is reversible and does not decide that an image is decorative.

== Privacy ==

Public preferences are stored locally in the visitor's browser. The plugin does not transmit them to MOBLS or any external service.

When optional feedback is enabled, the rating, comment, page URL, active profile, active settings, and submission date are stored in the site's WordPress database. The IP address and browser user agent are not stored: they only feed a one-minute anti-spam fingerprint. Site administrators control retention and deletion. The plugin registers suggested privacy-policy text in WordPress.

== Developer Notes ==

The plugin retains the `[a11y_widget]` shortcode, the `window.A11yWidget.registerFeature/get/set` methods, the `a11y:toggle` event, existing `data-a11y-*` attributes, and established PHP hooks.

Version 1.6 adds the `a11y_widget_should_load_assets` and `a11y_widget_content_scope` filters, the `a11y_widget_enqueue_assets()` function, configuration export schema 2, and the `data-a11y-exempt` attribute.

Version 1.7 adds the `a11y_widget_scope_rules` and `a11y_widget_public_locale` filters and configuration export schema 3. Contextual rules are stored in `a11y_widget_scope_rules`; the public language setting is stored in `a11y_widget_public_locale`. Custom scope selectors fail closed when they do not match exactly one element. French linguistic aids remain explicitly French and are not restored automatically on non-French documents.

The integration with `RGAA_Audit` remains read-only and separate. The widget does not read audit criteria or findings and does not calculate a conformance status.

Third-party adapted icon paths, their provenance, and their applicable licences are documented in `THIRD_PARTY_LICENSES.txt`, which is included in every release archive.

== Changelog ==

= 1.9.3 =
* Fixed: saved settings were not applied again on the next page until the visitor opened their section in the panel.
* Fixed: choosing a search result did not open the setting, and the keyboard focus was lost. The Escape key then no longer closed the panel.
* Fixed: with some themes, such as Astra, search results and the reading-guide reset button were unreadable.
* Fixed: the round button at the bottom of the panel showed cropped text.

= 1.9.2 =
* Fixed: hidden features, feature and section order, logo size, quick profiles, and reading-guide targets set in the administration were ignored on the public site.
* Fixed: a French site on WordPress 6.6 or 6.7, or a French widget on a site without the French language pack, showed English text announced as French.
* Fixed: the block-editor checks ignored Custom HTML blocks on WordPress 7.2.
* Fixed: on small screens, keyboard focus could land on an invisible close button, and the panel left a gap at the bottom.
* Fixed: in the Reading section, the reading guide and the reading layout had no title and their switches had no name for screen readers. The page structure showed raw codes instead of words.
* Fixed: the settings of an inactive feature stayed on screen, so sections were very long and the button that shows these settings had no visible effect.
* Fixed: some classic themes, such as Twenty Twenty-One, replaced the button colors, so active buttons looked inactive and profile descriptions were hard to read.
* Fixed: on 320px screens, the Vision section was wider than the panel. In forced-colors mode, the panel was slightly taller than the screen.
* Fixed: the scheduled feedback purge could fail when run through WP-CLI.
* Improved: rewrote about 290 English interface texts that were poor translations.
* Tested with WordPress 7.2.

= 1.9.1 =
* Terra UX source candidate: separated active reset vs full preference wipe, progressive first screen, enriched need search, mobile sheet contract, admin preview/copy alignment.
* Added a bounded motion/flash authoring inventory with explicit source evidence, unsupported rendered surfaces, block localization, and no flash-safety certification.
* Added bounded structure/reflow authoring diagnostics for explicit language, headings, landmarks, HTML labels, status heuristics, fixed sizing, small declared targets, and dragging, with rendered-output limits.
* Added review-only media/chart authoring diagnostics for declared alternatives, controls, SVG/canvas, tabular equivalents, color-only series, and hover-oriented interactions, without pixel or equivalence claims.
* Reworked Reader view as a reversible ESM-owned model with per-visual reveal controls and explicit protection for interactive and structural content.
* Added a local language/glossary authoring laboratory for declared expansions and first-occurrence review, with no generated simplification or network request.
* Still requires real WordPress, G4 human gates, and publication rights before any release claim.

= 1.9.0 =

* Added a capability- and nonce-protected onboarding invitation without forced redirects, plus a saved-configuration preview that reuses the public renderer at 320, 390, and 1440 pixels.
* Reorganized administration into persistent panels with progressive JavaScript enhancement, feature search and state filters, and safer scope staging.
* Added a user-bound, expiring configuration-import preview with an explicit change list, confirmation, cancellation, and an export-first backup action.
* Added bounded feedback pagination and search, a new-feedback menu badge, bulk archiving, and explicit deletion of archived feedback.
* Added local block-editor guidance with bounded probable/review checks, block selection, no score, no persistence, and an explicit RGAA_Audit boundary.
* Updated the current manual G4, macOS environment preflight, and publication preflight contracts for the 1.9.0 candidate without declaring the manual checks complete.

= 1.8.0 =

* Simplified the first panel view and limited the initial profile list to three choices while keeping an active or partial profile visible through progressive disclosure.
* Synchronized profile, favourite, history, and feature states and made profile changes and global reset reversible as one bounded transaction.
* Prevented concurrent profile/reset actions, rolled failed transactions back, and restored fresh controls after lazy-group reset.
* Added visible loading, error, and retry states for deferred sections and discarded late group completions after cleanup.
* Refined help, shortcuts, and search disclosure while keeping the feedback/information footer action visible and contextually labelled when configured.

= 1.7.1 =

* Moved Help, Keyboard Shortcuts, panel placement, and Feedback/Information commands into the nominal ESM shell with focus restoration and topmost Escape handling.
* Kept supported public interactions on `widget-core.js` without downloading the legacy `widget.js` runtime.
* Added keyboard-operable administration reordering controls and a responsive save bar that exposes unsaved changes.
* Added focused static, shell, and real-WordPress contracts for the visible commands, module identity, focus, Escape, and 320/390/1440-pixel recipes.

= 1.7.0 =

* Added one-time suggestions based on supported system accessibility preferences, with explicit application and rollback.
* Added contextual content scopes and managed exclusions with a secure visual administration assistant.
* Added bounded authoring checks in the block editor without scoring or compliance claims.
* Added a public interface locale setting, schema 3 configuration exports, and French/English localization foundations.
* Hardened every global transformation to honor the configured scope, managed exemptions, and dynamically inserted content.

= 1.6.0 =

* Split the PHP runtime into focused services and keep administration code out of public requests.
* Added a module-based JavaScript core with lazy feature groups and preserved the public JavaScript API.
* Reduced initial uncompressed plugin resources below the 250 KiB release budget.
* Added resilient preference storage with an in-memory fallback when local storage is unavailable.
* Added configurable content scope, schema 2 exports, schema 1 imports, and public transformation exemptions.
* Added conditional asset loading and an explicit enqueue function for page builders.
* Added forced-colors, reduced-motion, loading-status, and reversible-transformation safeguards.
* Added reproducible packaging, static analysis, real WordPress browser tests, and automated accessibility checks.

= 1.5.1 =

* Updated the minimum requirements to WordPress 6.6 and PHP 8.1.
* Added reproducible build, translation, quality, and packaging tools.
* Added opt-in destructive uninstall behaviour and WordPress privacy-policy guidance.
* Centralized public translations and strengthened forced-colors and high-zoom presentation.

= 1.5.0 =

* Added the read-only `RGAA_Audit` integration status, feedback administration, comfort profiles, configuration import and export, local diagnostics, credits, favourites, tutorials, and responsive panel refinements.

== Upgrade Notice ==

= 1.9.2 =

Administration settings now apply to the public site again. After updating, check which features are hidden and their order.

= 1.9.0 =

Adds onboarding and administration workflows. Public APIs, browser preferences, and configuration imports are preserved.

= 1.7.0 =

Configuration schema 3 preserves schema 1 and 2 imports while adding contextual scope rules and the public interface locale.

= 1.6.0 =

Version 1.6 keeps existing public APIs and version 1 browser preferences while introducing lazy feature modules and configuration schema 2.
