function normalize(value) {
  const input = typeof value === 'string' ? value : '';
  return input.normalize?.('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, ' ').trim() ?? input;
}

function compact(element, fallback = '') {
  const value = String(element?.textContent ?? '').replace(/\s+/g, ' ').trim();
  return value ? (value.length > 120 ? `${value.slice(0, 117)}…` : value) : fallback;
}

function setting(feature, key, fallback = '') {
  return feature?.settings && Object.hasOwn(feature.settings, key) ? feature.settings[key] : fallback;
}

function textSetting(feature, key, fallback = '') {
  const value = setting(feature, key, fallback);
  return typeof value === 'string' ? value.trim() : fallback;
}

function translator(i18n) {
  return (key, fallback = '', replacements = {}) => {
    const translated = i18n?.t?.(key, '') ?? '';
    let value = translated && translated !== key ? translated : fallback;
    Object.entries(replacements).forEach(([name, replacement]) => {
      value = String(value).split(`{${name}}`).join(String(replacement));
    });
    return String(value);
  };
}

function structuredGlossaryEntries(i18n) {
  const direct = i18n?.glossary_entries ?? i18n?.glossaryEntries;
  if (Array.isArray(direct)) return direct;
  if (typeof i18n?.getStructured !== 'function') return [];
  try {
    const entries = i18n.getStructured('glossary_entries');
    return Array.isArray(entries) ? entries : [];
  } catch {
    return [];
  }
}

export function normalizeGlossaryEntries(entries) {
  if (!Array.isArray(entries)) return [];
  const seen = new Set();
  return entries.flatMap((entry) => {
    if (!entry || typeof entry !== 'object' || Array.isArray(entry)) return [];
    const term = typeof entry.term === 'string' ? entry.term.replace(/\s+/g, ' ').trim() : '';
    const definition = typeof entry.definition === 'string' ? entry.definition.replace(/\s+/g, ' ').trim() : '';
    const key = normalize(term);
    if (!key || !definition || seen.has(key)) return [];
    seen.add(key);
    const aliases = Array.isArray(entry.aliases)
      ? [...new Set(entry.aliases.filter((alias) => typeof alias === 'string').map((alias) => alias.replace(/\s+/g, ' ').trim()).filter(Boolean))]
      : [];
    return [{ term, definition, aliases }];
  });
}

function append(parent, tag, className = '', value = '') {
  const node = parent.ownerDocument.createElement(tag);
  if (className) node.className = className;
  if (value) node.textContent = value;
  parent.appendChild(node);
  return node;
}

export function initialize(scope) {
  const { document, window, toolkit } = scope;
  const t = translator(scope.i18n);
  const listeners = new Set();

  function copy(feature, settingKey, translationKey) {
    return textSetting(feature, settingKey, t(translationKey));
  }

  function listen(target, name, handler, options) {
    target?.addEventListener?.(name, handler, options);
    const remove = () => target?.removeEventListener?.(name, handler, options);
    listeners.add(remove);
    return remove;
  }
  scope.onCleanup(() => {
    listeners.forEach((remove) => remove());
    listeners.clear();
  });

  function visible(element) {
    if (!element || toolkit.isExempt(element) || element.closest?.('#wpadminbar')) return false;
    if (element.hidden || element.getAttribute?.('aria-hidden') === 'true') return false;
    const style = window.getComputedStyle?.(element);
    if (style && ['none'].includes(style.display)) return false;
    if (style && ['hidden', 'collapse'].includes(style.visibility)) return false;
    const rect = element.getBoundingClientRect?.();
    return !rect || Boolean(rect.width || rect.height);
  }

  function landmarks(feature) {
    const labelKeys = {
      main: 'main', navigation: 'navigation', nav: 'navigation', banner: 'banner', header: 'banner',
      contentinfo: 'contentinfo', footer: 'contentinfo', complementary: 'complementary', aside: 'complementary',
      search: 'search', form: 'form',
    };
    const seen = new Set();
    return toolkit.queryAll('main, [role="main"], nav, [role="navigation"], header, [role="banner"], footer, [role="contentinfo"], aside, [role="complementary"], [role="search"], form[role="search"]')
      .filter((element) => {
        if (seen.has(element) || !visible(element)) return false;
        seen.add(element);
        return true;
      })
      .slice(0, 16)
      .map((element) => {
        const labelKey = labelKeys[(element.getAttribute?.('role') || element.tagName || '').toLowerCase()] || 'generic';
        const kind = copy(feature, `landmark_${labelKey}_label`, `structure_landmark_${labelKey}`);
        const heading = element.querySelector?.('h1, h2, h3, h4, h5, h6');
        // Without an explicit name, use the first heading. The full text of a landmark is not a name.
        const named = element.getAttribute?.('aria-label') || element.getAttribute?.('aria-labelledby');
        const name = (named && toolkit.getAccessibleName(element)) || compact(heading);
        return { element, kind, name };
      });
  }

  function headings(feature) {
    return toolkit.queryAll('h1, h2, h3, h4, h5, h6').filter(visible).slice(0, 40).map((element) => ({
      element,
      level: Number(String(element.tagName || '').replace(/\D+/g, '')) || 0,
      text: compact(element, copy(feature, 'untitled_heading_label', 'structure_heading_untitled')),
    }));
  }

  function goTo(element) {
    scope.runShellCallback('close');
    window.setTimeout(() => toolkit.focusTarget(element), 80);
  }

  function renderRows(list, entries, emptyText, options) {
    list.replaceChildren?.();
    if (!entries.length) {
      append(list, 'li', 'a11y-structure-empty', emptyText);
      return;
    }
    entries.forEach((entry) => {
      const row = append(list, 'li', 'a11y-structure-row');
      const meta = append(row, 'div', 'a11y-structure-row__meta');
      const values = options(entry);
      append(meta, 'span', 'a11y-structure-row__title', values.title);
      if (values.detail) append(meta, 'span', 'a11y-structure-row__detail', values.detail);
      const button = append(row, 'button', 'a11y-structure-row__action', values.goLabel);
      button.type = 'button';
      button.setAttribute('aria-label', values.goLabel ? `${values.goLabel} : ${values.title}` : values.title);
      listen(button, 'click', () => goTo(entry.element));
    });
  }

  function createStructure(feature) {
    const article = document.createElement('article');
    article.className = 'a11y-card a11y-card--page-structure';
    article.setAttribute('data-role', 'feature-card');
    const meta = append(article, 'div', 'meta');
    meta.setAttribute('data-role', 'feature-meta');
    append(meta, 'span', 'label', feature?.label || t('structure_title'));
    if (feature?.hint) append(meta, 'span', 'hint', feature.hint);
    const intro = setting(feature, 'intro');
    if (intro) append(article, 'p', 'a11y-structure__intro', intro);
    const summary = append(article, 'p', 'a11y-structure__summary');
    summary.setAttribute('role', 'status');
    summary.setAttribute('aria-live', 'polite');
    const refresh = append(append(article, 'div', 'a11y-structure__actions'), 'button', 'a11y-btn', copy(feature, 'refresh_label', 'structure_refresh'));
    refresh.type = 'button';
    const sections = append(article, 'div', 'a11y-structure-sections');
    const landmarkSection = append(sections, 'section', 'a11y-structure-section');
    append(landmarkSection, 'h4', 'a11y-structure-section__title', copy(feature, 'landmarks_label', 'structure_landmarks'));
    const landmarkList = append(landmarkSection, 'ul', 'a11y-structure-list');
    const headingSection = append(sections, 'section', 'a11y-structure-section');
    append(headingSection, 'h4', 'a11y-structure-section__title', copy(feature, 'headings_label', 'structure_headings'));
    const headingList = append(headingSection, 'ul', 'a11y-structure-list');
    const update = () => {
      const pageLandmarks = landmarks(feature);
      const pageHeadings = headings(feature);
      summary.textContent = t('structure_summary', textSetting(feature, 'summary_template'), {
        label: copy(feature, 'summary_label', 'structure_summary_label'),
        headings_count: pageHeadings.length,
        headings_word: t(pageHeadings.length > 1 ? 'structure_heading_many' : 'structure_heading_one'),
        landmarks_count: pageLandmarks.length,
        landmarks_word: t(pageLandmarks.length > 1 ? 'structure_landmark_many' : 'structure_landmark_one'),
      });
      renderRows(landmarkList, pageLandmarks, copy(feature, 'empty_landmarks', 'structure_empty_landmarks'), (item) => ({
        title: item.name ? `${item.kind} : ${item.name}` : item.kind,
        detail: '',
        goLabel: copy(feature, 'go_label', 'structure_go'),
      }));
      renderRows(headingList, pageHeadings, copy(feature, 'empty_headings', 'structure_empty_headings'), (item) => ({
        title: item.text,
        detail: t('structure_level', textSetting(feature, 'heading_level_template'), { label: copy(feature, 'heading_level_text', 'structure_level_label'), level: item.level }),
        goLabel: copy(feature, 'go_label', 'structure_go'),
      }));
    };
    listen(refresh, 'click', update);
    update();
    return article;
  }

  function pageTerms() {
    const terms = [];
    const seen = new Set();
    const add = (term, definition) => {
      const cleanTerm = String(term || '').replace(/\s+/g, ' ').trim();
      const cleanDefinition = String(definition || '').replace(/\s+/g, ' ').trim();
      const key = normalize(cleanTerm);
      if (!key || !cleanDefinition || seen.has(key)) return;
      seen.add(key);
      terms.push({ term: cleanTerm, definition: cleanDefinition, aliases: [] });
    };
    toolkit.queryAll('abbr[title], dfn[title]').filter(visible).forEach((element) => add(compact(element), element.getAttribute('title')));
    toolkit.queryAll('[data-glossary-term][data-definition], [data-term][data-definition]').filter(visible).forEach((element) => {
      add(element.getAttribute('data-glossary-term') || element.getAttribute('data-term') || compact(element), element.getAttribute('data-definition'));
    });
    return terms.slice(0, 24);
  }

  function matches(entry, query) {
    const haystack = normalize([entry.term, entry.definition, ...(entry.aliases || [])].join(' '));
    return !query || haystack.includes(query);
  }

  function renderTerms(list, entries, emptyText) {
    list.replaceChildren?.();
    if (!entries.length) {
      append(list, 'li', 'a11y-glossary-empty', emptyText);
      return;
    }
    entries.forEach((entry) => {
      const item = append(list, 'li', 'a11y-glossary-term');
      append(item, 'span', 'a11y-glossary-term__name', entry.term);
      append(item, 'span', 'a11y-glossary-term__definition', entry.definition);
    });
  }

  function createGlossary(feature) {
    const configuredTerms = normalizeGlossaryEntries(
      Array.isArray(setting(feature, 'glossary_entries')) ? setting(feature, 'glossary_entries') : structuredGlossaryEntries(scope.i18n),
    );
    const article = document.createElement('article');
    article.className = 'a11y-card a11y-card--glossary';
    article.setAttribute('data-role', 'feature-card');
    const meta = append(article, 'div', 'meta');
    meta.setAttribute('data-role', 'feature-meta');
    append(meta, 'span', 'label', feature?.label || t('glossary_title'));
    if (feature?.hint) append(meta, 'span', 'hint', feature.hint);
    const intro = setting(feature, 'intro');
    if (intro) append(article, 'p', 'a11y-glossary__intro', intro);
    const search = append(article, 'div', 'a11y-glossary-search');
    const inputId = toolkit.uniqueId('glossary-search');
    const label = append(search, 'label', '', copy(feature, 'search_label', 'glossary_search_label'));
    label.setAttribute('for', inputId);
    const input = append(search, 'input');
    input.id = inputId; input.type = 'search'; input.autocomplete = 'off'; input.placeholder = setting(feature, 'search_placeholder');
    const actions = append(article, 'div', 'a11y-glossary__actions');
    const selection = append(actions, 'button', 'a11y-btn', copy(feature, 'selection_label', 'glossary_use_selection'));
    const clear = append(actions, 'button', 'a11y-btn', copy(feature, 'clear_label', 'glossary_clear'));
    selection.type = clear.type = 'button';
    const groups = append(article, 'div', 'a11y-glossary-groups');
    const builtinSection = append(groups, 'section', 'a11y-glossary-group');
    append(builtinSection, 'h4', 'a11y-glossary-group__title', copy(feature, 'builtin_label', 'glossary_builtin'));
    const builtinList = append(builtinSection, 'ul', 'a11y-glossary-list');
    const pageSection = append(groups, 'section', 'a11y-glossary-group');
    append(pageSection, 'h4', 'a11y-glossary-group__title', copy(feature, 'page_label', 'glossary_page_terms'));
    const pageList = append(pageSection, 'ul', 'a11y-glossary-list');
    const status = append(article, 'div', 'a11y-glossary__status');
    status.setAttribute('role', 'status'); status.setAttribute('aria-live', 'polite');
    const update = () => {
      const query = normalize(input.value);
      const empty = copy(feature, 'empty_label', 'glossary_empty');
      renderTerms(builtinList, configuredTerms.filter((entry) => matches(entry, query)), empty);
      renderTerms(pageList, pageTerms().filter((entry) => matches(entry, query)), empty);
      status.textContent = copy(feature, 'results_status', 'glossary_results_updated');
    };
    listen(input, 'input', update);
    listen(selection, 'click', () => {
      const selected = String(window.getSelection?.() ?? '').replace(/\s+/g, ' ').trim();
      if (!selected) {
        status.textContent = copy(feature, 'no_selection_status', 'glossary_no_selection');
        return;
      }
      input.value = selected.slice(0, 80); update(); input.focus({ preventScroll: true });
    });
    listen(clear, 'click', () => { input.value = ''; update(); input.focus({ preventScroll: true }); });
    update();
    return article;
  }

  function featureForTemplate(template) {
    return scope.searchModel?.all?.().find((descriptor) => descriptor.rawFeature?.template === template)?.rawFeature ?? null;
  }

  function openStructure() {
    const view = document.getElementById('a11y-structure-view');
    const options = document.getElementById('a11y-options-view');
    const content = view?.querySelector?.('[data-role="structure-view-content"]');
    const empty = view?.querySelector?.('[data-role="structure-view-empty"]');
    const feature = featureForTemplate('page-structure');
    if (!view || !content || !feature) return false;
    if (!content.querySelector?.('[data-role="feature-card"]')) content.appendChild(createStructure(feature));
    if (empty) empty.hidden = true;
    if (options) { options.hidden = true; options.setAttribute('aria-hidden', 'true'); }
    view.hidden = false; view.setAttribute('aria-hidden', 'false');
    if (scope.refs.panel) scope.refs.panel.dataset.activeView = 'structure';
    const optionsToggle = document.getElementById('a11y-options-toggle');
    const structureToggle = document.getElementById('a11y-structure-toggle');
    optionsToggle?.setAttribute('aria-pressed', 'false');
    optionsToggle?.classList?.remove('is-active');
    structureToggle?.setAttribute('aria-pressed', 'true');
    structureToggle?.setAttribute('aria-expanded', 'true');
    structureToggle?.classList?.add('is-active');
    return true;
  }

  function closeStructure({ restoreFocus = true } = {}) {
    const view = document.getElementById('a11y-structure-view');
    const options = document.getElementById('a11y-options-view');
    if (view) { view.hidden = true; view.setAttribute('aria-hidden', 'true'); }
    if (options) { options.hidden = false; options.setAttribute('aria-hidden', 'false'); }
    if (scope.refs.panel) scope.refs.panel.dataset.activeView = 'options';
    const toggle = document.getElementById('a11y-structure-toggle');
    const optionsToggle = document.getElementById('a11y-options-toggle');
    optionsToggle?.setAttribute('aria-pressed', 'true');
    optionsToggle?.classList?.add('is-active');
    toggle?.setAttribute('aria-pressed', 'false');
    toggle?.setAttribute('aria-expanded', 'false');
    toggle?.classList?.remove('is-active');
    if (restoreFocus) toggle?.focus?.({ preventScroll: true });
  }

  function populateGlossary() {
    const content = document.querySelector?.('[data-role="info-glossary-content"]');
    const empty = document.querySelector?.('[data-role="info-glossary-empty"]');
    const feature = featureForTemplate('dictionary-glossary');
    if (!content || !feature) return false;
    if (!content.querySelector?.('[data-role="feature-card"]')) content.appendChild(createGlossary(feature));
    if (empty) empty.hidden = true;
    return true;
  }

  const structureClose = document.getElementById('a11y-structure-close');
  const optionsToggle = document.getElementById('a11y-options-toggle');
  listen(structureClose, 'click', () => closeStructure());
  listen(optionsToggle, 'click', () => closeStructure({ restoreFocus: false }));

  const unregisterStructure = scope.registerFeatureFactory('page-structure', createStructure);
  const unregisterGlossary = scope.registerFeatureFactory('dictionary-glossary', createGlossary);
  scope.onCleanup(unregisterStructure);
  scope.onCleanup(unregisterGlossary);

  return Object.freeze({
    activateResult(result) {
      const feature = toolkit.getRawFeature(result?.key);
      if (feature?.template === 'page-structure') openStructure();
      if (feature?.template === 'dictionary-glossary') populateGlossary();
      return { ...result, skipSectionActivation: true };
    },
    openStructure,
    closeStructure,
    populateGlossary,
    createStructure,
    createGlossary,
  });
}

export default initialize;
