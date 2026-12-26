import { analyzeAuthoringBlocks } from './authoring-checks.mjs';

export const AUTHORING_PLUGIN_NAME = 'mobls-authoring-checks';
export const AUTHORING_BOUNDARY_COPY = 'Indicative editorial guidance. RGAA_Audit remains the source of truth for criteria, evidence, issues, and compliance statuses.';
export const AUTHORING_MOTION_BOUNDARY_COPY = 'Motion and flash laboratory: block attributes and inline markup only. It cannot certify rendered pixels, external CSS, video frames, cross-origin content, canvas, WebGL/WebGPU or display output.';
export const AUTHORING_STRUCTURE_REFLOW_BOUNDARY_COPY = 'Structure and reflow laboratory: explicit block source only. It cannot inspect theme CSS, final DOM, responsive breakpoints, rendered target boxes or spacing, focus order, runtime status announcements, or actual overflow.';
export const AUTHORING_MEDIA_GRAPHICS_BOUNDARY_COPY = 'Media and chart laboratory: declared block evidence only. It cannot decode media, judge captions or descriptions, infer chart meaning from pixels, inspect canvas drawing code, or prove keyboard, touch, color, contrast, or hover behavior.';
export const AUTHORING_LANGUAGE_GLOSSARY_BOUNDARY_COPY = 'Language and glossary laboratory: explicit block text and markup only. It inventories abbreviations and author-provided definitions but cannot decide whether a term is jargon, whether a definition is correct, or whether readers understand it.';

export function selectAuthoringFinding(result, selectBlock) {
  if (!result?.clientId || typeof selectBlock !== 'function') return false;
  try {
    selectBlock(result.clientId);
    return true;
  } catch {
    return false;
  }
}

export function createAuthoringSidebar(wpGlobal = globalThis.wp) {
  const createElement = wpGlobal?.element?.createElement;
  const useSelect = wpGlobal?.data?.useSelect;
  const useDispatch = wpGlobal?.data?.useDispatch;
  const Panel = wpGlobal?.editPost?.PluginDocumentSettingPanel
    || wpGlobal?.editor?.PluginDocumentSettingPanel;
  const { Notice } = wpGlobal?.components || {};
  const __ = wpGlobal?.i18n?.__ || (value => value);
  const sprintf = wpGlobal?.i18n?.sprintf || ((format, ...values) => format.replace(/%(?:(\d+)\$)?[sd]/g, (_match, position) => String(values[(position ? Number(position) : 1) - 1] ?? '')));

  if (![createElement, useSelect, useDispatch, Panel, Notice].every(Boolean)) return null;

  return function AuthoringSidebar() {
    const blocks = useSelect(
      select => select('core/block-editor')?.getBlocks?.() || [],
      [],
    );
    const { selectBlock } = useDispatch('core/block-editor') || {};
    const results = analyzeAuthoringBlocks(blocks, wpGlobal.i18n);
    const problems = results.filter(result => result.type === 'problem');
    const reviews = results.filter(result => result.type === 'needs-review');
    const unsupported = results.filter(result => result.type === 'unsupported');

    const resultList = (title, items) => items.length
      ? createElement(
        'section',
        { 'aria-label': title, className: 'a11y-authoring-check__group' },
        createElement('h3', null, sprintf(__('%1$s (%2$d)', 'a11y-widget'), title, items.length)),
        createElement(
          'ul',
          null,
          ...items.map(result => createElement(
            'li',
            { key: result.id },
            createElement('p', null, result.message),
            result.explanation
              ? createElement('p', { className: 'a11y-authoring-check__explanation' }, result.explanation)
              : null,
            result.instruction
              ? createElement('p', { className: 'a11y-authoring-check__instruction' }, result.instruction)
              : null,
            result.evidence?.length
              ? createElement(
                'div',
                { className: 'a11y-authoring-check__evidence' },
                createElement('h4', null, __('Source evidence', 'a11y-widget')),
                createElement(
                  'ul',
                  null,
                  ...result.evidence.map((item, index) => createElement('li', { key: `${result.id}:evidence:${index}` }, item)),
                ),
              )
              : null,
            result.limitation
              ? createElement(
                'p',
                { className: 'a11y-authoring-check__limitation' },
                sprintf(__('Limit: %s', 'a11y-widget'), result.limitation),
              )
              : null,
            result.standard
              ? createElement(
                'p',
                { className: 'a11y-authoring-check__standard' },
                sprintf(__('Reference scope: %s', 'a11y-widget'), result.standard),
              )
              : null,
            createElement(
              'button',
              {
                type: 'button',
                className: 'components-button is-secondary',
                onClick: () => selectAuthoringFinding(result, selectBlock),
                disabled: !result.clientId || typeof selectBlock !== 'function',
                'aria-label': sprintf(__('Locate the affected block: %s', 'a11y-widget'), result.message),
              },
              result.action?.label || __('Locate block', 'a11y-widget'),
            ),
          )),
        ),
      )
      : null;

    return createElement(
      Panel,
      {
        name: 'mobls-authoring-checks-panel',
        title: __('Editorial checks', 'a11y-widget'),
        initialOpen: true,
      },
      createElement('p', null, __('Indicative editorial guidance. RGAA_Audit remains the source of truth for criteria, evidence, issues, and compliance statuses.', 'a11y-widget')),
      createElement('p', { className: 'a11y-authoring-check__boundary' }, __(AUTHORING_MOTION_BOUNDARY_COPY, 'a11y-widget')),
      createElement('p', { className: 'a11y-authoring-check__boundary' }, __(AUTHORING_STRUCTURE_REFLOW_BOUNDARY_COPY, 'a11y-widget')),
      createElement('p', { className: 'a11y-authoring-check__boundary' }, __(AUTHORING_MEDIA_GRAPHICS_BOUNDARY_COPY, 'a11y-widget')),
      createElement('p', { className: 'a11y-authoring-check__boundary' }, __(AUTHORING_LANGUAGE_GLOSSARY_BOUNDARY_COPY, 'a11y-widget')),
      results.length === 0
        ? createElement(
          Notice,
          { status: 'success', isDismissible: false },
          __('No issues were found by these limited automated checks.', 'a11y-widget'),
        )
        : null,
      resultList(__('Problems', 'a11y-widget'), problems),
      resultList(__('Needs review', 'a11y-widget'), reviews),
      resultList(__('Unsupported surfaces', 'a11y-widget'), unsupported),
    );
  };
}

export function initializeAuthoringSidebar(wpGlobal = globalThis.wp) {
  const registerPlugin = wpGlobal?.plugins?.registerPlugin;
  const render = createAuthoringSidebar(wpGlobal);
  if (!registerPlugin || !render) return false;
  registerPlugin(AUTHORING_PLUGIN_NAME, { render });
  return true;
}

export default initializeAuthoringSidebar;
