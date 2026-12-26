import assert from 'node:assert/strict';
import { readFile, stat } from 'node:fs/promises';
import test from 'node:test';
import {
  DYSLEXIA_SETTINGS_KEY,
  DYSLEXIA_LAYOUT_PRESETS,
  READING_GUIDE_SETTINGS_KEY,
  applyDyslexiaPreset,
  initialize,
  insertReadingGuideMiddots,
  normalizeDyslexiaSettings,
  normalizeReadingGuideSettings,
  syllabifyReadingGuideWord,
} from '../src/js/groups/reading.mjs';
import { normalizeReaderViewState } from '../src/js/groups/reader-view.mjs';

function target(){const listeners=new Map();return {listeners,addEventListener(name,handler){if(!listeners.has(name))listeners.set(name,new Set());listeners.get(name).add(handler);},removeEventListener(name,handler){listeners.get(name)?.delete(handler);},dispatch(name,event={}){for(const handler of listeners.get(name)||[])handler({target:this,preventDefault(){},stopPropagation(){},...event});}};}
function textNode(value=''){const item={nodeType:3,parentNode:null,isConnected:true};Object.defineProperties(item,{nodeValue:{get(){return value;},set(next){value=String(next);}},textContent:{get(){return value;},set(next){value=String(next);}}});item.replaceWith=function(next){this.parentNode?.replaceChild(next,this);};return item;}
function node(tag='div'){const attrs=new Map(),children=[],eventTarget=target(),style={setProperty(key,value){this[key]=String(value);},removeProperty(key){delete this[key];}};let ownText='';const item=Object.assign(eventTarget,{nodeType:1,tagName:tag.toUpperCase(),style,dataset:{},children,childNodes:children,isConnected:true,parentNode:null,disabled:false,checked:false,value:'',type:'',appendChild(child){children.push(child);child.parentNode=this;child.isConnected=this.isConnected;return child;},replaceChild(next,previous){const index=children.indexOf(previous);if(index>=0){children[index]=next;next.parentNode=this;previous.parentNode=null;}return previous;},replaceChildren(...next){children.splice(0,children.length);next.forEach(child=>this.appendChild(child));},remove(){if(this.parentNode){const index=this.parentNode.children.indexOf(this);if(index>=0)this.parentNode.children.splice(index,1);}this.parentNode=null;this.isConnected=false;},replaceWith(next){this.parentNode?.replaceChild(next,this);},setAttribute(key,value){attrs.set(key,String(value));if(key.startsWith('data-'))this.dataset[key.slice(5).replace(/-([a-z])/g,(_,char)=>char.toUpperCase())]=String(value);},getAttribute:key=>attrs.get(key)??null,getAttributeNames(){return [...attrs.keys()];},hasAttribute:key=>attrs.has(key),removeAttribute(key){attrs.delete(key);if(key.startsWith('data-'))delete this.dataset[key.slice(5).replace(/-([a-z])/g,(_,char)=>char.toUpperCase())];},focus(){this.focused=true;},closest(){return null;},matches(){return false;}});Object.defineProperties(item,{className:{get(){return attrs.get('class')||'';},set(value){if(value)attrs.set('class',String(value));else attrs.delete('class');}},id:{get(){return attrs.get('id')||'';},set(value){if(value)attrs.set('id',String(value));else attrs.delete('id');}},textContent:{get(){return children.length?children.map(child=>child.textContent||'').join(''):ownText;},set(value){ownText=String(value);children.splice(0,children.length);}}});const classValues=()=>new Set(item.className.split(/\s+/).filter(Boolean));item.classList={get values(){return classValues();},contains(value){return classValues().has(value);},add(...values){item.className=[...new Set([...classValues(),...values])].join(' ');},remove(...values){const remove=new Set(values);item.className=[...classValues()].filter(value=>!remove.has(value)).join(' ');},toggle(value,force){const present=this.contains(value),next=force===undefined?!present:Boolean(force);if(next)this.add(value);else this.remove(value);return next;}};return item;}
function walkText(root){const result=[];const visit=current=>{for(const child of current?.children||[]){if(child.nodeType===3)result.push(child);else visit(child);}};visit(root);return result;}
function fixture(storageOverride){const memory=new Map(),queryLog=[],routes=new Map(),exempt=new Set(),heading=node('h2'),paragraph=node('p'),paragraphText=textNode('Bonjour bateau'),toc=node('nav'),tocChild=node('span'),body=node('body'),head=node('head'),html=node('html');heading.textContent='Titre unique';paragraph.appendChild(paragraphText);toc.className='server-summary extra';toc.setAttribute('role','complementary');toc.setAttribute('aria-label','Sommaire serveur');toc.setAttribute('tabindex','7');toc.appendChild(tocChild);body.appendChild(toc);body.appendChild(heading);body.appendChild(paragraph);const document=Object.assign(target(),{body,head,documentElement:html,getElementById(id){let found=null;const visit=current=>{if(current?.id===id)found=current;for(const child of current?.children||[])visit(child);};visit(body);return found;},createElement:node,createTextNode:textNode,querySelectorAll(selector){if(selector.includes('???'))throw Error('invalid selector');return [];},createTreeWalker(root){const nodes=walkText(root);let index=0;return {nextNode(){return nodes[index++]||null;}};}});const storage=storageOverride??{getItem:key=>memory.get(key)??null,setItem:(key,value)=>memory.set(key,value),removeItem:key=>memory.delete(key)};const cleanups=[],factories=new Map(),handlers=new Map(),scope={window:Object.assign(target(),{NodeFilter:{SHOW_TEXT:4},clearTimeout,cancelAnimationFrame(){},innerWidth:1200,innerHeight:800}),document,storage,refs:{root:body},toolkit:{root(){return body;},queryAll(selector){queryLog.push(selector);if(routes.has(selector))return routes.get(selector);if(selector.includes('data-reading-guide-toc'))return [toc];if(selector.includes('h1,h2'))return [heading];if(selector.includes('main p'))return [paragraph];return [];},isExempt(element){return exempt.has(element);}},set(){},registerFeatureFactory(name,factory){factories.set(name,factory);cleanups.push(()=>factories.delete(name));},registerFeature(name,handler){handlers.set(name,handler);cleanups.push(()=>handlers.delete(name));},onCleanup(callback){cleanups.push(callback);}};return {scope,memory,queryLog,routes,exempt,heading,paragraph,paragraphText,toc,tocChild,cleanups,factories,handlers,document};}

test('syllabification helpers are importable and preserve punctuation',()=>{
 assert.equal(syllabifyReadingGuideWord('bonjour'),'bon·jour');
 assert.equal(insertReadingGuideMiddots('Bonjour !'),'Bon·jour !');
 assert.equal(syllabifyReadingGuideWord('été'),'été');
});

test('settings and dyslexia layout presets normalize existing v1 ranges',()=>{
 assert.equal(normalizeDyslexiaSettings({fontSize:99,lineHeight:10,patternPreset:'graphemes'}).fontSize,26);
 assert.equal(applyDyslexiaPreset({},'soft').letterSpacing,.04);
 assert.deepEqual(applyDyslexiaPreset({},'spacing'),{...normalizeDyslexiaSettings({}),...DYSLEXIA_LAYOUT_PRESETS.spacing});
 assert.deepEqual(
  {lineHeight:DYSLEXIA_LAYOUT_PRESETS.spacing.lineHeight,paragraphSpacing:DYSLEXIA_LAYOUT_PRESETS.spacing.paragraphSpacing,letterSpacing:DYSLEXIA_LAYOUT_PRESETS.spacing.letterSpacing,wordSpacing:DYSLEXIA_LAYOUT_PRESETS.spacing.wordSpacing},
  {lineHeight:150,paragraphSpacing:2,letterSpacing:.12,wordSpacing:.16}
 );
 assert.deepEqual(normalizeReadingGuideSettings({mode:'bad',height:999,opacity:0}),{mode:'bar',color:'#ffe28a',opacity:.1,height:320,summaryEnabled:false,syllableEnabled:false,syllableSelector:'main p, main li',focusEnabled:false});
 assert.deepEqual(normalizeReaderViewState({textOnly:1,hideMedia:0,reduceDistractions:'yes'}),{textOnly:true,hideMedia:false,reduceDistractions:true});
});

test('blocked storage, factories, handlers and resets remain safe',()=>{
 const blocked={getItem(){throw Error('blocked');},setItem(){throw Error('blocked');},removeItem(){throw Error('blocked');}},item=fixture(blocked),service=initialize(item.scope);
 assert.deepEqual([...item.factories.keys()],['reader-view-toggle','reading-guide','dyslexie-highlighter']);assert.deepEqual([...item.handlers.keys()],['lecture-texte-seul','lecture-masquer-images','cognitif-reduire-distractions','cognitif-reading-guide','cognitif-dyslexie']);
 assert.doesNotThrow(()=>service.reset({persist:false}));
});

test('focus transformation applies twice and cleanup restores exact tabindex',()=>{
 const item=fixture(),service=initialize(item.scope);item.heading.setAttribute('tabindex','3');item.handlers.get('cognitif-reading-guide')(true);service.setGuide({focusEnabled:true});service.setGuide({focusEnabled:true});
 assert.equal(item.heading.getAttribute('tabindex'),'3');assert.equal(item.heading.classList.values.has('a11y-reading-guide-focus-target'),true);
 item.cleanups.forEach(cleanup=>cleanup());item.cleanups.forEach(cleanup=>cleanup());assert.equal(item.heading.getAttribute('tabindex'),'3');assert.equal(item.heading.classList.values.has('a11y-reading-guide-focus-target'),false);
});

function descendants(root){const result=[];const visit=current=>{for(const child of current?.children||[]){result.push(child);visit(child);}};visit(root);return result;}

test('advanced cards expose every legacy control and honor compact disabled state',()=>{
 const item=fixture();initialize(item.scope);
 const guide=item.factories.get('reading-guide')({slug:'cognitif-reading-guide',label:'Guide',settings:{mode_bar_label:'Barre test',summary_toggle_label:'Sommaire test'}});
 const dyslexia=item.factories.get('dyslexie-highlighter')({slug:'cognitif-dyslexie',label:'Dyslexie',settings:{preset_soft_label:'Doux test',letter_spacing_label:'Lettres test'}});
 const guideNodes=descendants(guide),dyslexiaNodes=descendants(dyslexia);
 assert.deepEqual(new Set(guideNodes.filter(control=>control.dataset?.setting).map(control=>control.dataset.setting)),new Set(['color','opacity','height','summaryEnabled','syllableEnabled','focusEnabled']));
 assert.deepEqual(new Set(guideNodes.filter(control=>control.dataset?.mode).map(control=>control.dataset.mode)),new Set(['bar','lightbox','shade','underline']));
 assert.ok(guideNodes.some(control=>control.textContent==='Barre test'));
 assert.deepEqual(new Set(dyslexiaNodes.filter(control=>control.dataset?.preset).map(control=>control.dataset.preset)),new Set(['soft','strong','calm','spacing']));
 assert.deepEqual(new Set(dyslexiaNodes.filter(control=>control.dataset?.pattern).map(control=>control.dataset.pattern)),new Set(['none','graphemes','confusions','morphemes']));
 assert.deepEqual(new Set(dyslexiaNodes.filter(control=>control.dataset?.setting).map(control=>control.dataset.setting)),new Set(['letter','color','accentInclusive','font','fontSize','lineHeight','letterSpacing','wordSpacing','paragraphSpacing','lineLength','alignLeft','removePatterns','disableItalic','disableBold']));
 const numeric=dyslexiaNodes.filter(control=>control.type==='number');
 assert.equal(numeric.length,6);assert.deepEqual(numeric.map(control=>control.dataset.setting),['fontSize','lineHeight','letterSpacing','wordSpacing','paragraphSpacing','lineLength']);
 assert.deepEqual(numeric.map(control=>[control.min,control.max,control.step]),[['14','26','1'],['100','250','10'],['0','0.12','0.01'],['0','0.24','0.02'],['0','2','0.1'],['52','84','2']]);
 assert.ok(dyslexiaNodes.some(control=>control.textContent==='Doux test'));
 assert.ok(guide.classList.contains('is-disabled'));assert.ok(dyslexia.classList.contains('is-disabled'));
 item.handlers.get('cognitif-reading-guide')(true);item.handlers.get('cognitif-dyslexie')(true);
 assert.equal(guide.classList.contains('is-disabled'),false);assert.equal(dyslexia.classList.contains('is-disabled'),false);
 assert.equal(guideNodes.find(control=>control.dataset?.role==='advanced-options-toggle').hidden,true);assert.equal(dyslexiaNodes.find(control=>control.dataset?.role==='advanced-options-toggle').hidden,true);
});

test('layout presets are editable starting points with visible keyboard values',()=>{
 const item=fixture(),service=initialize(item.scope),card=item.factories.get('dyslexie-highlighter')({slug:'cognitif-dyslexie',label:'Reading',settings:{preset_spacing_label:'Spacing',letter_spacing_label:'Letters'}});
 item.handlers.get('cognitif-dyslexie')(true);const nodes=descendants(card),spacing=nodes.find(control=>control.dataset?.preset==='spacing'),letterNumber=nodes.find(control=>control.type==='number'&&control.dataset?.setting==='letterSpacing');
 spacing.dispatch('click');assert.equal(spacing.getAttribute('aria-pressed'),'true');assert.equal(letterNumber.value,'0.12');
 letterNumber.value='0.1';letterNumber.dispatch('change');assert.equal(service.getState().dyslexia.letterSpacing,.1);assert.equal(spacing.getAttribute('aria-pressed'),'false');
 letterNumber.value='';letterNumber.dispatch('change');assert.equal(letterNumber.value,'0.1');
});

test('visible reading labels resolve settings before i18n and never expose internal identifiers',()=>{
 const item=fixture();item.scope.i18n={t(key,fallback){return {reading_label:'Guide i18n',reading_mode_bar_label:'Barre i18n',reading_mode_lightbox_label:'Focus i18n',reading_reset_label:'Reset i18n',dyslexia_label:'Dyslexie i18n',dyslexia_preset_soft_label:'Doux i18n',dyslexia_pattern_graphemes_label:'Graphèmes i18n',dyslexia_font_option_arial:'Arial i18n',dyslexia_reset_label:'Reset dyslexie i18n'}[key]??fallback;}};initialize(item.scope);
 const guide=item.factories.get('reading-guide')({slug:'cognitif-reading-guide',label:'slug-visible-interdit',settings:{label:'Guide serveur',mode_bar_label:'Barre serveur'}}),dyslexia=item.factories.get('dyslexie-highlighter')({slug:'cognitif-dyslexie',label:'slug-visible-interdit',settings:{}}),guideNodes=descendants(guide),dyslexiaNodes=descendants(dyslexia);
 assert.ok(guideNodes.some(node=>node.textContent==='Guide serveur'));assert.equal(guideNodes.some(node=>node.textContent==='Guide i18n'),false);assert.ok(guideNodes.some(node=>node.textContent==='Barre serveur'));assert.equal(guideNodes.some(node=>node.textContent==='Barre i18n'),false);assert.ok(guideNodes.some(node=>node.textContent==='Focus i18n'));assert.ok(guideNodes.some(node=>node.textContent==='Reset i18n'));
 assert.ok(dyslexiaNodes.some(node=>node.textContent==='Dyslexie i18n'));assert.ok(dyslexiaNodes.some(node=>node.textContent==='Doux i18n'));assert.ok(dyslexiaNodes.some(node=>node.textContent==='Graphèmes i18n'));assert.ok(dyslexiaNodes.some(node=>node.textContent==='Arial i18n'));assert.ok(dyslexiaNodes.some(node=>node.textContent==='Reset dyslexie i18n'));assert.equal([...guideNodes,...dyslexiaNodes].some(node=>node.textContent==='slug-visible-interdit'),false);
 const forbiddenVisible=new Set(['bar','lightbox','shade','underline','soft','strong','calm','none','graphemes','confusions','morphemes','default','arial','verdana','trebuchet','comic','open','dyslexic','luciole','atkinson-hyperlegible','inconstant-regular','accessible-dfa','reset']);
 [...guideNodes,...dyslexiaNodes].forEach(node=>{if(['BUTTON','OPTION','LABEL','LEGEND'].includes(node.tagName))assert.equal(forbiddenVisible.has(node.textContent),false,`technical label exposed: ${node.textContent}`);});
});

test('reading cards use the feature texts sent by the server, but never the slug',()=>{
 const item=fixture();initialize(item.scope);const create=(template,feature)=>descendants(item.factories.get(template)({settings:{},...feature}));
 const guide=create('reading-guide',{slug:'cognitif-reading-guide',label:'Guide titre',hint:'Guide aide',aria_label:'Activer le guide'});
 ['Guide titre','Guide aide'].forEach(text=>assert.ok(guide.some(node=>node.textContent===text),text));assert.ok(guide.some(node=>node.getAttribute?.('aria-label')==='Activer le guide'));
 const dyslexia=create('dyslexie-highlighter',{slug:'cognitif-dyslexie',label:'cognitif-dyslexie'});assert.equal(dyslexia.some(node=>node.textContent==='cognitif-dyslexie'),false);
});

test('source contains no audited public French or technical-key label fallback',async()=>{
 const source=await readFile(new URL('../src/js/groups/reading.mjs',import.meta.url),'utf8');
 ['Sommaire','Titre ${index+1}','Guide de lecture','Réinitialiser','Préréglages','Repérage','Inclure les accents','Neutraliser l’italique','Neutraliser le gras'].forEach(text=>assert.equal(source.includes(text),false,text));
 ["feature.label||''","feature.aria_label||feature.label","labelText(settings,modeLabels[key],key)","labelText(settings,presetLabels[key],key)","labelText(settings,patternLabels[key],key)","labelText(settings,key,value)"].forEach(pattern=>assert.equal(source.includes(pattern),false,pattern));
});

test('server summary is restored node-for-node with attributes and only generated heading ids are removed',()=>{
 const item=fixture(),service=initialize(item.scope),originalAttrs=Object.fromEntries(item.toc.getAttributeNames().map(name=>[name,item.toc.getAttribute(name)]));
 item.handlers.get('cognitif-reading-guide')(true);service.setGuide({summaryEnabled:true});
 assert.notEqual(item.toc.children[0],item.tocChild);const generatedId=item.heading.getAttribute('id');assert.ok(generatedId);
 service.setGuide({summaryEnabled:false});
 assert.equal(item.toc.children.length,1);assert.equal(item.toc.children[0],item.tocChild);assert.deepEqual(Object.fromEntries(item.toc.getAttributeNames().map(name=>[name,item.toc.getAttribute(name)])),originalAttrs);assert.equal(item.heading.hasAttribute('id'),false);
 item.heading.setAttribute('id','server-id');service.setGuide({summaryEnabled:true});service.setGuide({summaryEnabled:false});assert.equal(item.heading.getAttribute('id'),'server-id');
});

test('server selector contract drives content, headings, toc, title marker and syllable targets',()=>{
 const item=fixture(),service=initialize(item.scope),content=node('section');content.querySelectorAll=selector=>selector==='.server-heading'?[item.heading]:[];
 item.routes.set('[data-server-content]',[content]);item.routes.set('[data-server-toc]',[item.toc]);item.routes.set('.server-copy',[item.paragraph]);
 item.factories.get('reading-guide')({slug:'cognitif-reading-guide',label:'Guide',settings:{summary_title_default:'Plan serveur',syllable_selector_default:'.server-copy',selectors:{headings:'.server-heading',contentAttribute:'data-server-content',tocAttribute:'data-server-toc',tocTitleAttribute:'data-server-toc-title',syllableAttribute:'data-server-syllables',animationExemptAttribute:'data-server-allow-animation'}}});
 item.handlers.get('cognitif-reading-guide')(true);service.setGuide({summaryEnabled:true,syllableEnabled:true});
 assert.ok(item.queryLog.includes('[data-server-content]'));assert.ok(item.queryLog.includes('[data-server-toc]'));assert.ok(item.queryLog.includes('.server-copy'));assert.ok(item.queryLog.includes('[data-server-syllables]'));
 assert.equal(item.toc.children[0].textContent,'Plan serveur');assert.equal(item.toc.children[0].hasAttribute('data-server-toc-title'),true);assert.equal(item.paragraphText.nodeValue,'Bon·jour ba·teau');
 assert.equal(service.getState().selectors.animationExemptAttribute,'data-server-allow-animation');
 service.resetGuide();assert.equal(service.getState().guide.syllableSelector,'.server-copy');assert.equal(item.paragraphText.nodeValue,'Bonjour bateau');
});

test('invalid selector settings are tolerated and retain safe historical defaults',()=>{
 const item=fixture(),service=initialize(item.scope);assert.doesNotThrow(()=>item.factories.get('reading-guide')({slug:'cognitif-reading-guide',label:'Guide',settings:{syllable_selector_default:'???',selectors:{headings:'???',contentAttribute:'[bad',tocAttribute:'',syllableAttribute:'bad attr'}}}));
 assert.equal(service.getState().guide.syllableSelector,'main p, main li');assert.equal(service.getState().selectors.headings,'main h2, main h3');assert.equal(service.getState().selectors.contentAttribute,'data-reading-guide-content');
 item.handlers.get('cognitif-reading-guide')(true);assert.doesNotThrow(()=>service.setGuide({summaryEnabled:true,syllableEnabled:true}));
});

test('ContentScope exemptions exclude configured syllable and heading targets',()=>{
 const item=fixture(),service=initialize(item.scope);item.routes.set('.server-copy',[item.paragraph]);item.routes.set('.server-heading',[item.heading]);item.exempt.add(item.paragraph);item.exempt.add(item.heading);
 item.factories.get('reading-guide')({slug:'cognitif-reading-guide',label:'Guide',settings:{syllable_selector_default:'.server-copy',selectors:{headings:'.server-heading'}}});item.handlers.get('cognitif-reading-guide')(true);service.setGuide({summaryEnabled:true,syllableEnabled:true,focusEnabled:true});
 assert.equal(item.paragraphText.nodeValue,'Bonjour bateau');assert.equal(item.heading.hasAttribute('id'),false);assert.equal(item.heading.classList.contains('a11y-reading-guide-focus-target'),false);
 service.setGuide({summaryEnabled:false,syllableEnabled:false,focusEnabled:false});assert.equal(item.paragraphText.nodeValue,'Bonjour bateau');
});

test('syllable reset is idempotent and preserves a concurrent text mutation',()=>{
 const item=fixture(),service=initialize(item.scope);item.handlers.get('cognitif-reading-guide')(true);service.setGuide({syllableEnabled:true});assert.equal(item.paragraphText.nodeValue,'Bon·jour ba·teau');service.setGuide({syllableEnabled:true});assert.equal(item.paragraphText.nodeValue,'Bon·jour ba·teau');item.paragraphText.nodeValue='Mutation éditoriale';service.setGuide({syllableEnabled:false});assert.equal(item.paragraphText.nodeValue,'Mutation éditoriale');item.cleanups.forEach(cleanup=>cleanup());assert.equal(item.paragraphText.nodeValue,'Mutation éditoriale');
});

test('dyslexia highlight reset restores unchanged DOM but preserves a concurrent mutation',()=>{
 const item=fixture(),service=initialize(item.scope);item.handlers.get('cognitif-dyslexie')(true);service.setDyslexia({letter:'b'});const wrapper=item.paragraph.children[0];assert.equal(wrapper.classList.contains('a11y-dyslexie-highlight-wrapper'),true);service.setDyslexia({letter:''});assert.equal(item.paragraph.children[0].nodeType,3);assert.equal(item.paragraph.children[0].nodeValue,'Bonjour bateau');service.setDyslexia({letter:'b'});const concurrent=item.paragraph.children[0];concurrent.children.find(child=>child.classList?.contains('a11y-letter-highlight')).textContent='X';service.setDyslexia({letter:''});assert.equal(item.paragraph.children[0],concurrent);item.cleanups.forEach(cleanup=>cleanup());assert.equal(item.paragraph.children[0],concurrent);
});

test('highlighting skips code and editable content and leaves no wrapper after disable',()=>{
 const item=fixture(),service=initialize(item.scope),code=node('code'),codeText=textNode('boat'),editable=node('div'),editableText=textNode('boat');code.appendChild(codeText);editable.appendChild(editableText);editable.setAttribute('contenteditable','true');code.closest=selector=>selector.includes('code')?code:null;editable.closest=selector=>selector.includes('[contenteditable]')?editable:null;item.document.body.appendChild(code);item.document.body.appendChild(editable);
 item.handlers.get('cognitif-dyslexie')(true);service.setDyslexia({letter:'b'});assert.equal(code.children[0],codeText);assert.equal(editable.children[0],editableText);assert.equal(item.paragraph.children[0].classList.contains('a11y-dyslexie-highlight-wrapper'),true);
 item.handlers.get('cognitif-dyslexie')(false);assert.equal(item.paragraph.children[0].nodeType,3);assert.equal(descendants(item.document.body).some(current=>current.classList?.contains('a11y-dyslexie-highlight-wrapper')),false);
});

test('v1 reset removes guide and dyslexia preferences',()=>{
 const item=fixture();item.memory.set(DYSLEXIA_SETTINGS_KEY,'{}');item.memory.set(READING_GUIDE_SETTINGS_KEY,'{}');const service=initialize(item.scope);service.reset({persist:false});assert.equal(item.memory.has(DYSLEXIA_SETTINGS_KEY),false);assert.equal(item.memory.has(READING_GUIDE_SETTINGS_KEY),false);
});

test('non-French documents suppress restored syllables but allow explicit activation',()=>{const memory=new Map([[READING_GUIDE_SETTINGS_KEY,JSON.stringify({syllableEnabled:true})]]),storage={getItem:key=>memory.get(key)??null,setItem:(key,value)=>memory.set(key,value),removeItem:key=>memory.delete(key)},item=fixture(storage);item.document.documentElement.lang='en';const service=initialize(item.scope);assert.equal(service.getState().guide.syllableEnabled,false);service.setGuide({syllableEnabled:true},false);assert.equal(service.getState().guide.syllableEnabled,true);});

test('French documents restore the syllabification preference',()=>{const memory=new Map([[READING_GUIDE_SETTINGS_KEY,JSON.stringify({syllableEnabled:true})]]),storage={getItem:key=>memory.get(key)??null,setItem:(key,value)=>memory.set(key,value),removeItem:key=>memory.delete(key)},item=fixture(storage);item.document.documentElement.lang='fr-FR';const service=initialize(item.scope);assert.equal(service.getState().guide.syllableEnabled,true);});

test('reading dynamic styles remain inside the marked scope and expose exact spacing reference values',()=>{const item=fixture(),service=initialize(item.scope);item.handlers.get('cognitif-dyslexie')(true);service.applyDyslexiaLayoutPreset('spacing');service.setDyslexia({font:'verdana',removePatterns:true});const css=item.document.head.children.find(child=>child.id==='a11y-reading-module-style').textContent;assert.match(css,/\[data-a11y-content-root\]/);assert.match(css,/:not\(:has\(\[data-a11y-exempt\]\)\)/);assert.match(css,/line-height:150%!important/);assert.match(css,/letter-spacing:0\.12em!important/);assert.match(css,/word-spacing:0\.16em!important/);assert.match(css,/margin-block-end:2em!important/);assert.equal(css.includes('body :where'),false);service.resetDyslexia({persist:false});item.handlers.get('cognitif-dyslexie')(false);assert.equal(item.document.head.children.find(child=>child.id==='a11y-reading-module-style').textContent,'');});

test('reading chunk is isolated and legacy widget symbols are stripped',async()=>{
 const source=await readFile(new URL('../src/js/groups/reading.mjs',import.meta.url),'utf8');['restoreText','clearFocus','clearHighlights','createReadingGuideCard','createDyslexiaCard'].forEach(symbol=>assert.ok(source.includes(symbol),symbol));['TTS_STORAGE_KEY','BRAILLE_SETTINGS_KEY','COLORBLIND_FILTER_PRESETS','EPILEPSY_SETTINGS_KEY'].forEach(symbol=>assert.equal(source.includes(symbol),false));
 try{const chunk=await readFile(new URL('../build/a11y-widget/assets/modules/reading.js',import.meta.url),'utf8'),widget=await readFile(new URL('../build/a11y-widget/assets/widget.js',import.meta.url),'utf8');['DYSLEXIA_SETTINGS_KEY','READING_GUIDE_SETTINGS_KEY','syllabifyReadingGuideWord','createReadingGuideCard','createDyslexiaCard'].forEach(symbol=>assert.ok(chunk.includes(symbol),symbol));['DYSLEXIA_SETTINGS_KEY','READING_GUIDE_SETTINGS_KEY','syllabifyReadingGuideWord','createReadingGuideCard','createDyslexiaCard'].forEach(symbol=>assert.equal(widget.includes(symbol),false,`legacy residue: ${symbol}`));assert.ok((await stat(new URL('../build/a11y-widget/assets/modules/reading.js',import.meta.url))).size>0);}catch(error){if(error?.code!=='ENOENT')throw error;}
});
