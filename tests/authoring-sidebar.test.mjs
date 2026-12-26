import assert from 'node:assert/strict';
import test from 'node:test';
import {
  AUTHORING_BOUNDARY_COPY,
  AUTHORING_MEDIA_GRAPHICS_BOUNDARY_COPY,
  AUTHORING_MOTION_BOUNDARY_COPY,
  AUTHORING_PLUGIN_NAME,
  AUTHORING_STRUCTURE_REFLOW_BOUNDARY_COPY,
  createAuthoringSidebar,
  initializeAuthoringSidebar,
  selectAuthoringFinding,
} from '../src/js/editor/authoring-sidebar.mjs';

function flatten(node) {
  if (!node || typeof node !== 'object') return [];
  return [node, ...(node.children || []).flatMap(flatten)];
}

function fixture(blocks = []) {
  const registrations = [];
  const selections = [];
  const createElement = (type, props, ...children) => ({ type, props: props || {}, children });
  function Panel() {}
  function Button() {}
  function Notice() {}
  const wpGlobal = {
    plugins: { registerPlugin: (name, settings) => registrations.push({ name, settings }) },
    editPost: { PluginDocumentSettingPanel: Panel },
    element: { createElement },
    components: { Button, Notice },
    data: {
      useSelect: callback => callback(() => ({ getBlocks: () => blocks })),
      useDispatch: () => ({ selectBlock: clientId => selections.push(clientId) }),
    },
  };
  return { wpGlobal, registrations, selections, Button, Notice };
}

test('initializer registers an exported Gutenberg panel without side effects at import', () => {
  const item = fixture();
  assert.equal(item.registrations.length, 0);
  assert.equal(initializeAuthoringSidebar(item.wpGlobal), true);
  assert.equal(item.registrations.length, 1);
  assert.equal(item.registrations[0].name, AUTHORING_PLUGIN_NAME);
  assert.equal(typeof item.registrations[0].settings.render, 'function');
  assert.equal(initializeAuthoringSidebar({}), false);
});

test('sidebar renders boundary copy, native result groups and selectable blocks', () => {
  const item = fixture([
    { clientId: 'button-1', name: 'core/button', attributes: { text: '' }, innerBlocks: [] },
    { clientId: 'audio-1', name: 'core/audio', attributes: {}, innerBlocks: [] },
    { clientId: 'embed-1', name: 'core/embed', attributes: { url: 'https://example.test/embed' }, innerBlocks: [] },
  ]);
  const Sidebar = createAuthoringSidebar(item.wpGlobal);
  const tree = Sidebar();
  const nodes = flatten(tree);
  assert.equal(nodes.some(node => node.children?.includes(AUTHORING_BOUNDARY_COPY)), true);
  assert.equal(nodes.some(node => node.children?.includes(AUTHORING_MOTION_BOUNDARY_COPY)), true);
  assert.equal(nodes.some(node => node.children?.includes(AUTHORING_STRUCTURE_REFLOW_BOUNDARY_COPY)), true);
  assert.equal(nodes.some(node => node.children?.includes(AUTHORING_MEDIA_GRAPHICS_BOUNDARY_COPY)), true);
  assert.equal(nodes.some(node => node.children?.includes('Problems (1)')), true);
  assert.equal(nodes.some(node => node.children?.includes('Needs review (1)')), true);
  assert.equal(nodes.some(node => node.children?.includes('Unsupported surfaces (1)')), true);
  const groups = nodes.filter(node => node.type === 'section');
  assert.equal(groups.length, 3);
  assert.equal(groups.every(node => node.props.className === 'a11y-authoring-check__group'), true);
  const buttons = nodes.filter(node => node.type === 'button');
  assert.equal(buttons.length, 3);
  assert.equal(buttons.every(node => node.props['aria-label']?.startsWith('Locate the affected block')), true);
  assert.equal(nodes.some(node => node.props?.className === 'a11y-authoring-check__explanation'), true);
  assert.equal(nodes.some(node => node.props?.className === 'a11y-authoring-check__instruction'), true);
  assert.equal(nodes.some(node => node.props?.className === 'a11y-authoring-check__evidence'), true);
  assert.equal(nodes.some(node => node.props?.className === 'a11y-authoring-check__limitation'), true);
  buttons[0].props.onClick();
  assert.deepEqual(item.selections, ['button-1']);
});

test('localization actions are safe when a block is absent or selection fails', () => {
  assert.equal(selectAuthoringFinding({ clientId: '' }, () => { throw new Error('must not run'); }), false);
  assert.equal(selectAuthoringFinding({ clientId: 'missing' }, () => { throw new Error('gone'); }), false);
  const selections = [];
  assert.equal(selectAuthoringFinding({ clientId: 'known' }, clientId => selections.push(clientId)), true);
  assert.deepEqual(selections, ['known']);
});

test('sidebar exposes an explicit empty state', () => {
  const item = fixture([]);
  const Sidebar = createAuthoringSidebar(item.wpGlobal);
  const nodes = flatten(Sidebar());
  const notice = nodes.find(node => node.type === item.Notice);
  assert.equal(notice.props.status, 'success');
  assert.equal(notice.props.isDismissible, false);
  assert.match(notice.children[0], /No issues were found/);
});
