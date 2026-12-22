const vm=require('vm'),fs=require('fs'),assert=require('assert');
const path=require('path').resolve(__dirname,'..')+'/';
let raf, now=1000, store={};
class Element {constructor(tag){this.tag=tag;this.children=[];this.listeners={};this.style={};this.hidden=tag==='panel';this.classList={add(){},remove(){}};this.value='';this.textContent='';this.isConnected=true;} addEventListener(k,fn){this.listeners[k]=fn} append(...xs){this.children.push(...xs)} replaceChildren(...xs){this.children=xs} setAttribute(k,v){this[k]=v} focus(){} remove(){} setPointerCapture(){} getContext(){return ctx} }
const ctx=new Proxy({createRadialGradient(){return {addColorStop(){}}}}, {get(t,k){return k in t?t[k]:()=>{}}});
const selectors={};for(const id of ['field','panel','panelBody','close','undo','home','reset','indexBtn','plant','hint','toast'])selectors['#'+id]=new Element(id);
const doc={querySelector:s=>selectors[s],createElement:t=>new Element(t),body:new Element('body'),activeElement:new Element('active'),addEventListener(){}};
const C={document:doc,innerWidth:1440,innerHeight:900,devicePixelRatio:1,window:null,structuredClone,Math,Date,Set,Map,URL,crypto:require('crypto').webcrypto,performance:{now:()=>now},localStorage:{getItem:k=>store[k]||null,setItem:(k,v)=>store[k]=v},location:{protocol:'file:'},matchMedia:()=>({matches:false}),addEventListener(){},requestAnimationFrame:f=>(raf=f,1),clearTimeout(){},setTimeout(){return 1},console};C.window=C;
vm.createContext(C);vm.runInContext(fs.readFileSync(path+'history.js','utf8'),C);vm.runInContext(fs.readFileSync(path+'app.js','utf8').replace(/\}\)\(\);\s*$/, 'window.__openNode=openNode;})();'),C);
const frame=(n=1)=>{for(let i=0;i<n;i++){now+=16.67;raf(now)}};const event=(name,x,y)=>selectors['#field'].listeners[name]({clientX:x,clientY:y,pointerType:'mouse',pointerId:1,button:0,preventDefault(){}});const state=()=>JSON.parse(store['jing-history-v2.6']||'{}');
function find(el,fn){if(fn(el))return el;for(const c of el.children){const r=find(c,fn);if(r)return r}};
frame(30);event('pointerdown',989,614);event('pointermove',449,309);frame(5);event('pointerup',449,309);frame(40);assert.equal(state().clusters.length,1);assert.deepEqual(new Set(state().clusters[0].members),new Set(['origin','curiosity']));
// Index and open fusion.
let body=selectors['#panelBody'];C.__openNode(state().clusters[0].id);let title=find(body,e=>e.placeholder==='Name this thought'),note=find(body,e=>e.placeholder==='What could these become together?');assert(title&&note);title.value='learning by making';note.value='Build something to understand it.';find(body,e=>e.tag==='form').listeners.submit({preventDefault(){}});assert.equal(state().clusters[0].title,'learning by making');assert.equal(state().clusters[0].text,'Build something to understand it.');
find(body,e=>e.textContent==='separate again ↗').listeners.click();assert.equal(state().clusters.length,0);selectors['#undo'].onclick();assert.equal(state().clusters.length,1);
C.__openNode('vocabulary');assert.equal(find(body,e=>e.tag==='a'&&e.textContent==='Visit work ↗').href,'https://wanglu-vocabulary.netlify.app/');
// Simulate a fresh startup with the same storage.
vm.runInContext(fs.readFileSync(path+'app.js','utf8').replace(/\}\)\(\);\s*$/, 'window.__openNode=openNode;})();'),C);frame(10);C.__openNode(state().clusters[0].id);assert.equal(find(body,e=>e.placeholder==='What could these become together?').value,'Build something to understand it.');
console.log('PASS: drag proximity + animated merge completion, naming/note, split/undo, work link, reload persistence. Mock canvas/DOM only.');
// Restore known and unknown recipe combinations and inspect the actual rendered panels.
const savedState=state();savedState.clusters=[{id:'fusion-fitness',kind:'fusion',title:'活成这样子',text:'',members:['training','coding'],x:0,y:0}];store['jing-history-v2.6']=JSON.stringify(savedState);vm.runInContext(fs.readFileSync(path+'app.js','utf8').replace(/\}\)\(\);\s*$/, 'window.__openNode=openNode;})();'),C);frame(10);C.__openNode(state().clusters[0].id);assert(find(body,e=>e.textContent==='A real creation'));assert(find(body,e=>e.textContent==='An independent game combining fitness, life and code. Designed, illustrated, developed and launched in 14 days.'));assert(find(body,e=>e.textContent==='Temporarily taken down for review.'));
savedState.clusters=[{id:'fusion-horror',kind:'fusion',title:'末日地铁',text:'',members:['horror','coding'],x:0,y:0}];store['jing-history-v2.6']=JSON.stringify(savedState);vm.runInContext(fs.readFileSync(path+'app.js','utf8').replace(/\}\)\(\);\s*$/, 'window.__openNode=openNode;})();'),C);frame(10);C.__openNode(state().clusters[0].id);assert(find(body,e=>e.textContent==='A game born from horror films and coding.'));assert.equal(find(body,e=>e.tag==='a'&&e.href==='https://www.taptap.cn/app/887892').href,'https://www.taptap.cn/app/887892');C.__openNode('subway-game');assert(find(body,e=>e.tag==='a'&&e.href==='https://www.taptap.cn/app/887892'));console.log('PASS: both known recipes; TapTap link accessible from fusion and artifact.');

selectors['#indexBtn'].onclick();
const all=(e)=>[e,...e.children.flatMap(all)];
const anchors=all(body).filter(e=>e.tag==='a');
const groupedIds=new Set(C.JING_HISTORY.indexGroups.flatMap(g=>g.members.map(m=>m.id)));
const groupParents=new Set(C.JING_HISTORY.indexGroups.map(g=>g.parent).filter(Boolean));
const expected=C.JING_HISTORY.nodes.filter(n=>!groupParents.has(n.id)).flatMap(n=>groupedIds.has(n.id)?[(n.links||[]).find(l=>l.label==='Visit work')||(n.links||[]).find(l=>l.label!=='Source')].filter(Boolean):(n.links||[])).map(l=>new URL(l.url).href);
assert.deepEqual(Array.from(anchors.map(a=>a.href)).sort(),Array.from(expected).sort());
assert(anchors.every(a=>a.target==='_blank'&&a.rel==='noopener noreferrer'));
assert(!all(body).some(e=>e.tag==='input'||e.tag==='button'));
assert(!all(body).some(e=>e.textContent==='curiosity'));
console.log('PASS: works-only index, '+anchors.length+' direct canonical links; no unrelated unlinked or private entries.');
const entryTitles=all(body).filter(e=>(e.className||'').startsWith('workIndexEntry')).map(e=>{const t=find(e,c=>c.className==='workIndexTitle'||c.className==='workIndexMain');return t?all(t).map(c=>c.textContent).join(''):''});
assert(entryTitles[0].includes('Pi')&&entryTitles[1].includes('JSDesign')&&entryTitles[2].includes('Wegic.ai')&&entryTitles[3].includes('Gaoding Design')&&entryTitles[4].includes('Wonders Information'),entryTitles.join('|'));
assert(entryTitles.indexOf(entryTitles.find(t=>t.includes('IELTS Learning')))>entryTitles.indexOf(entryTitles.find(t=>t.includes('AI Fitness'))));
const summaries=all(body).filter(e=>e.className==='workIndexSummary');assert(summaries.length>=8);assert(summaries.some(e=>e.textContent.includes('Tiptap')));assert(summaries.some(e=>e.textContent.includes('47+ prototype widgets')));assert(summaries.some(e=>e.textContent.includes('10,000 players')));
console.log('PASS: professional work leads the index, every entry carries a summary.');

const subtitles=all(body).filter(e=>e.className==='workIndexEmployment');
assert.equal(subtitles.length,5);
assert.equal(subtitles.filter(e=>e.textContent==='Frontend Engineer · May 2021 – Apr 2022').length,1);
assert(subtitles.some(e=>e.textContent==='Frontend Engineer · May 2022 – Aug 2024'));
assert(subtitles.some(e=>e.textContent==='Frontend Engineer · Mar 2024 – Aug 2024'));
assert(subtitles.some(e=>e.textContent==='Frontend Development Engineer · Mar 2025 – Aug 2026'));
assert(subtitles.some(e=>e.textContent==='Frontend Engineer · Jul 2019 – Apr 2021'));
console.log('PASS: five professional index subtitles, correct roles and dates, earliest chapter included.');

const disabled=all(body).find(e=>e.className==='workIndexEntry workIndexUnavailable');
assert(disabled&&find(disabled,e=>e.textContent==='活成这样子'));
assert(find(disabled,e=>e.textContent==='Temporarily taken down for review.'));
assert.deepEqual(all(disabled).filter(e=>e.tag==='a').map(a=>[a.textContent,a.href]),[['GitHub ↗','https://github.com/carzyJane/huocheng-zheyangzi']]);assert(!all(disabled).some(e=>e.tag==='button'));
const indie=all(body).filter(e=>e.className==='workIndexIndependent');assert.equal(indie.length,4);assert(indie.every(e=>e.textContent==='Independently developed'));
console.log('PASS: unavailable indie game keeps review note with GitHub source link; four independent-work subtitles.');

const gdGroup=all(body).find(e=>e.className==='workIndexEntry'&&find(e,c=>c.textContent==='Gaoding Design'));assert(gdGroup);assert.deepEqual(all(gdGroup).filter(e=>e.tag==='a').map(a=>a.textContent),['Image Editor ↗','Video Editor ↗']);assert(find(gdGroup,e=>e.className==='workIndexEmployment'&&e.textContent==='Frontend Engineer · May 2021 – Apr 2022'));assert(!find(gdGroup,e=>e.className==='workIndexIndependent'));
const groupEntry=all(body).find(e=>e.className==='workIndexEntry'&&find(e,c=>c.textContent==='IELTS Learning'));
assert(groupEntry);const groupLinks=all(groupEntry).filter(e=>e.tag==='a');
assert.deepEqual(groupLinks.map(a=>a.textContent),['i should be studying. ↗','WordTrail ↗','Writing Slowly ↗','paraphrase radar ↗']);
assert.equal(all(body).filter(e=>e.className==='workIndexEntry'&&find(e,c=>c.textContent==='IELTS Learning')).length,1);
for(const id of groupedIds)assert(!all(body).some(e=>e.className==='workIndexTitle'&&e.textContent===C.JING_HISTORY.nodes.find(n=>n.id===id).title));
for(const [id,url] of Object.entries({vocabulary:"https://wanglu-vocabulary.netlify.app/",radar:"https://carzyjane.github.io/paraphrase-radar/",wordtrail:"https://wordtrail-ielts.netlify.app/","writing-slowly":"https://writingslowly-ielts.netlify.app/"})){assert(anchors.some(a=>a.href===url));C.__openNode(id);assert(find(body,e=>e.tag==="a"&&e.href===url));}console.log("PASS: all four learning websites in index and node details.");

store['jing-history-language-v1']='zh';vm.runInContext(fs.readFileSync(path+'app.js','utf8').replace(/\}\)\(\);\s*$/, 'window.__openNode=openNode;})();'),C);selectors['#indexBtn'].onclick();const zhGroup=all(body).find(e=>e.className==='workIndexEntry'&&find(e,c=>c.textContent==='雅思学习'));assert(zhGroup);assert.deepEqual(all(zhGroup).filter(e=>e.tag==='a').map(a=>a.textContent),['王陆词汇训练室 ↗','词间奇遇 ↗','词伙慢慢来 ↗','换词雷达 ↗']);assert(find(zhGroup,e=>e.textContent==='独立开发'));console.log('PASS: one bilingual IELTS group, four named live links; individual canvas entries retained.');

const zhGaoding=all(body).find(e=>e.className==='workIndexEntry'&&find(e,c=>c.textContent==='稿定设计'));assert(zhGaoding);assert.deepEqual(all(zhGaoding).filter(e=>e.tag==='a').map(a=>a.textContent),['图片编辑器 ↗','视频编辑器 ↗']);assert(find(zhGaoding,e=>e.className==='workIndexEmployment'&&e.textContent.includes('2021年5月 至 2022年4月')));console.log('PASS: one Gaoding group, bilingual editor links, one employment subtitle.');


// Thought stars are bilingual catalog nodes; identity is restricted to relevant work.
const thoughtStars=C.JING_HISTORY.nodes.filter(n=>n.kind==='thought');
assert.equal(thoughtStars.length,23);
assert(thoughtStars.every(n=>n.i18n.zh.title&&!n.links&&!n.identity));
for(const id of ['work','visual-editors','motion','whiteboard','prototypes','pi-company','ai-web','ai-slides','wonders','gaoding','gaoding-image','gaoding-video','jsdesign']){
  C.__openNode(id);
  assert(find(body,e=>e.textContent==='身份 · 耗材'),id);
  assert(find(body,e=>e.textContent==='曾作为一次性消耗材料被使用。'),id);
}
C.__openNode('vocabulary');assert(find(body,e=>e.textContent==='身份 · 独立创作者'));assert(!find(body,e=>e.textContent==='身份 · 耗材'));
C.__openNode('meritocracy');assert(find(body,e=>e.textContent==='优绩主义见鬼去吧。'));assert(!find(body,e=>e.textContent==='身份 · 耗材'));
frame(2); // Mock canvas executes the thought-star rendering path.
store['jing-history-language-v1']='en';vm.runInContext(fs.readFileSync(path+'app.js','utf8').replace(/\}\)\(\);\s*$/, 'window.__openNode=openNode;})();'),C);
C.__openNode('ai-web');assert(find(body,e=>e.textContent==='Identity · Disposable labour'));assert(find(body,e=>e.textContent==='Once used as a single-use consumable.'));
C.__openNode('ai-imagination');assert(find(body,e=>e.textContent==='AI gives idiots the power to execute, not the imagination to create.'));
console.log('PASS: 13 bilingual thought stars, professional and independent identities, unaffected work index.');
