import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import vm from 'node:vm';

const php = await readFile(new URL('../includes/admin-settings.php', import.meta.url), 'utf8');
const js = await readFile(new URL('../assets/admin.js', import.meta.url), 'utf8');

test('settings tabs remain visible without JavaScript and enhance keyboard navigation', () => {
  const navStart = php.indexOf('<nav class="nav-tab-wrapper a11y-widget-admin-tabs"');
  const nav = php.slice(navStart, php.indexOf('</nav>', navStart) + 6);

  assert.match(nav, /data-a11y-settings-tabs/);
  assert.match(nav, /href="#a11y-widget-settings-features"/);
  assert.doesNotMatch(nav, /role="tablist"|role="tab"|aria-selected=|tabindex="-1"/);
  assert.match(php, /data-a11y-settings-panel-owner="features"/);
  assert.match(php, /class="a11y-widget-admin-grid"[^>]*data-a11y-settings-panel-owner="features"/);
  assert.match(php, /id="a11y-widget-settings-feedback"[^>]*data-a11y-settings-panel-owner="feedback"/);
  assert.match(js, /'ArrowRight'/);
  assert.match(js, /'ArrowLeft'/);
  assert.match(js, /'Home'/);
  assert.match(js, /'End'/);
  assert.match(js, /window\.history\.replaceState/);
  assert.doesNotMatch(js, /while \(node && node !== nextPanel\)/);
});

test('settings tabs group discontiguous form blocks by explicit owner', () => {
  class FakeClassList {
    constructor() {
      this.values = new Set();
    }

    add(value) {
      this.values.add(value);
    }

    toggle(value, force) {
      if (force) {
        this.values.add(value);
      } else {
        this.values.delete(value);
      }
    }
  }

  class FakeElement {
    constructor(tagName, id = '') {
      this.tagName = tagName;
      this.id = id;
      this.attributes = new Map();
      this.children = [];
      this.parentElement = null;
      this.className = '';
      this.classList = new FakeClassList();
      this.hidden = false;
      this.listeners = new Map();
    }

    setAttribute(name, value) {
      this.attributes.set(name, String(value));
    }

    getAttribute(name) {
      return this.attributes.has(name) ? this.attributes.get(name) : null;
    }

    removeAttribute(name) {
      this.attributes.delete(name);
      if (name === 'id') {
        this.id = '';
      }
    }

    appendChild(child) {
      if (child.parentElement) {
        const previousIndex = child.parentElement.children.indexOf(child);
        child.parentElement.children.splice(previousIndex, 1);
      }
      child.parentElement = this;
      this.children.push(child);
      return child;
    }

    insertBefore(child, reference) {
      const index = this.children.indexOf(reference);
      child.parentElement = this;
      this.children.splice(index, 0, child);
      return child;
    }

    querySelectorAll(selector) {
      if (selector === ':scope > [data-a11y-settings-panel-owner]') {
        return this.children.filter((child) => child.getAttribute('data-a11y-settings-panel-owner') !== null);
      }

      const matches = [];
      const attribute = selector.match(/^\[([^\]]+)\]$/)?.[1];
      const visit = (node) => {
        node.children.forEach((child) => {
          if (attribute && child.getAttribute(attribute) !== null) {
            matches.push(child);
          }
          visit(child);
        });
      };
      visit(this);
      return matches;
    }

    addEventListener(type, callback) {
      this.listeners.set(type, callback);
    }

    focus() {}
  }

  const root = new FakeElement('main');
  const tablist = root.appendChild(new FakeElement('nav'));
  const featuresTab = tablist.appendChild(new FakeElement('a', 'tab-features'));
  featuresTab.setAttribute('href', '#panel-features');
  featuresTab.setAttribute('data-a11y-settings-tab', '');
  featuresTab.setAttribute('data-a11y-settings-owner', 'features');
  const feedbackTab = tablist.appendChild(new FakeElement('a', 'tab-feedback'));
  feedbackTab.setAttribute('href', '#panel-feedback');
  feedbackTab.setAttribute('data-a11y-settings-tab', '');
  feedbackTab.setAttribute('data-a11y-settings-owner', 'feedback');

  const form = root.appendChild(new FakeElement('form'));
  const feedback = form.appendChild(new FakeElement('fieldset', 'panel-feedback'));
  feedback.setAttribute('data-a11y-settings-panel-owner', 'feedback');
  const saveBar = form.appendChild(new FakeElement('div'));
  const featureTools = form.appendChild(new FakeElement('section'));
  featureTools.setAttribute('data-a11y-settings-panel-owner', 'features');
  const featureGrid = form.appendChild(new FakeElement('section', 'panel-features'));
  featureGrid.setAttribute('data-a11y-settings-panel-owner', 'features');

  const findById = (node, id) => {
    if (node.id === id) return node;
    for (const child of node.children) {
      const match = findById(child, id);
      if (match) return match;
    }
    return null;
  };
  const document = {
    addEventListener() {},
    createElement: (tagName) => new FakeElement(tagName),
    getElementById: (id) => findById(root, id),
  };
  const window = {
    history: { replaceState() {} },
    location: { hash: '' },
  };

  vm.runInNewContext(js, { document, window });
  window.A11yWidgetAdminInternals.initSettingsTabs(tablist, form);

  const featuresPanel = document.getElementById('panel-features');
  const feedbackPanel = document.getElementById('panel-feedback');
  assert.equal(tablist.getAttribute('role'), 'tablist');
  assert.equal(featuresTab.getAttribute('role'), 'tab');
  assert.deepEqual(featuresPanel.children, [featureTools, featureGrid]);
  assert.deepEqual(feedbackPanel.children, [feedback]);
  assert.equal(featureGrid.parentElement, featuresPanel);
  assert.equal(saveBar.parentElement, form);
  assert.equal(featuresPanel.hidden, false);
  assert.equal(feedbackPanel.hidden, true);
});

test('feature search and filters never mutate feature checkbox values', () => {
  const filterSource = js.slice(js.indexOf('function initFeatureFilters'), js.indexOf('document.addEventListener'));
  assert.match(filterSource, /data-a11y-feature-search/);
  assert.match(filterSource, /data-a11y-feature-filter/);
  assert.match(filterSource, /card\.hidden = !visible/);
  assert.doesNotMatch(filterSource, /toggle\.checked\s*=/);
});

test('configuration import is user-bound, expiring, single-use and nonce protected', () => {
  assert.match(php, /get_current_user_id\(\), \$token/);
  assert.match(php, /10 \* MINUTE_IN_SECONDS/);
  assert.match(php, /check_admin_referer\( 'a11y_widget_confirm_configuration_import_' \. \$token \)/);
  assert.match(php, /check_admin_referer\( 'a11y_widget_cancel_configuration_import_' \. \$token \)/);

  const confirmSource = php.slice(
    php.indexOf('function a11y_widget_handle_configuration_import_confirm'),
    php.indexOf("add_action( 'admin_post_a11y_widget_confirm_configuration_import'"),
  );
  const cancelSource = php.slice(
    php.indexOf('function a11y_widget_handle_configuration_import_cancel'),
    php.indexOf("add_action( 'admin_post_a11y_widget_cancel_configuration_import'"),
  );
  const consumeSource = php.slice(
    php.indexOf('function a11y_widget_consume_configuration_import_preview'),
    php.indexOf('function a11y_widget_handle_configuration_import'),
  );
  assert.match(consumeSource, /add_option\( \$claim_key, time\(\), '', false \)/);
  assert.ok(consumeSource.indexOf('delete_transient( $key )') < consumeSource.indexOf('delete_option( $claim_key )'));
  assert.ok(confirmSource.indexOf('a11y_widget_consume_configuration_import_preview') < confirmSource.indexOf('update_option('));
  assert.match(cancelSource, /a11y_widget_consume_configuration_import_preview/);
  assert.doesNotMatch(confirmSource, /a11y_widget_get_configuration_import_preview/);
});

test('configuration import rejects unknown keys and non-canonical values', () => {
  assert.match(php, /array_diff\( array_keys\( \$imported_options \), array_keys\( \$definitions \) \)/);
  assert.match(php, /wp_json_encode\( \$raw_value \) !== wp_json_encode\( \$after \)/);
});

test('configuration payload excludes returns, internal notes and RGAA audit detail', () => {
  const definitions = php.slice(
    php.indexOf('function a11y_widget_get_configuration_option_definitions'),
    php.indexOf('function a11y_widget_get_configuration_accessibility_statement_options'),
  );
  assert.doesNotMatch(definitions, /feedback_collection_enabled|feedback_retention_days/);
  assert.match(php, /feedback_internal_notes/);
  assert.match(php, /rgaa_audit_criteria/);
  assert.match(php, /rgaa_audit_findings/);
});
