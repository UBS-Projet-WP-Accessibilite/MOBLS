export const BRAILLE_SLUGS = Object.freeze({ contracted: 'braille-contracte', uncontracted: 'braille-decontracte' });
export const BRAILLE_TEMPLATE_NAME = 'braille-translator';
export const BRAILLE_SETTINGS_KEY = 'a11y-widget-braille-settings:v1';
export const BRAILLE_SELECTION_MAX_LENGTH = 600;

const TABLE = Object.freeze({
  a:'⠁',b:'⠃',c:'⠉',d:'⠙',e:'⠑',f:'⠋',g:'⠛',h:'⠓',i:'⠊',j:'⠚',k:'⠅',l:'⠇',m:'⠍',n:'⠝',o:'⠕',p:'⠏',q:'⠟',r:'⠗',s:'⠎',t:'⠞',u:'⠥',v:'⠧',w:'⠺',x:'⠭',y:'⠽',z:'⠵',
  ' ':' ','\n':'\n','\r':'','\t':'\t',' ':' ','.':'⠲',',':'⠂',';':'⠆',':':'⠒','!':'⠖','?':'⠦','"':'⠐⠄',"'":'⠄','(':'⠐⠣',')':'⠐⠜','[':'⠨⠣',']':'⠨⠜','{':'⠸⠣','}':'⠸⠜','-':'⠤','_':'⠸⠤','/':'⠌','\\':'⠸⠌','@':'⠈⠁','#':'⠼','$':'⠈⠎','%':'⠨⠴','&':'⠈⠯','*':'⠐⠔','+':'⠐⠖','=':'⠐⠶','|':'⠸⠳','~':'⠐⠐','`':'⠈⠄','^':'⠘',
  '€':'⠈⠑','§':'⠨⠎','¶':'⠨⠏','†':'⠨⠞','‡':'⠨⠉','•':'⠐⠂','…':'⠐⠆','©':'⠨⠉','®':'⠨⠗','™':'⠨⠞⠍','«':'⠐⠦','»':'⠐⠴','‘':'⠄','’':'⠄','“':'⠐⠄','”':'⠐⠄','–':'⠤','—':'⠸⠤',
  0:'⠼⠴',1:'⠼⠁',2:'⠼⠃',3:'⠼⠉',4:'⠼⠙',5:'⠼⠑',6:'⠼⠋',7:'⠼⠛',8:'⠼⠓',9:'⠼⠊',
  'à':'⠁','â':'⠡','ä':'⠡','é':'⠑','è':'⠑','ê':'⠑','ë':'⠑','î':'⠊','ï':'⠊','ô':'⠕','ö':'⠕','ù':'⠥','û':'⠥','ü':'⠳','ç':'⠉','œ':'⠡⠑','æ':'⠡⠑',
});
const CONTRACTIONS = [
  ['eaux','⠑⠡'],['aux','⠡⠥'],['eau','⠑⠡'],['eur','⠑⠥⠗'],['eux','⠑⠥'],['oin','⠕⠊⠝'],['ien','⠊⠑⠝'],['ion','⠊⠕⠝'],['qui','⠟⠥⠊'],['que','⠟⠥⠑'],['pour','⠏⠥⠗'],['dans','⠙⠁⠝⠎'],['plus','⠏⠇⠥⠎'],['comme','⠉⠕⠍⠍⠑'],['ses','⠎⠑⠎'],['ces','⠉⠑⠎'],['mes','⠍⠑⠎'],['tes','⠞⠑⠎'],['les','⠇⠎'],['des','⠙⠎'],['pas','⠏⠁⠎'],['sur','⠎⠥⠗'],['avec','⠁⠧⠉'],['mais','⠍⠁⠊⠎'],['par','⠏⠗'],['ch','⠡'],['ou','⠳'],['st','⠌'],['au','⠡⠥'],['ea','⠑'],['ui','⠥⠊'],['en','⠑⠝'],['in','⠊⠝'],['an','⠁⠝'],['oi','⠕⠊'],['on','⠕⠝'],['un','⠥⠝'],['eu','⠑⠥'],['qu','⠟⠥'],['gu','⠛⠥'],['gn','⠛⠝'],['ph','⠏⠓'],['th','⠞⠓'],['le','⠇'],['la','⠇'],['de','⠙'],['et','⠑'],['du','⠙⠥'],['ce','⠉⠑'],['ci','⠉⠊'],['je','⠚⠑'],['me','⠍⠑'],['ne','⠝⠑'],['se','⠎⠑'],['te','⠞⠑'],
].sort((a,b)=>b[0].length-a[0].length);

function glyph(char) {
  if (Object.hasOwn(TABLE, char)) return TABLE[char];
  const lower = char.toLowerCase();
  if (lower !== char && Object.hasOwn(TABLE, lower)) return char === char.toUpperCase() ? `⠠${TABLE[lower]}` : TABLE[lower];
  return '?';
}

export function translateBrailleUncontracted(text) {
  let output = '';
  for (const char of typeof text === 'string' ? text : '') output += glyph(char);
  return output;
}

export function translateBrailleContracted(text) {
  if (typeof text !== 'string') return '';
  let output = '';
  for (let index = 0; index < text.length;) {
    const pair = CONTRACTIONS.find(([source]) => text.startsWith(source, index));
    if (pair) { output += pair[1]; index += pair[0].length; continue; }
    const codePoint = String.fromCodePoint(text.codePointAt(index));
    output += glyph(codePoint); index += codePoint.length;
  }
  return output;
}

export function translateBraille(text, mode = 'uncontracted') {
  return mode === 'contracted' ? translateBrailleContracted(text) : translateBrailleUncontracted(text);
}

export function clampBrailleSelection(text) {
  const raw = typeof text === 'string' ? text.replace(/\s+/g, ' ').trim() : '';
  return { text: raw.slice(0, BRAILLE_SELECTION_MAX_LENGTH), truncated: raw.length > BRAILLE_SELECTION_MAX_LENGTH };
}

function append(document, parent, tag, className = '', text = '') {
  const node = document.createElement(tag); if (className) node.className = className; if (text) node.textContent = text; parent.appendChild(node); return node;
}

function compact(document, label) {
  const details = document.createElement('details'); details.className = 'a11y-mobile-compact a11y-mobile-compact--braille'; details.setAttribute('data-role','mobile-compact');
  const summary = append(document, details, 'summary', 'a11y-mobile-compact__summary');
  append(document, summary, 'span', 'a11y-mobile-compact__label', label);
  const state = append(document, summary, 'span', 'a11y-mobile-compact__state'); state.setAttribute('data-role','mobile-compact-state');
  const content = append(document, details, 'div', 'a11y-mobile-compact__content'); return { details, state, content };
}

function defaults() {
  return Object.fromEntries(Object.values(BRAILLE_SLUGS).map((slug) => [slug, { lastOriginal: '', lastBraille: '' }]));
}

export function initialize(scope) {
  const { window, document, storage } = scope;
  const instances = new Map(); const active = new Set(); const removers = new Set(); const timers = new Set();
  let cleaned = false; let selection = { text: '', truncated: false }; let settings = load();

  function load() {
    try { const parsed = JSON.parse(storage?.getItem?.(BRAILLE_SETTINGS_KEY) || '{}'); return { ...defaults(), ...(parsed && typeof parsed === 'object' ? parsed : {}) }; }
    catch { return defaults(); }
  }
  function persist() { try { storage?.setItem?.(BRAILLE_SETTINGS_KEY, JSON.stringify(settings)); } catch { /* blocked */ } }
  function listen(target,type,handler,options) { target?.addEventListener?.(type,handler,options); let on=true; const off=()=>{if(!on)return;on=false;target?.removeEventListener?.(type,handler,options);removers.delete(off);};removers.add(off);return off; }
  function schedule(callback) { const id=window.setTimeout?.(()=>{timers.delete(id);if(!cleaned)callback();},0); if(id!==undefined)timers.add(id); }
  function state(slug) { if (!settings[slug] || typeof settings[slug] !== 'object') settings[slug]={lastOriginal:'',lastBraille:''}; return settings[slug]; }
  function setResult(slug, original, result) { settings={...settings,[slug]:{lastOriginal:original,lastBraille:result}}; persist(); sync(); }

  function selected() {
    try { const value=window.getSelection?.(); const node=value?.rangeCount?value.getRangeAt(0)?.commonAncestorContainer:null; if(node&&scope.refs?.root?.contains?.(node))return {text:'',truncated:false}; return clampBrailleSelection(String(value??'')); }
    catch { return {text:'',truncated:false}; }
  }
  function refreshSelection() { selection=selected(); active.forEach((slug)=>{if(selection.text){const instance=[...(instances.get(slug)||[])][0];const mode=instance?.mode||(slug===BRAILLE_SLUGS.contracted?'contracted':'uncontracted');setResult(slug,selection.text,translateBraille(selection.text,mode));}}); sync(); }

  function cells(container,text) { container?.replaceChildren?.(); for(const char of text||''){const cell=append(document,container,'span','a11y-braille__cell',char);cell.setAttribute('aria-hidden','true');} }
  function closeDetached(instance, restore=true) { const detached=instance?.detached;if(!detached)return;detached.wrapper.remove?.();instance.detached=null;if(restore)instance.detachButton?.focus?.({preventScroll:true}); }
  function syncDetached(instance) { if(!instance.detached)return;cells(instance.detached.cells,instance.viewerBraille);instance.detached.original.textContent=instance.viewerSource;instance.detached.mode.textContent=instance.modeText; }

  function drag(wrapper,event) {
    if(event.pointerType==='mouse'&&event.button!==0)return; const rect=wrapper.getBoundingClientRect(); const dx=event.clientX-rect.left,dy=event.clientY-rect.top;
    const move=(e)=>{wrapper.style.left=`${Math.max(0,Math.min(e.clientX-dx,window.innerWidth-rect.width))}px`;wrapper.style.top=`${Math.max(0,Math.min(e.clientY-dy,window.innerHeight-rect.height))}px`;};
    const stop=()=>{offMove();offUp();offCancel();}; const offMove=listen(wrapper,'pointermove',move),offUp=listen(wrapper,'pointerup',stop),offCancel=listen(wrapper,'pointercancel',stop); event.preventDefault?.();
  }
  function openDetached(instance) {
    if(instance.detached?.wrapper?.isConnected){instance.detached.wrapper.focus?.({preventScroll:true});return;}
    const wrapper=append(document,scope.refs?.root||document.body,'div','a11y-braille-viewer-popout');wrapper.tabIndex=-1;wrapper.setAttribute('role','dialog');wrapper.setAttribute('aria-label',instance.texts.viewer_title);
    const viewer=append(document,wrapper,'div','a11y-braille-viewer a11y-braille-viewer--detached');const bar=append(document,viewer,'div','a11y-braille-viewer__titlebar');append(document,bar,'span','a11y-braille-viewer__title',instance.texts.viewer_title);
    const close=append(document,bar,'button','a11y-braille-viewer__tool','×');close.type='button';close.setAttribute('aria-label',instance.texts.viewer_close_label);
    const display=append(document,viewer,'div','a11y-braille-viewer__display');const cellBox=append(document,display,'div','a11y-braille-viewer__cells');const original=append(document,display,'div','a11y-braille-viewer__text');const mode=append(document,viewer,'p','a11y-braille-viewer__mode');
    instance.detached={wrapper,cells:cellBox,original,mode};listen(bar,'pointerdown',(e)=>drag(wrapper,e));listen(close,'click',()=>closeDetached(instance));syncDetached(instance);wrapper.focus?.({preventScroll:true});
  }
  async function copy(text) { try { if(window.navigator?.clipboard?.writeText){await window.navigator.clipboard.writeText(text);return true;} }catch{/* fallback */} try{const area=append(document,document.body,'textarea');area.value=text;area.select?.();const ok=document.execCommand?.('copy');area.remove?.();return Boolean(ok);}catch{return false;} }

  const textKeys=['selection_label','selection_empty','selection_hint','selection_missing','selection_truncated','result_label','result_empty','viewer_title','viewer_aria','viewer_example','viewer_mode_value','viewer_copy_label','viewer_copied_label','viewer_large_label','viewer_normal_label','viewer_detach_label','viewer_close_label','viewer_copy_text','viewer_large_text','viewer_normal_text','viewer_detach_text','compact_label','mode_contracted','mode_uncontracted','intro'];
  function texts(feature) { const s=feature?.settings||{};return Object.fromEntries(textKeys.map(key=>{if(typeof s[key]==='string')return [key,s[key]];const value=scope.i18n?.t?.(`braille_${key}`,'');return [key,typeof value==='string'?value:''];})); }
  function syncInstance(instance) {
    const stored=state(instance.slug), enabled=active.has(instance.slug), has=Boolean(stored.lastBraille&&stored.lastOriginal);instance.input.checked=enabled;instance.article.classList.toggle('is-active',enabled);instance.compact.details.hidden=!enabled;instance.compact.details.setAttribute('aria-hidden',enabled?'false':'true');
    instance.selection.textContent=selection.text||(instance.texts.selection_empty||'');instance.selection.classList.toggle('is-empty',!selection.text);instance.message.textContent=selection.truncated?instance.texts.selection_truncated:'';instance.message.hidden=!selection.truncated;
    instance.empty.hidden=has;instance.result.hidden=!has;instance.original.textContent=stored.lastOriginal||'';cells(instance.resultCells,stored.lastBraille||'');instance.live.textContent=has?stored.lastBraille:'';
    instance.viewerSource=has?stored.lastOriginal:instance.texts.viewer_example;instance.viewerBraille=has?stored.lastBraille:translateBraille(instance.viewerSource,instance.mode);instance.modeText=instance.texts.viewer_mode_value||(instance.mode==='contracted'?instance.texts.mode_contracted:instance.texts.mode_uncontracted);instance.viewerOriginal.textContent=instance.viewerSource;cells(instance.viewerCells,instance.viewerBraille);instance.viewerMode.textContent=instance.modeText;instance.compact.state.textContent=instance.modeText;syncDetached(instance);
  }
  function prune() {
    instances.forEach((set, slug) => {
      set.forEach((item) => {
        if (item.wasConnected && !item.article.isConnected) { closeDetached(item, false); set.delete(item); }
      });
      if (!set.size) instances.delete(slug);
    });
  }
  function sync(){prune();instances.forEach((set)=>set.forEach(syncInstance));}
  function setActive(slug,on){if(on)active.add(slug);else active.delete(slug);if(on)refreshSelection();sync();}

  function createBrailleCard(feature) {
    if(!feature?.slug)return null;const slug=feature.slug,mode=feature.settings?.mode==='contracted'||slug===BRAILLE_SLUGS.contracted?'contracted':'uncontracted',copyText=texts(feature);
    const article=document.createElement('article');article.className='a11y-card a11y-card--braille';article.setAttribute('data-role','feature-card');if(mode==='contracted')article.setAttribute('lang','fr');const header=append(document,article,'div','a11y-braille__header');const meta=append(document,header,'div','meta');meta.setAttribute('data-role','feature-meta');append(document,meta,'span','label',feature.label||'');
    const switchLabel=append(document,header,'label','a11y-switch a11y-braille__switch');switchLabel.setAttribute('data-role','feature-switch');const input=append(document,switchLabel,'input');input.type='checkbox';input.dataset.feature=slug;input.setAttribute('data-role','feature-input');input.setAttribute('aria-label',feature.aria_label||feature.label||'');append(document,switchLabel,'span','track');append(document,switchLabel,'span','thumb');
    const disclosure=compact(document,copyText.compact_label);article.appendChild(disclosure.details);if(copyText.intro)append(document,disclosure.content,'p','a11y-braille__intro',copyText.intro);
    const selectionSection=append(document,disclosure.content,'section','a11y-braille__section a11y-braille__section--selection');append(document,selectionSection,'p','a11y-braille__title',copyText.selection_label);append(document,selectionSection,'p','a11y-braille__hint',copyText.selection_hint);const preview=append(document,selectionSection,'p','a11y-braille__selection');const message=append(document,selectionSection,'p','a11y-braille__message');
    const resultSection=append(document,disclosure.content,'section','a11y-braille__section a11y-braille__section--result');append(document,resultSection,'p','a11y-braille__title',copyText.result_label);const empty=append(document,resultSection,'p','a11y-braille__empty',copyText.result_empty);const result=append(document,resultSection,'div','a11y-braille__result');const original=append(document,result,'p','a11y-braille__original');const resultCells=append(document,result,'div','a11y-braille__cells');const live=append(document,result,'div','a11y-sr-only');live.setAttribute('role','status');live.setAttribute('aria-live','polite');
    const viewerSection=append(document,disclosure.content,'section','a11y-braille__section a11y-braille__section--viewer');append(document,viewerSection,'p','a11y-braille__title',copyText.viewer_title);const viewer=append(document,viewerSection,'div','a11y-braille-viewer');viewer.setAttribute('role','group');viewer.setAttribute('aria-label',copyText.viewer_aria);const bar=append(document,viewer,'div','a11y-braille-viewer__titlebar');append(document,bar,'span','a11y-braille-viewer__title',copyText.viewer_title);const tools=append(document,bar,'span','a11y-braille-viewer__tools');const copyButton=append(document,tools,'button','a11y-braille-viewer__tool',copyText.viewer_copy_text);const largeButton=append(document,tools,'button','a11y-braille-viewer__tool',copyText.viewer_large_text);const detachButton=append(document,tools,'button','a11y-braille-viewer__tool',copyText.viewer_detach_text);copyButton.type=largeButton.type=detachButton.type='button';copyButton.setAttribute('aria-label',copyText.viewer_copy_label);largeButton.setAttribute('aria-label',copyText.viewer_large_label);detachButton.setAttribute('aria-label',copyText.viewer_detach_label);
    const display=append(document,viewer,'div','a11y-braille-viewer__display');const viewerCells=append(document,display,'div','a11y-braille-viewer__cells');const viewerOriginal=append(document,display,'div','a11y-braille-viewer__text');const footer=append(document,viewer,'div','a11y-braille-viewer__footer');const viewerMode=append(document,footer,'p','a11y-braille-viewer__mode');const viewerStatus=append(document,footer,'p','a11y-braille-viewer__status');viewerStatus.setAttribute('role','status');viewerStatus.setAttribute('aria-live','polite');
    const instance={slug,mode,texts:copyText,article,input,compact:disclosure,selection:preview,message,empty,result,original,resultCells,live,viewer,viewerCells,viewerOriginal,viewerMode,viewerStatus,detachButton,detached:null,wasConnected:false};if(!instances.has(slug))instances.set(slug,new Set());instances.get(slug).add(instance);
    listen(input,'change',()=>scope.set?.(slug,input.checked));listen(copyButton,'click',async()=>{const copied=await copy(instance.viewerBraille);if(!cleaned&&instances.get(slug)?.has(instance))viewerStatus.textContent=copied?copyText.viewer_copied_label:'';});listen(largeButton,'click',()=>{const large=largeButton.getAttribute('aria-pressed')!=='true';largeButton.setAttribute('aria-pressed',large?'true':'false');largeButton.textContent=large?copyText.viewer_normal_text:copyText.viewer_large_text;largeButton.setAttribute('aria-label',large?copyText.viewer_normal_label:copyText.viewer_large_label);viewer.classList.toggle('is-large-dots',large);});listen(detachButton,'click',()=>openDetached(instance));schedule(()=>{instance.wasConnected=Boolean(article.isConnected);});syncInstance(instance);return article;
  }

  function reset(options={}) { instances.forEach((set)=>set.forEach((item)=>closeDetached(item,false)));settings=defaults();selection={text:'',truncated:false};if(options.persist===false){try{storage?.removeItem?.(BRAILLE_SETTINGS_KEY);}catch{/* blocked */}}else persist();sync();return settings; }
  const update=()=>refreshSelection();listen(document,'selectionchange',update);['mouseup','keyup','touchend'].forEach((name)=>listen(document,name,()=>schedule(update)));
  scope.registerFeatureFactory(BRAILLE_TEMPLATE_NAME,createBrailleCard);scope.registerFeature(BRAILLE_SLUGS.contracted,(on)=>setActive(BRAILLE_SLUGS.contracted,on));scope.registerFeature(BRAILLE_SLUGS.uncontracted,(on)=>setActive(BRAILLE_SLUGS.uncontracted,on));
  scope.onCleanup(()=>{if(cleaned)return;cleaned=true;instances.forEach((set)=>set.forEach((item)=>closeDetached(item,false)));[...removers].forEach((off)=>off());timers.forEach((id)=>window.clearTimeout?.(id));timers.clear();instances.clear();active.clear();});
  return Object.freeze({translate:translateBraille,reset,getSettings:()=>JSON.parse(JSON.stringify(settings)),refreshSelection,createBrailleCard});
}

export default initialize;
