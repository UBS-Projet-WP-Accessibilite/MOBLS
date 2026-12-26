import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { createFeatureController } from '../src/js/runtime/feature-controller.mjs';

function matches(node, selector) {
  return selector.split(',').some((part) => {
    const value = part.trim();
    const role = value.match(/\[data-role="([^"]+)"\]/)?.[1];
    const section = value.match(/\[data-section-id="([^"]+)"\]/)?.[1];
    const key = value.match(/\[data-feature-key="([^"]+)"\]/)?.[1];
    if (role && node.getAttribute('data-role') !== role) return false;
    if (section && node.getAttribute('data-section-id') !== section) return false;
    if (key && node.getAttribute('data-feature-key') !== key) return false;
    if (value === 'button' && node.tagName !== 'BUTTON') return false;
    if (value === 'input' && node.tagName !== 'INPUT') return false;
    if (value === 'select' && node.tagName !== 'SELECT') return false;
    if (value === 'textarea' && node.tagName !== 'TEXTAREA') return false;
    return Boolean(role || section || key || ['button','input','select','textarea'].includes(value));
  });
}

class FakeNode {
  constructor(tag = 'div', nodeType = 1) { this.tagName=tag.toUpperCase();this.nodeType=nodeType;this.children=[];this.parentNode=null;this.dataset={};this.attributes=new Map();this.listeners=new Map();this.hidden=false;this.disabled=false;this.checked=false;this.className='';this.textContent=''; }
  appendChild(child){if(child.nodeType===11){const moved=child.children.slice();child.children=[];moved.forEach(node=>this.appendChild(node));return child;}this.children.push(child);child.parentNode=this;return child;}
  remove(){if(!this.parentNode)return;this.parentNode.children=this.parentNode.children.filter(child=>child!==this);this.parentNode=null;}
  setAttribute(name,value){this.attributes.set(name,String(value));if(name==='data-role')this.dataset.role=String(value);if(name==='data-section-id')this.dataset.sectionId=String(value);if(name==='data-feature-key')this.dataset.featureKey=String(value);if(name==='data-feature')this.dataset.feature=String(value);}
  getAttribute(name){if(name==='data-feature-key'&&this.dataset.featureKey)return this.dataset.featureKey;if(name==='data-feature'&&this.dataset.feature)return this.dataset.feature;return this.attributes.get(name)??null;}
  hasAttribute(name){return this.getAttribute(name)!==null;}
  removeAttribute(name){this.attributes.delete(name);}
  addEventListener(name,handler){if(!this.listeners.has(name))this.listeners.set(name,new Set());this.listeners.get(name).add(handler);}
  removeEventListener(name,handler){this.listeners.get(name)?.delete(handler);}
  dispatch(name){this.listeners.get(name)?.forEach(handler=>handler({target:this,preventDefault(){}}));}
  matches(selector){return matches(this,selector);}
  querySelectorAll(selector){const found=[];const walk=node=>node.children.forEach(child=>{if(matches(child,selector))found.push(child);walk(child);});walk(this);return found;}
  querySelector(selector){return this.querySelectorAll(selector)[0]??null;}
  focus(){this.focused=true;}
  scrollIntoView(){this.scrolled=true;}
}

function fixture({ delayed = false, stored = {} } = {}) {
  const documentRoot=new FakeNode('document'),toggle=new FakeNode('button'),panel=new FakeNode('section'),loading=new FakeNode('div'),error=new FakeNode('div'),retry=new FakeNode('button'),grid=new FakeNode('div'),empty=new FakeNode('p');
  toggle.setAttribute('data-role','section-toggle');toggle.setAttribute('data-section-id','section-a');toggle.setAttribute('aria-expanded','false');
  panel.setAttribute('data-role','section-panel');panel.setAttribute('data-section-id','section-a');panel.setAttribute('aria-hidden','true');panel.hidden=true;
  loading.setAttribute('data-role','feature-loading');loading.hidden=true;error.setAttribute('data-role','feature-error');error.hidden=true;retry.setAttribute('data-role','feature-retry');error.appendChild(retry);grid.setAttribute('data-role','feature-grid');empty.setAttribute('data-role','feature-empty');panel.appendChild(loading);panel.appendChild(error);panel.appendChild(grid);panel.appendChild(empty);documentRoot.appendChild(toggle);documentRoot.appendChild(panel);
  const document={defaultView:{},createElement:tag=>new FakeNode(tag),querySelector:selector=>documentRoot.querySelector(selector),getElementById:()=>null};
  const factories=new Map(),ensures=[],sets=[],dispatches=[],cleanedGroups=[],state={...stored};let resolveGroup;
  const delayedPromise=delayed?new Promise(resolve=>{resolveGroup=()=>{factories.set('custom-template',feature=>{const card=new FakeNode('article');card.setAttribute('data-role','feature-card');card.factoryFeature=feature;return card;});resolve({});};}):null;
  let lastContextResetOptions = null;
  const context={state,searchModel:{all:()=>[
    {key:'custom',group:'reading',sectionId:'section-a'},{key:'plain',group:'reading',sectionId:'section-a'},
  ]},ensureGroup(group){ensures.push(group);if(delayed)return delayedPromise;factories.set('custom-template',feature=>{const card=new FakeNode('article');card.setAttribute('data-role','feature-card');card.factoryFeature=feature;return card;});return Promise.resolve({});},createFeature(template,feature){return factories.get(template)?.(feature)??null;},get:key=>Boolean(state[key]),set(key,on){sets.push([key,on]);if(on)state[key]=true;else delete state[key];},dispatch:(key,on)=>dispatches.push([key,on]),reset(options = {}){lastContextResetOptions = { ...options };Object.keys(state).forEach(key=>delete state[key]);},cleanupGroup:group=>cleanedGroups.push(group),registerSectionActivator(callback){context.activator=callback;return()=>{context.activator=null;};}};
  const sections=[{id:'section-a',features:[{slug:'custom',template:'custom-template',label:'Custom'},{slug:'plain',label:'Plain'}]}];
  let profilePreset = '';
  let transactionUndo = null;
  let snapshotCount = 0;
  let transactionUndoCount = 0;
  let favorites = [];
  let history = [];
  let lastResetOptions = null;
  const userState = {
    captureSnapshot: () => {
      snapshotCount += 1;
      return {
        features: Object.fromEntries(['custom', 'plain'].map(key => [key, Boolean(state[key])])),
        profilePreset,
        favorites: favorites.slice(),
        history: history.map(item => ({ ...item })),
        undoAction: null,
      };
    },
    restoreSnapshotData(snapshot) {
      profilePreset = snapshot.profilePreset || '';
      favorites = Array.isArray(snapshot?.favorites) ? snapshot.favorites.slice() : [];
      history = Array.isArray(snapshot?.history) ? snapshot.history.map(item => ({ ...item })) : [];
    },
    setTransactionUndo(snapshot, restore) { transactionUndoCount += 1; transactionUndo = { snapshot, restore }; },
    setProfilePreset(value) { profilePreset = String(value || ''); },
    getProfilePreset: () => profilePreset,
    reset(options = {}) {
      lastResetOptions = { ...options };
      if (options.preserveFavorites !== true) favorites = [];
      if (options.preserveHistory !== true) history = [];
      if (options.preserveProfilePreset !== true) profilePreset = '';
    },
    clearUndo() { transactionUndo = null; },
    recordChange() {},
    cleanup() {},
    getFavorites: () => favorites.slice(),
    getHistory: () => history.map(item => ({ ...item })),
    seedPreferences() {
      favorites = ['plain'];
      history = [{ key: 'plain', previous: false, next: true }];
      profilePreset = 'reader';
    },
    getLastResetOptions: () => lastResetOptions,
  };
  return {document,context,sections,userState,toggle,panel,loading,error,retry,grid,empty,ensures,sets,dispatches,cleanedGroups,resolveGroup,getTransactionUndo:()=>transactionUndo,getSnapshotCount:()=>snapshotCount,getTransactionUndoCount:()=>transactionUndoCount,getLastContextResetOptions:()=>lastContextResetOptions};
}

test('render waits for its group, deduplicates work, and consumes a registered factory',async()=>{const item=fixture({delayed:true}),controller=createFeatureController(item);const first=controller.renderSection('section-a'),second=controller.renderSection('section-a');assert.equal(item.ensures.length,1);assert.equal(item.grid.children.length,0);item.resolveGroup();assert.equal(await first,item.grid);assert.equal(await second,item.grid);assert.equal(item.grid.children.length,2);assert.equal(item.grid.children[0].factoryFeature.slug,'custom');controller.cleanup();});

test('lazy section rendering exposes a busy skeleton until its group is ready',async()=>{const item=fixture({delayed:true}),controller=createFeatureController(item);const pending=controller.renderSection('section-a');assert.equal(item.loading.hidden,false);assert.equal(item.panel.getAttribute('aria-busy'),'true');item.resolveGroup();await pending;assert.equal(item.loading.hidden,true);assert.equal(item.panel.getAttribute('aria-busy'),'false');controller.cleanup();});

test('generic fallback switch dispatches through context persistence and synchronizes',async()=>{const item=fixture(),controller=createFeatureController(item);await controller.renderSection('section-a');const plain=item.grid.querySelector('[data-feature-key="plain"]'),input=plain.querySelector('[data-role="feature-input"]');input.checked=true;input.dispatch('change');assert.deepEqual(item.sets.at(-1),['plain',true]);controller.syncControl('plain',false);assert.equal(input.checked,false);controller.cleanup();});

test('late stored v1 state is synchronized without duplicate dispatch',async()=>{const item=fixture({stored:{custom:true}}),controller=createFeatureController(item);await controller.renderSection('section-a');assert.deepEqual(item.dispatches,[]);controller.cleanup();});

test('section activation and generic result activation open and focus the feature control',async()=>{const item=fixture(),controller=createFeatureController(item);assert.equal(typeof item.context.activator,'function');const result=await controller.activateResult({key:'plain',sectionId:'section-a',group:'reading'});assert.equal(item.panel.hidden,false);assert.equal(item.toggle.getAttribute('aria-expanded'),'true');assert.equal(result.activated,true);assert.equal(result.card.querySelector('[data-role="feature-input"]').focused,true);controller.cleanup();});

test('daltonisme parent routes through the dedicated factory template',async()=>{const item=fixture();item.sections[0].features=[{slug:'vision-daltonisme',label:'Vision',children:[{slug:'child',label:'Child'}]}];item.context.searchModel.all=()=>[{key:'vision-daltonisme',group:'vision',sectionId:'section-a'}];item.context.ensureGroup=async group=>{item.ensures.push(group);item.context._ready=true;};item.context.createFeature=(template,feature)=>{assert.equal(template,'vision-colorblind');const card=new FakeNode('article');card.setAttribute('data-role','feature-card');card.routed=feature;return card;};const controller=createFeatureController(item);await controller.renderSection('section-a');assert.equal(item.grid.children[0].routed.slug,'vision-daltonisme');controller.cleanup();});

test('reset removes rendered cards and reinitializes lazy groups on the next open',async()=>{const item=fixture({stored:{plain:true}}),controller=createFeatureController(item);await controller.openSection('section-a');const oldInput=item.grid.querySelector('[data-role="feature-input"]');await controller.resetFeatures();await controller.resetFeatures();assert.equal(item.context.state.plain,undefined);assert.ok(item.cleanedGroups.includes('reading'));assert.equal(item.grid.querySelector('[data-role="feature-input"]'),null);await controller.openSection('section-a');const input=item.grid.querySelector('[data-role="feature-input"]');assert.notEqual(input,oldInput);assert.equal(item.ensures.length,2);input.checked=true;input.dispatch('change');assert.deepEqual(item.sets.at(-1),['plain',true]);controller.cleanup();controller.cleanup();assert.equal(item.panel.hidden,true);assert.equal(item.panel.getAttribute('aria-hidden'),'true');assert.equal(item.toggle.getAttribute('aria-expanded'),'false');});

test('reset removes children inserted through a public DocumentFragment factory',async()=>{const item=fixture();item.sections[0].features=[{slug:'custom',template:'custom-template',label:'Custom'}];item.context.searchModel.all=()=>[{key:'custom',group:'reading',sectionId:'section-a'}];item.context.createFeature=()=>{const fragment=new FakeNode('fragment',11),card=new FakeNode('article');card.setAttribute('data-role','feature-card');fragment.appendChild(card);return fragment;};const controller=createFeatureController(item);await controller.openSection('section-a');assert.equal(item.grid.children.length,1);await controller.resetFeatures();assert.equal(item.grid.children.length,0);await controller.openSection('section-a');assert.equal(item.grid.children.length,1);controller.cleanup();});

test('profile switch disables previous exclusive keys and transaction undo restores them', async () => {
  const item = fixture({ stored: { custom: true } });
  item.userState.setProfilePreset('old');
  const controller = createFeatureController(item);
  const oldProfile = { key: 'old', features: ['custom'] };
  const nextProfile = { key: 'next', features: ['plain'] };
  await controller.applyProfile(nextProfile, [oldProfile, nextProfile]);
  assert.equal(item.context.get('custom'), false);
  assert.equal(item.context.get('plain'), true);
  assert.equal(item.userState.getProfilePreset(), 'next');
  const transaction = item.getTransactionUndo();
  assert(transaction);
  await transaction.restore(transaction.snapshot);
  assert.equal(item.context.get('custom'), true);
  assert.equal(item.context.get('plain'), false);
  assert.equal(item.userState.getProfilePreset(), 'old');
  controller.cleanup();
});

test('failed profile command rolls back states and does not persist the target profile', async () => {
  const item = fixture({ stored: { custom: true } });
  item.userState.setProfilePreset('old');
  const controller = createFeatureController(item);
  await assert.rejects(
    controller.applyProfile(
      { key: 'broken', features: ['plain'], commands: [{ group: 'reading', method: 'missing' }] },
      [{ key: 'old', features: ['custom'] }],
    ),
    /unavailable/,
  );
  assert.equal(item.context.get('custom'), true);
  assert.equal(item.context.get('plain'), false);
  assert.equal(item.userState.getProfilePreset(), 'old');
  assert.equal(item.getTransactionUndo(), null);
  controller.cleanup();
});

test('global reset can restore feature and profile state through its transaction', async () => {
  const item = fixture({ stored: { custom: true, plain: true } });
  item.userState.setProfilePreset('reader');
  const controller = createFeatureController(item);
  await controller.resetFeatures();
  assert.equal(item.context.get('custom'), false);
  assert.equal(item.context.get('plain'), false);
  assert.equal(item.userState.getProfilePreset(), '');
  const transaction = item.getTransactionUndo();
  await transaction.restore(transaction.snapshot);
  assert.equal(item.context.get('custom'), true);
  assert.equal(item.context.get('plain'), true);
  assert.equal(item.userState.getProfilePreset(), 'reader');
  controller.cleanup();
});

test('concurrent global resets share one promise, snapshot and undo transaction', async () => {
  const item = fixture({ delayed: true, stored: { plain: true } });
  const controller = createFeatureController(item);
  const rendering = controller.renderSection('section-a');
  const first = controller.resetFeatures();
  const second = controller.resetFeatures();
  assert.equal(second, first);
  assert.equal(item.getSnapshotCount(), 1);
  item.resolveGroup();
  await assert.rejects(rendering, /Stale/);
  await first;
  assert.equal(item.getTransactionUndoCount(), 1);
  controller.cleanup();
});

test('profile apply and deactivate reject concurrent intents and preserve one transaction', async () => {
  const item = fixture({ delayed: true, stored: { custom: true } });
  item.userState.setProfilePreset('old');
  const controller = createFeatureController(item);
  const profiles = [{ key: 'old', features: ['custom'] }, { key: 'next', features: ['plain'] }];
  const first = controller.applyProfile(profiles[1], profiles);
  await assert.rejects(controller.applyProfile(profiles[0], profiles), /already in progress/);
  await assert.rejects(controller.deactivateProfile(profiles[0]), /already in progress/);
  assert.equal(item.getSnapshotCount(), 1);
  item.resolveGroup();
  await first;
  assert.equal(item.getTransactionUndoCount(), 1);
  assert.equal(item.userState.getProfilePreset(), 'next');
  controller.cleanup();
});

test('cleanup during a delayed group load rejects the render and cleans the late service', async () => {
  const item = fixture({ delayed: true });
  const controller = createFeatureController(item);
  const rendering = controller.renderSection('section-a');
  controller.cleanup();
  item.resolveGroup();
  await assert.rejects(rendering, /Stale/);
  assert.equal(item.grid.children.length, 0);
  assert.equal(item.error.hidden, true);
  assert.ok(item.cleanedGroups.includes('reading'));
});

test('controller source has no legacy adapter dependency',async()=>{const source=await readFile(new URL('../src/js/runtime/feature-controller.mjs',import.meta.url),'utf8');['assets/widget.js','A11yAPI','toggleFeature(','createCustomFeature'].forEach(symbol=>assert.equal(source.includes(symbol),false,symbol));});

test('active reset turns features off but preserves favorites and history', async () => {
  const item = fixture({ stored: { plain: true } });
  item.userState.seedPreferences();
  const controller = createFeatureController(item);
  await controller.resetActiveFeatures();
  assert.equal(item.context.state.plain, undefined);
  assert.deepEqual(item.userState.getFavorites(), ['plain']);
  assert.equal(item.userState.getHistory().length, 1);
  assert.equal(item.userState.getProfilePreset(), '');
  assert.equal(item.userState.getLastResetOptions().preserveFavorites, true);
  assert.equal(item.userState.getLastResetOptions().preserveHistory, true);
  assert.equal(item.getLastContextResetOptions().clearPreferences, false);
  controller.cleanup();
});

test('full preference wipe clears favorites, history and profile preset', async () => {
  const item = fixture({ stored: { plain: true } });
  item.userState.seedPreferences();
  const controller = createFeatureController(item);
  await controller.resetAllPreferences();
  assert.equal(item.context.state.plain, undefined);
  assert.deepEqual(item.userState.getFavorites(), []);
  assert.deepEqual(item.userState.getHistory(), []);
  assert.equal(item.userState.getProfilePreset(), '');
  assert.equal(item.userState.getLastResetOptions().preserveFavorites, false);
  assert.equal(item.userState.getLastResetOptions().preserveHistory, false);
  assert.equal(item.getLastContextResetOptions().clearPreferences, true);
  controller.cleanup();
});

