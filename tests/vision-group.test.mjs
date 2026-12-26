import assert from 'node:assert/strict';
import { readFile, stat } from 'node:fs/promises';
import test from 'node:test';
import {
  BRIGHTNESS_SETTINGS_KEY,
  COLORBLIND_FILTER_PRESETS,
  COLORBLIND_SETTINGS_STORAGE_KEY,
  MIGRAINE_DEFAULTS,
  MIGRAINE_SETTINGS_KEY,
  applyMigrainePreset,
  composeVisionFilters,
  initialize,
  normalizeBrightnessSettings,
  normalizeMigraineSettings,
  resolveColorblindActive,
} from '../src/js/groups/vision.mjs';

function eventTarget() { const listeners=new Map();return {listeners,addEventListener(name,handler){if(!listeners.has(name))listeners.set(name,new Set());listeners.get(name).add(handler);},removeEventListener(name,handler){listeners.get(name)?.delete(handler);}}; }
function element(tag='div'){const target=eventTarget(),attrs=new Map();return Object.assign(target,{tagName:tag.toUpperCase(),style:{},dataset:{},className:'',textContent:'',children:[],isConnected:true,appendChild(child){this.children.push(child);child.parentNode=this;return child;},remove(){this.isConnected=false;},setAttribute(key,value){attrs.set(key,String(value));},classList:{toggle(){},add(){},remove(){}},getAttribute(key){return attrs.get(key)??null;}});}
function renderedText(node){return [node.textContent,...(node.children||[]).flatMap(renderedText)].filter(Boolean);}
function descendants(node){return [node,...(node.children||[]).flatMap(descendants)];}
function fixture(storageOverride){const memory=new Map(),head=element('head'),root=element('html'),document=Object.assign(eventTarget(),{head,documentElement:root,getElementById(){return null;},createElement:element});const storage=storageOverride??{getItem:key=>memory.get(key)??null,setItem:(key,value)=>memory.set(key,value),removeItem:key=>memory.delete(key)};const cleanups=[],factories=new Map(),handlers=new Map();const scope={window:{setTimeout},document,storage,refs:{},registerFeatureFactory(name,factory){factories.set(name,factory);cleanups.push(()=>factories.delete(name));},registerFeature(name,handler){handlers.set(name,handler);cleanups.push(()=>handlers.delete(name));},onCleanup(callback){cleanups.push(callback);},set(){}};return {scope,memory,cleanups,factories,handlers,head};}

test('brightness and migraine settings normalize ranges and presets',()=>{
 assert.deepEqual(normalizeBrightnessSettings({mode:'high-contrast',contrast:999,brightness:0,saturation:'bad'}),{mode:'high_contrast',contrast:200,brightness:50,saturation:100});
 assert.deepEqual(normalizeMigraineSettings({colorTheme:'bad',brightness:999}),{...MIGRAINE_DEFAULTS,brightness:115});
 const crisis=applyMigrainePreset(MIGRAINE_DEFAULTS,'crisis');assert.equal(crisis.removePatterns,true);assert.equal(crisis.blueLight,85);
});

test('colorblind exclusivity preserves one variant per family and achromatopsia is global-exclusive',()=>{
 let active=resolveColorblindActive(new Set(),'vision-daltonisme-protanopie',true);active=resolveColorblindActive(active,'vision-daltonisme-protanomalie',true);
 assert.deepEqual([...active],['vision-daltonisme-protanomalie']);
 active=resolveColorblindActive(active,'vision-daltonisme-achromatopsie',true);assert.deepEqual([...active],['vision-daltonisme-achromatopsie']);
});

test('filter composition is stable colorblind then migraine then brightness',()=>{
 assert.equal(composeVisionFilters({brightness:'brightness(90%)',colorblind:'grayscale(50%)',migraine:'sepia(30%)'}),'grayscale(50%) sepia(30%) brightness(90%)');
});

test('blocked v1 storage, reset, factories and handlers are safe',()=>{
 const blocked={getItem(){throw Error('blocked');},setItem(){throw Error('blocked');},removeItem(){throw Error('blocked');}};const item=fixture(blocked),service=initialize(item.scope);
 assert.deepEqual([...item.factories.keys()],['brightness-settings','migraine-relief','vision-colorblind']);
 assert.equal(item.handlers.has('luminosite-reglages'),true);assert.equal(item.handlers.has('vision-migraine'),true);Object.keys(COLORBLIND_FILTER_PRESETS).forEach(slug=>assert.equal(item.handlers.has(slug),true));
 assert.doesNotThrow(()=>service.reset({persist:false}));
});

test('v1 keys reset and cleanup restore dynamic styles idempotently',()=>{
 const item=fixture();item.memory.set(BRIGHTNESS_SETTINGS_KEY,'{}');item.memory.set(MIGRAINE_SETTINGS_KEY,'{}');item.memory.set(COLORBLIND_SETTINGS_STORAGE_KEY,'{}');const service=initialize(item.scope);
 item.handlers.get('luminosite-reglages')(true);service.setBrightness({mode:'grayscale'});assert.equal(item.head.children.some(child=>child.id==='a11y-vision-module-styles'),true);
 service.reset({persist:false});assert.equal(item.memory.has(BRIGHTNESS_SETTINGS_KEY),false);assert.equal(item.memory.has(MIGRAINE_SETTINGS_KEY),false);assert.equal(item.memory.has(COLORBLIND_SETTINGS_STORAGE_KEY),false);
 item.cleanups.forEach(cleanup=>cleanup());item.cleanups.forEach(cleanup=>cleanup());assert.equal(item.head.children.find(child=>child.id==='a11y-vision-module-styles').isConnected,false);
});

test('vision dynamic filters are fail-safe scoped around managed exemptions',()=>{const item=fixture(),service=initialize(item.scope);item.handlers.get('luminosite-reglages')(true);service.setBrightness({mode:'high_contrast'});const css=item.head.children.find(child=>child.id==='a11y-vision-module-styles').textContent;assert.match(css,/\[data-a11y-content-root\]/);assert.match(css,/:not\(:has\(\[data-a11y-exempt\]\)\)/);assert.equal(/body\s*[>{:]/.test(css),false);service.reset({persist:false});assert.equal(item.head.children.find(child=>child.id==='a11y-vision-module-styles').textContent,'');});

test('chunk owns Vision symbols and distributed widget is stripped',async()=>{
 const source=await readFile(new URL('../src/js/groups/vision.mjs',import.meta.url),'utf8');['forced-colors: none','data-a11y-exempt','createBrightnessCard','createMigraineCard','createColorblindCard'].forEach(symbol=>assert.ok(source.includes(symbol),symbol));
 ['TTS_STORAGE_KEY','BRAILLE_SETTINGS_KEY','DYSLEXIA_SETTINGS_KEY','EPILEPSY_SETTINGS_KEY'].forEach(symbol=>assert.equal(source.includes(symbol),false));
 try{const chunk=await readFile(new URL('../build/a11y-widget/assets/modules/vision.js',import.meta.url),'utf8'),widget=await readFile(new URL('../build/a11y-widget/assets/widget.js',import.meta.url),'utf8');
 ['BRIGHTNESS_SETTINGS_KEY','MIGRAINE_SETTINGS_KEY','COLORBLIND_FILTER_PRESETS','createBrightnessCard','createMigraineCard','createColorblindCard','composeVisionFilters'].forEach(symbol=>{assert.ok(chunk.includes(symbol),symbol);assert.equal(widget.includes(symbol),false,symbol);});
 ['TTS_STORAGE_KEY','BRAILLE_SETTINGS_KEY','DYSLEXIA_SETTINGS_KEY','EPILEPSY_SETTINGS_KEY'].forEach(symbol=>assert.equal(chunk.includes(symbol),false));assert.ok((await stat(new URL('../build/a11y-widget/assets/modules/vision.js',import.meta.url))).size>0);
 }catch(error){if(error?.code!=='ENOENT')throw error;}
});

test('vision renders settings labels instead of technical identifiers or audited fallback copy',async()=>{
 const item=fixture();initialize(item.scope);const settings={modes_label:'MODE SETTING',reset_label:'RESET SETTING',contrast_label:'CONTRAST SETTING',brightness_label:'BRIGHTNESS SETTING',saturation_label:'SATURATION SETTING'};['normal','night','blue_light','high_contrast','low_contrast','grayscale'].forEach(value=>settings[`mode_${value}_label`]=`OPTION ${value}`);
 const card=item.factories.get('brightness-settings')({slug:'technical-brightness-id',label:'Brightness label',aria_label:'Brightness aria',settings});const values=renderedText(card);
 ['RESET SETTING','CONTRAST SETTING','BRIGHTNESS SETTING','SATURATION SETTING',...Object.values(settings).filter(value=>value.startsWith('OPTION '))].forEach(value=>assert.ok(values.includes(value),value));assert.equal(values.includes('technical-brightness-id'),false);
 assert.equal(descendants(card).filter(node=>['INPUT','SELECT'].includes(node.tagName)).some(node=>node.getAttribute('aria-label')===''),false);
 const migraine=item.factories.get('migraine-relief')({slug:'vision-migraine',label:'Migraine label',aria_label:'Migraine aria',settings:{theme_label:'THEME ARIA',theme_option_none:'NONE SETTING',theme_option_grayscale:'GRAY SETTING',theme_option_amber:'AMBER SETTING',intensity_label:'INTENSITY SETTING',remove_patterns_label:'PATTERNS SETTING',increase_spacing_label:'SPACING SETTING',preset_mild_label:'MILD SETTING',preset_moderate_label:'MODERATE SETTING',preset_strong_label:'STRONG SETTING',preset_crisis_label:'CRISIS SETTING'}});const migraineValues=renderedText(migraine);['NONE SETTING','GRAY SETTING','AMBER SETTING','INTENSITY SETTING','MILD SETTING','MODERATE SETTING','STRONG SETTING','CRISIS SETTING'].forEach(value=>assert.ok(migraineValues.includes(value),value));const migraineControls=descendants(migraine).filter(node=>['INPUT','SELECT'].includes(node.tagName)),ariaLabels=migraineControls.map(node=>node.getAttribute('aria-label'));assert.equal(ariaLabels.includes(''),false);['THEME ARIA','INTENSITY SETTING','PATTERNS SETTING','SPACING SETTING'].forEach(value=>assert.ok(ariaLabels.includes(value),value));
 const source=await readFile(new URL('../src/js/groups/vision.mjs',import.meta.url),'utf8');['Réinitialiser','Intensité','Daltonisme'].forEach(value=>assert.equal(source.includes(value),false,value));assert.equal(/append\(document,(?:mode|theme|presets),'(?:option|button)'[^\n]*,value\)/.test(source),false);
});

test('color distinction copy describes preferences without diagnosis or restoration claims',async()=>{
 const registry=await readFile(new URL('../includes/feature-registry/sections.php',import.meta.url),'utf8');
 ['Color distinction aids','Effect intensity','They do not provide a diagnosis or restore normal color vision.','Red-green aid — deutan, strong','Red-green aid — protan, moderate','Blue-yellow aid — moderate','Grayscale comfort'].forEach(copy=>assert.ok(registry.includes(copy),copy));
 ['Activate deuteranopia mode','Activate protanopia mode','Activate tritanopia mode','Activate achromatopsia mode'].forEach(copy=>assert.equal(registry.includes(copy),false,copy));
});

test('colorblind rows expose visible copy, clickable switches and associated named controls',()=>{
 const item=fixture();initialize(item.scope);const settings={intensity:'INTENSITY',sensitivity:'SENSITIVITY',photophobia:'PHOTOPHOBIA',contrast:'CONTRAST',brightness:'BRIGHTNESS',text_scale:'TEXT SCALE',sensitivity_low:'LOW',sensitivity_normal:'NORMAL',sensitivity_high:'HIGH',photophobia_mild:'MILD',photophobia_moderate:'MODERATE',photophobia_severe:'SEVERE'};
 const children=Object.keys(COLORBLIND_FILTER_PRESETS).map((slug,index)=>({slug,label:`VISIBLE LABEL ${index+1}`,aria_label:`SWITCH ${index+1}`,hint:index===0?'VISIBLE HINT':'',settings:{}}));
 const card=item.factories.get('vision-colorblind')({label:'Daltonisme',hint:'PARENT SAFETY NOTE',settings,children}),nodes=descendants(card),rows=nodes.filter(node=>node.className==='a11y-colorblind-item');
 assert.equal(rows.length,children.length);
 rows.forEach((row,index)=>{const rowNodes=descendants(row),visibleLabels=rowNodes.filter(node=>node.className==='label').map(node=>node.textContent);assert.ok(visibleLabels.includes(`VISIBLE LABEL ${index+1}`));const switchInput=rowNodes.find(node=>node.tagName==='INPUT'&&node.getAttribute('data-role')==='feature-input');assert.equal(switchInput.getAttribute('aria-label'),`SWITCH ${index+1}`);assert.equal(switchInput.parentNode.tagName,'LABEL');});
 assert.ok(renderedText(card).includes('VISIBLE HINT'));
 assert.ok(renderedText(card).includes('PARENT SAFETY NOTE'));
 const controls=nodes.filter(node=>['INPUT','SELECT'].includes(node.tagName));controls.filter(control=>control.getAttribute('data-role')!=='feature-input').forEach(control=>{const id=control.getAttribute('id');assert.ok(id);const label=nodes.find(node=>node.tagName==='LABEL'&&node.getAttribute('for')===id);assert.ok(label?.textContent);assert.ok(control.getAttribute('aria-label'));});
 const fieldValues=nodes.filter(node=>node.className==='a11y-colorblind-field-value');assert.ok(fieldValues.length>=children.length);assert.equal(fieldValues.some(node=>node.textContent===''),false);
});
