import assert from 'node:assert/strict';
import { readFile, stat } from 'node:fs/promises';
import test from 'node:test';
import {
  BRAILLE_SELECTION_MAX_LENGTH,
  BRAILLE_SETTINGS_KEY,
  clampBrailleSelection,
  initialize,
  translateBraille,
  translateBrailleContracted,
  translateBrailleUncontracted,
} from '../src/js/groups/braille.mjs';

function target() {
  const listeners = new Map();
  return {
    listeners,
    addEventListener(name, handler) { if (!listeners.has(name)) listeners.set(name, new Set()); listeners.get(name).add(handler); },
    removeEventListener(name, handler) { listeners.get(name)?.delete(handler); },
  };
}

function element(tag='div') { const attrs=new Map();return Object.assign(target(),{tagName:tag.toUpperCase(),children:[],dataset:{},style:{},textContent:'',isConnected:true,appendChild(child){this.children.push(child);child.parentNode=this;return child;},replaceChildren(...children){this.children=children;},setAttribute(key,value){attrs.set(key,String(value));},getAttribute(key){return attrs.get(key)??null;},remove(){this.isConnected=false;},focus(){},classList:{toggle(){},add(){},remove(){}}}); }
function renderedText(node){return [node.textContent,...(node.children||[]).flatMap(renderedText)].filter(Boolean);}
function descendants(node){return [node,...(node.children||[]).flatMap(descendants)];}

function fixture(adapter) {
  const document = Object.assign(target(), { body: element('body'), createElement: element });
  const memory = new Map();
  const storage = adapter ?? { getItem: (key) => memory.get(key) ?? null, setItem: (key, value) => memory.set(key, value), removeItem: (key) => memory.delete(key) };
  const cleanups = [], factories = new Map(), handlers = new Map();
  const scope = {
    document, storage, refs: {}, set() {},
    window: { getSelection: () => ({ rangeCount: 0, toString: () => '' }), setTimeout, clearTimeout, innerWidth: 1200, innerHeight: 800, navigator: {} },
    registerFeatureFactory(name, factory) { factories.set(name, factory); cleanups.push(() => factories.delete(name)); },
    registerFeature(name, handler) { handlers.set(name, handler); cleanups.push(() => handlers.delete(name)); },
    onCleanup(callback) { cleanups.push(callback); },
  };
  return { scope, document, memory, cleanups, factories, handlers };
}

test('contracted and uncontracted visual mappings stay distinct without claiming BFU validation', () => {
  assert.equal(translateBrailleUncontracted('Bonjour 2!'), '⠠⠃⠕⠝⠚⠕⠥⠗ ⠼⠃⠖');
  assert.equal(translateBrailleContracted('les eaux'), '⠇⠎ ⠑⠡');
  assert.equal(translateBraille('chou', 'contracted'), '⠡⠳');
  assert.equal(translateBraille('chou', 'uncontracted'), '⠉⠓⠕⠥');
});

test('contracted braille card is explicitly marked as French',()=>{const item=fixture();initialize(item.scope);const card=item.factories.get('braille-translator')({slug:'braille-contracte',label:'Contracted',settings:{mode:'contracted'}});assert.equal(card.getAttribute('lang'),'fr');});

test('selection normalization is bounded and reports truncation', () => {
  const value = clampBrailleSelection(`  ${'a'.repeat(900)}  `);
  assert.equal(value.text.length, BRAILLE_SELECTION_MAX_LENGTH);
  assert.equal(value.truncated, true);
  assert.deepEqual(clampBrailleSelection('  deux   mots '), { text: 'deux mots', truncated: false });
});

test('blocked v1 storage is tolerated and reset remains safe', () => {
  const blocked = { getItem() { throw new Error('blocked'); }, setItem() { throw new Error('blocked'); }, removeItem() { throw new Error('blocked'); } };
  const item = fixture(blocked); const service = initialize(item.scope);
  assert.equal(service.translate('abc'), '⠁⠃⠉');
  assert.doesNotThrow(() => service.reset({ persist: false }));
});

test('initializer registers one factory, two handlers, and cleans listeners idempotently', () => {
  const item = fixture(); initialize(item.scope);
  assert.deepEqual([...item.factories.keys()], ['braille-translator']);
  assert.deepEqual([...item.handlers.keys()], ['braille-contracte', 'braille-decontracte']);
  assert.equal(item.document.listeners.get('selectionchange').size, 1);
  item.cleanups.forEach((cleanup) => cleanup()); item.cleanups.forEach((cleanup) => cleanup());
  assert.equal(item.document.listeners.get('selectionchange').size, 0);
});

test('reset removes the declared v1 key', () => {
  const item = fixture(); item.memory.set(BRAILLE_SETTINGS_KEY, JSON.stringify({ 'braille-contracte': { lastOriginal: 'x', lastBraille: '⠭' } }));
  const service = initialize(item.scope); service.reset({ persist: false });
  assert.equal(item.memory.has(BRAILLE_SETTINGS_KEY), false);
});

test('viewer controls live in the isolated chunk and distributed widget is stripped', async () => {
  const source = await readFile(new URL('../src/js/groups/braille.mjs', import.meta.url), 'utf8');
  ['a11y-mobile-compact--braille','a11y-braille-viewer__tool','is-large-dots','openDetached','pointermove','clipboard'].forEach((symbol) => assert.ok(source.includes(symbol), symbol));
  const forbidden = ['TTS_STORAGE_KEY','speechSynthesis','COLORBLIND_FILTER_PRESETS','DYSLEXIA_SETTINGS_KEY'];
  forbidden.forEach((symbol) => assert.equal(source.includes(symbol), false));
  try {
    const chunk = await readFile(new URL('../build/a11y-widget/assets/modules/braille.js', import.meta.url), 'utf8');
    const widget = await readFile(new URL('../build/a11y-widget/assets/widget.js', import.meta.url), 'utf8');
    ['BRAILLE_SETTINGS_KEY','BRAILLE_TEMPLATE_NAME','translateBraille','createBraille'].forEach((symbol) => { assert.ok(chunk.includes(symbol)); assert.equal(widget.includes(symbol), false); });
    forbidden.forEach((symbol) => assert.equal(chunk.includes(symbol), false));
    assert.ok((await stat(new URL('../build/a11y-widget/assets/modules/braille.js', import.meta.url))).size > 0);
  } catch (error) { if (error?.code !== 'ENOENT') throw error; }
});

test('braille renders supplied settings and omits audited public fallback copy', async()=>{
  const item=fixture();initialize(item.scope);const card=item.factories.get('braille-translator')({slug:'braille-contracte',label:'Braille label',aria_label:'Braille aria',settings:{mode:'contracted',compact_label:'COMPACT SETTING',selection_label:'SELECTION SETTING',result_label:'RESULT SETTING',viewer_title:'VIEWER SETTING',viewer_aria:'VIEWER ARIA',viewer_copy_label:'COPY ARIA',viewer_large_label:'LARGE ARIA',viewer_normal_label:'NORMAL ARIA',viewer_detach_label:'DETACH ARIA',viewer_close_label:'CLOSE ARIA',viewer_copy_text:'COPY SETTING',viewer_large_text:'LARGE SETTING',viewer_normal_text:'NORMAL SETTING',viewer_detach_text:'DETACH SETTING',viewer_mode_value:'MODE SETTING'}});
  const values=renderedText(card);['COMPACT SETTING','SELECTION SETTING','RESULT SETTING','VIEWER SETTING','COPY SETTING','LARGE SETTING','DETACH SETTING','MODE SETTING'].forEach(value=>assert.ok(values.includes(value),value));
  const aria=descendants(card).map(node=>node.getAttribute?.('aria-label')).filter(value=>value!==null&&value!==undefined);assert.equal(aria.includes(''),false);['Braille aria','VIEWER ARIA','COPY ARIA','LARGE ARIA','DETACH ARIA'].forEach(value=>assert.ok(aria.includes(value),value));
  const source=await readFile(new URL('../src/js/groups/braille.mjs',import.meta.url),'utf8');['Détails Braille','Aucune sélection','Braille contracté','Braille non contracté','Copier la transcription','Agrandir les points','Détacher la visionneuse'].forEach(value=>assert.equal(source.includes(value),false,value));
});
