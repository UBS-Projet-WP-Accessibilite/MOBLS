(function () {
  'use strict';

  const config = window.a11yScopeAssistant || {};
  const i18n = window.wp?.i18n || {};
  const __ = i18n.__ || ((value) => value);
  const _n = i18n._n || ((single, plural, count) => count === 1 ? single : plural);
  const sprintf = i18n.sprintf || ((format, ...values) => format.replace(/%(?:(\d+)\$)?[sd]/g, (_match, position) => String(values[(position ? Number(position) : 1) - 1] ?? '')));
  const landmarkTags = new Set(['main', 'nav', 'header', 'footer', 'aside', 'form', 'article', 'section']);
  const unstableToken = /(?:^|[-_])(?:active|current|focus|hover|selected|open|closed)(?:$|[-_])|[a-f0-9]{8,}|\d{5,}/i;

  function escapeCss(value) {
    return window.CSS?.escape ? window.CSS.escape(value) : String(value).replace(/[^a-zA-Z0-9_-]/g, '\\$&');
  }

  function unique(selector, documentRef = document) {
    try { return documentRef.querySelectorAll(selector).length === 1; } catch { return false; }
  }

  function stableToken(value) {
    return typeof value === 'string' && value.length > 0 && value.length <= 64 && !unstableToken.test(value);
  }

  function stableClasses(element) {
    return Array.from(element.classList || []).filter(stableToken).slice(0, 2);
  }

  function elementPart(element) {
    const tag = element.tagName.toLowerCase();
    const role = element.getAttribute('role');
    if (role && stableToken(role)) return `${tag}[role="${escapeCss(role)}"]`;
    const attribute = Array.from(element.attributes || []).find(({ name, value }) => name.startsWith('data-') && name !== 'data-scope-preview' && stableToken(value));
    if (attribute) return `${tag}[${attribute.name}="${escapeCss(attribute.value)}"]`;
    const classes = stableClasses(element);
    return tag + classes.map((name) => `.${escapeCss(name)}`).join('');
  }

  function selectorFor(element, documentRef = document) {
    if (!element || element === documentRef.documentElement || element === documentRef.body) return '';
    if (stableToken(element.id)) {
      const selector = `#${escapeCss(element.id)}`;
      if (unique(selector, documentRef)) return selector;
    }

    const direct = elementPart(element);
    if ((landmarkTags.has(element.tagName.toLowerCase()) || element.hasAttribute('role') || direct.includes('[data-')) && unique(direct, documentRef)) return direct;

    const parts = [direct];
    let parent = element.parentElement;
    while (parent && parent !== documentRef.body && parts.length < 4) {
      const part = elementPart(parent);
      if (!part || part === parent.tagName.toLowerCase()) {
        parent = parent.parentElement;
        continue;
      }
      parts.unshift(part);
      const selector = parts.join(' > ');
      if (unique(selector, documentRef)) return selector;
      parent = parent.parentElement;
    }
    return unique(direct, documentRef) ? direct : '';
  }

  function accessibleName(element) {
    return (element.getAttribute('aria-label') || element.getAttribute('title') || element.querySelector('h1,h2,h3,h4,h5,h6')?.textContent || element.textContent || element.tagName).trim().replace(/\s+/g, ' ').slice(0, 120);
  }

  function breadcrumb(element) {
    const items = [];
    let current = element;
    while (current && current !== document.body && items.length < 5) {
      items.unshift(accessibleName(current) || current.tagName.toLowerCase());
      current = current.parentElement;
    }
    return items.join(' › ');
  }

  function boundaryFor(element, documentRef = document) {
    const boundary = element.closest('main,[role="main"],article,section');
    return boundary ? selectorFor(boundary, documentRef) || boundary.tagName.toLowerCase() : 'body';
  }

  function candidateFor(element, documentRef = document) {
    const selector = selectorFor(element, documentRef);
    if (!selector || /:nth-|:hover|:focus|\*/i.test(selector)) return null;
    return {
      selector,
      breadcrumb: breadcrumb(element),
      name: accessibleName(element),
      matchCount: documentRef.querySelectorAll(selector).length,
      effectiveBoundary: boundaryFor(element, documentRef),
    };
  }

  function validMessage(event, frameWindow) {
    const data = event.data || {};
    return event.origin === config.origin && event.source === frameWindow && data.protocol === config.protocol && data.version === config.version;
  }

  function paginateItems(items, query, page, pageSize = 10) {
    const normalizedQuery = String(query || '').trim().toLocaleLowerCase();
    const filtered = items.filter((item) => !normalizedQuery || item.label.toLocaleLowerCase().includes(normalizedQuery));
    const pages = Math.max(1, Math.ceil(filtered.length / pageSize));
    const boundedPage = Math.max(0, Math.min(Number(page) || 0, pages - 1));
    return {
      items: filtered.slice(boundedPage * pageSize, (boundedPage + 1) * pageSize),
      page: boundedPage,
      pages,
      total: filtered.length,
    };
  }

  function bootPagePicker(root) {
    const search = root.querySelector('[data-scope-page-search]');
    const select = root.querySelector('[data-scope-page-select]');
    const previous = root.querySelector('[data-scope-page-prev]');
    const next = root.querySelector('[data-scope-page-next]');
    const status = root.querySelector('[data-scope-page-status]');
    if (!search || !select || !previous || !next || !status) return;

    const placeholder = select.options[0];
    const options = Array.from(select.options).slice(1).map((option) => ({ option, label: option.textContent || '' }));
    const selectedValue = select.value;
    const selectedIndex = options.findIndex(({ option }) => option.value === selectedValue);
    let page = selectedIndex >= 0 ? Math.floor(selectedIndex / 10) : 0;

    function render() {
      const result = paginateItems(options, search.value, page, 10);
      page = result.page;
      select.replaceChildren(placeholder, ...result.items.map(({ option }) => option));
      if (result.items.some(({ option }) => option.value === selectedValue)) select.value = selectedValue;
      previous.disabled = page === 0;
      next.disabled = page >= result.pages - 1;
      /* translators: 1: current page, 2: page count, 3: result count. */
      status.textContent = sprintf(__('Page %1$d of %2$d · %3$d results', 'a11y-widget'), page + 1, result.pages, result.total);
    }

    search.addEventListener('input', () => { page = 0; render(); });
    previous.addEventListener('click', () => { page -= 1; render(); select.focus(); });
    next.addEventListener('click', () => { page += 1; render(); select.focus(); });
    render();
  }

  function bootPreview() {
    const highlight = document.createElement('div');
    highlight.className = 'a11y-scope-preview-highlight';
    highlight.setAttribute('aria-hidden', 'true');
    document.body.appendChild(highlight);
    let current = null;
    let keyboardIndex = -1;

    function highlightElement(element) {
      const box = element.getBoundingClientRect();
      Object.assign(highlight.style, { display: 'block', left: `${box.left + scrollX}px`, top: `${box.top + scrollY}px`, width: `${box.width}px`, height: `${box.height}px` });
      current = element;
    }

    function sendCandidate(element) {
      const candidate = candidateFor(element);
      if (candidate) window.parent.postMessage({ protocol: config.protocol, version: config.version, action: 'candidate', candidate }, config.origin);
    }

    document.addEventListener('mouseover', (event) => {
      if (event.target instanceof Element && event.target !== highlight && !event.target.closest('#a11y-widget-root,#wpadminbar')) {
        highlightElement(event.target);
        sendCandidate(event.target);
      }
    }, true);
    document.addEventListener('click', (event) => {
      if (!(event.target instanceof Element) || event.target === highlight || event.target.closest('#a11y-widget-root,#wpadminbar')) return;
      event.preventDefault(); event.stopPropagation(); highlightElement(event.target); sendCandidate(event.target);
    }, true);
    document.addEventListener('keydown', (event) => {
      if (event.altKey && (event.key === 'ArrowDown' || event.key === 'ArrowUp')) {
        const containers = Array.from(document.querySelectorAll('main,nav,header,footer,aside,form,article,section,[role]'));
        if (!containers.length) return;
        event.preventDefault();
        keyboardIndex = (keyboardIndex + (event.key === 'ArrowDown' ? 1 : -1) + containers.length) % containers.length;
        highlightElement(containers[keyboardIndex]);
        containers[keyboardIndex].focus?.({ preventScroll: true });
        sendCandidate(containers[keyboardIndex]);
        return;
      }
      if (event.altKey && event.key.toLowerCase() === 's') {
        event.preventDefault();
        sendCandidate(document.activeElement instanceof Element ? document.activeElement : current);
      }
    }, true);
    window.addEventListener('message', (event) => {
      if (validMessage(event, window.parent) && event.data.action === 'request-candidate' && current) sendCandidate(current);
    });
  }

  function bootAdmin() {
    const root = document.querySelector('[data-scope-assistant-admin]');
    if (!root) return;
    const frame = root.querySelector('[data-scope-preview]');
    const jsonField = root.querySelector('[data-scope-rules-json]');
    const list = root.querySelector('[data-scope-rules-list]');
    const candidateBox = root.querySelector('[data-scope-candidate]');
    const status = root.querySelector('[data-scope-status]');
    const context = root.querySelector('[data-scope-context]');
    const undo = root.querySelector('[data-scope-undo]');
    let model;
    let mode = 'scope';
    let candidate = null;
    let undoModel = null;
    try { model = JSON.parse(jsonField.value); } catch { model = { version: 1, scopes: [], exemptions: [] }; }

    bootPagePicker(root);

    function remember() {
      undoModel = JSON.parse(JSON.stringify(model));
      if (undo) undo.disabled = false;
    }

    function sync() {
      jsonField.value = JSON.stringify(model);
      list.replaceChildren(...['scopes', 'exemptions'].flatMap((collection) => model[collection].map((entry) => {
        const item = document.createElement('li');
        /* translators: 1: rule type, 2: rule label, 3: CSS selector. */
        const ruleSummaryFormat = __('%1$s · %2$s · %3$s', 'a11y-widget');
        item.textContent = sprintf(
          ruleSummaryFormat,
          collection === 'scopes' ? __('Scope', 'a11y-widget') : __('Exemption', 'a11y-widget'),
          entry.label || entry.selector,
          entry.selector,
        );
        const remove = document.createElement('button'); remove.type = 'button'; remove.className = 'button-link-delete'; remove.textContent = __('Remove', 'a11y-widget');
        remove.addEventListener('click', () => {
          remember();
          model[collection] = model[collection].filter((value) => value.id !== entry.id);
          status.textContent = __('Rule removed. You can undo this change.', 'a11y-widget');
          sync();
        });
        item.appendChild(remove); return item;
      })));
    }

    function stageCandidate() {
      if (!candidate) return;
      remember();
      const selected = context.selectedOptions[0];
	  const entryContext = context.value === 'singular'
	    ? { type: 'singular', id: Number(selected.dataset.id || 0) }
	    : { type: context.value };
      const collection = mode === 'scope' ? 'scopes' : 'exemptions';
      const id = `${mode}-${Date.now().toString(36)}`;
      if (collection === 'scopes') {
        model.scopes = model.scopes.filter(entry => (
          entry.context?.type !== entryContext.type
		  || Number(entry.context?.id || 0) !== Number(entryContext.id || 0)
        ));
      }
      model[collection].push({ id, selector: candidate.selector, context: entryContext, label: candidate.name || candidate.breadcrumb });
      status.textContent = __('Rule added to the prepared list.', 'a11y-widget'); sync();
    }

    root.querySelectorAll('[data-scope-mode]').forEach((button) => button.addEventListener('click', () => {
      mode = button.dataset.scopeMode;
      root.querySelectorAll('[data-scope-mode]').forEach((item) => { const active = item === button; item.setAttribute('aria-pressed', String(active)); item.classList.toggle('button-primary', active); });
    }));
    root.querySelector('[data-scope-cancel]').addEventListener('click', () => window.location.reload());
    root.querySelector('[data-scope-reset]').addEventListener('click', () => { remember(); model = { version: 1, scopes: [], exemptions: [] }; candidate = null; candidateBox.replaceChildren(); status.textContent = __('List reset. Save to confirm.', 'a11y-widget'); sync(); });
    if (undo) undo.addEventListener('click', () => {
      if (!undoModel) return;
      model = undoModel;
      undoModel = null;
      undo.disabled = true;
      status.textContent = __('Last change undone.', 'a11y-widget');
      sync();
    });
    window.addEventListener('message', (event) => {
      if (!frame || !validMessage(event, frame.contentWindow) || event.data.action !== 'candidate') return;
      candidate = event.data.candidate;
      candidateBox.replaceChildren();
      const title = document.createElement('strong'); title.textContent = candidate.name || candidate.selector;
      /* translators: %d: number of elements matching the selector. */
      const matchFormat = _n('%d match', '%d matches', candidate.matchCount, 'a11y-widget');
      const matchLabel = sprintf(
        matchFormat,
        candidate.matchCount,
      );
      /* translators: 1: element breadcrumb, 2: match count, 3: effective CSS boundary. */
      const detailsFormat = __('%1$s · %2$s · boundary %3$s', 'a11y-widget');
      const details = document.createElement('p'); details.textContent = sprintf(
        detailsFormat,
        candidate.breadcrumb,
        matchLabel,
        candidate.effectiveBoundary,
      );
      const add = document.createElement('button'); add.type = 'button'; add.className = 'button'; add.textContent = mode === 'scope' ? __('Add as scope', 'a11y-widget') : __('Add as exemption', 'a11y-widget'); add.addEventListener('click', stageCandidate);
      candidateBox.append(title, details, add);
    });
    sync();
  }

  window.A11yScopeAssistantInternals = { selectorFor, candidateFor, stableToken, validMessage, paginateItems };
  if (config.mode === 'preview') bootPreview();
  if (config.mode === 'admin') bootAdmin();
}());
