(()=>{'use strict';
const $=s=>document.querySelector(s),canvas=$('#field'),ctx=canvas.getContext('2d',{alpha:false}),data=window.JING_HISTORY,base=structuredClone(data.nodes),edges=structuredClone(data.edges),key='jing-history-v2.6',reduced=matchMedia('(prefers-reduced-motion: reduce)');
// All author-provided content and UI use a single locale. Visitor-authored text stays verbatim.
const ZH_UI = {
  "Browser storage is unavailable.": "浏览器存储不可用。",
  "Undone": "已撤销",
  "a new thought.": "一个新念头。",
  "Link to be added.": "链接待补充。",
  "back to fusion ↗": "返回融合 ↗",
  "fork this thought +": "延伸这个念头 +",
  "submit for review ↗": "提交审核 ↗",
  "remove my fragment": "删除我的碎片",
  "Separate the fusion first.": "请先分离融合节点。",
  "Visit": "访问",
  "Visit work": "访问作品",
  "Source": "源码",
  "Visit product": "访问产品",
  "Earlier product entry": "早期产品入口",
  "Templates / Gaoding": "模板 / 稿定",
  "Editor (historical link)": "编辑器（历史链接）",
  "TapTap": "TapTap",
  "Play on itch.io": "在 itch.io 游玩",
  "A real creation": "真实的创作",
  "Name this thought": "为这个念头命名",
  "What could these become together?": "它们结合在一起，会变成什么？",
  "Your idea": "你的想法",
  "keep this thought +": "保留这个念头 +",
  "Kept in your space.": "已保存在你的空间。",
  "separate again ↗": "重新分离 ↗",
  "works.": "作品。",
  "Independently developed": "独立开发",
  "Temporarily taken down for review.": "因审核暂时下架。",
  "Frontend Engineer": "前端工程师",
  "Frontend Development Engineer": "前端开发工程师",
  "A NEW BRANCH": "新的分支",
  "what if?": "如果……？",
  "Your thought": "你的念头",
  "A little more (optional)": "再写一点（选填）",
  "Name (optional)": "名字（选填）",
  "Link (optional)": "链接（选填）",
  "plant a fragment +": "种下一颗碎片 +",
  "Use an http or https link.": "请输入 http 或 https 链接。",
  "A fragment of your own.": "一颗属于你的碎片。",
  "Private until you choose to share.": "在你选择分享之前，仅自己可见。",
  "Submitted for review.": "已提交审核。",
  "Could not submit. Your local fragment is safe.": "提交失败，你的本地碎片已保留。",
  "Identity": "身份",
  "Disposable labour": "耗材",
  "Once used as a single-use consumable.": "曾作为一次性消耗材料被使用。",
  "Independent Creator": "独立创作者",
  "thought": "思想碎片",
  "origin": "起点",
  "intention": "动机",
  "artifact": "作品",
  "question": "疑问",
  "experience": "经历",
  "interest": "兴趣",
  "medium": "媒介",
  "fusion": "融合",
  "fragment": "碎片",
  "draft": "草稿",
  "A living field of light. Open the index for direct work links.": "一片会呼吸的光。打开索引可直接访问作品。",
  "Return to origin": "返回起点",
  "Talk to Ditan": "与 Ditan 对话",
  "Open works index": "打开作品索引",
  "Email Jing": "联系 Jing",
  "Undo": "撤销",
  "Reset view": "重置视角",
  "Leave a fragment": "留下碎片",
  "Fragment details": "碎片详情",
  "Close details": "关闭详情",
  "Change dialogue language": "切换网站语言",
  "Dialogue choices": "对话选项",
  "index ↗": "索引 ↗",
  "works ↗": "作品 ↗",
  "email ↗": "邮箱 ↗",
  "Senior Frontend Engineer": "高级前端工程师",
  "Block Editors, Canvas & Collaborative Tools · AI Design Products": "块编辑器、Canvas 与协同工具 · AI 设计产品",
  "Based in Asia · open to remote roles": "base 在亚洲 · 开放远程岗位",
  "Professional editor work first, then independent creations.": "先是职业编辑器作品，然后是独立创作。",
  "About Jing Luo": "关于 Jing Luo",
  "+ fragment": "+ 碎片",
  "Skip ↗": "跳过 ↗",
  "Website language": "网站语言",
  "Auto": "自动"
};
const languageKey='jing-history-language-v1';
function browserLanguage(){const prefs=typeof navigator==='undefined'?['en']:(navigator.languages?.length?navigator.languages:[navigator.language||'en']);for(const value of prefs){const root=String(value).toLowerCase().split('-')[0];if(root==='zh'||root==='en')return root}return 'en'}
let languageMode='auto';try{const mode=localStorage.getItem(languageKey);if(['en','zh','auto'].includes(mode))languageMode=mode}catch{}
let lang=languageMode==='auto'?browserLanguage():languageMode;
const tr=s=>lang==='zh'?(ZH_UI[s]??s):s;
function nodeTitle(n){if(n.kind==='fusion'&&n.title==='a new thought.')return tr(n.title);return n.i18n?.[lang]?.title??n.title}
function nodeText(n){return n.i18n?.[lang]?.text??n.text}
function nodeSummary(n){return n.i18n?.[lang]?.summary??n.summary??nodeText(n)}
function localPeriod(s){if(lang!=='zh')return s;const months=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];return s.replace(/(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) (\d{4})/g,(_,m,y)=>`${y}年${months.indexOf(m)+1}月`).replace(' – ',' 至 ')}
let panelView=null, refreshDitan=null;
function syncLanguageUI(){
  if(document.documentElement)document.documentElement.lang=lang==='zh'?'zh-CN':'en';
  for(const [id,txt] of [['#field','A living field of light. Open the index for direct work links.'],['#home','Return to origin'],['#ditanReplay','Talk to Ditan'],['#indexBtn','Open works index'],['.contactEmail','Email Jing'],['#undo','Undo'],['#reset','Reset view'],['#plant','Leave a fragment'],['#panel','Fragment details'],['#close','Close details'],['#ditanLang','Change dialogue language'],['#ditanChoices','Dialogue choices'],['#siteLanguage','Website language']])$(id)?.setAttribute('aria-label',tr(txt));
  if($('#indexBtn'))$('#indexBtn').textContent=tr('works ↗');if($('#plant'))$('#plant').textContent=tr('+ fragment');
  for(const [id,txt] of [['#heroRole','Senior Frontend Engineer'],['#heroFocus','Block Editors, Canvas & Collaborative Tools · AI Design Products'],['#heroRemote','Based in Asia · open to remote roles'],['#heroWorks','works ↗'],['#heroEmail','email ↗']]){const e=$(id);if(e)e.textContent=tr(txt)}
  const hero=$('#hero');if(hero)hero.setAttribute('aria-label',tr('About Jing Luo'));
  const select=$('#siteLanguage');if(select){select.value=languageMode;const auto=$('#langAuto');if(auto)auto.textContent=`${tr('Auto')} · ${lang==='zh'?'中文':'EN'}`}
}
function setLanguage(mode){if(!['auto','zh','en'].includes(mode))return;languageMode=mode;try{localStorage.setItem(languageKey,mode)}catch{};const next=mode==='auto'?browserLanguage():mode;const changed=lang!==next;lang=next;syncLanguageUI();if(!changed)return;
  if(labelNode)label.textContent=nodeTitle(labelNode);
  if(panelView&&!panel.hidden){const fields=Array.from(body.querySelectorAll?.('input, textarea')||[]).map(e=>e.value);const view=panelView;const scroll=panel.scrollTop;view();Array.from(body.querySelectorAll?.('input, textarea')||[]).forEach((e,i)=>{if(i<fields.length)e.value=fields[i]});panel.scrollTop=scroll}
  refreshDitan?.();
}
let saved={};try{saved=JSON.parse(localStorage.getItem(key)||'{}')||{}}catch{};
const privateNodes=Array.isArray(saved.fragments)?saved.fragments.filter(n=>n&&typeof n.id==='string'&&typeof n.title==='string'&&Number.isFinite(n.x)&&Number.isFinite(n.y)):[];
const savedClusters=Array.isArray(saved.clusters)?saved.clusters.filter(n=>n&&n.kind==='fusion'&&typeof n.id==='string'&&Array.isArray(n.members)&&n.members.length===2&&Number.isFinite(n.x)&&Number.isFinite(n.y)):[];
let nodes=[...structuredClone(base),...privateNodes,...savedClusters],privateEdges=Array.isArray(saved.edges)?saved.edges:[],positions=saved.positions||{},undoStack=[],selected=null,hover=null,focus=null,api=false;
for(const n of nodes){const p=positions[n.id];if(p&&Number.isFinite(p.x)&&Number.isFinite(p.y)){n.x=p.x;n.y=p.y}}
let W=0,H=0,D=1,cam={x:0,y:0,z:1},target=null,velocity={x:0,y:0},pointer={x:-9999,y:-9999,inside:false},pointers=new Map(),gesture=null,frame=0,last=0,toastTimer=0;
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),mix=(a,b,t)=>a+(b-a)*t,dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),lookup=id=>nodes.find(n=>n.id===id),allEdges=()=>[...edges,...privateEdges,...nodes.filter(n=>n.parent).map(n=>({from:n.parent,to:n.id}))];
function hash(s){let h=2166136261;for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619);return (h>>>0)/4294967296}
let merging=null;
const hiddenIds=()=>new Set(nodes.filter(n=>n.kind==='fusion').flatMap(n=>n.members));
const visibleNodes=()=>{const hidden=hiddenIds();return nodes.filter(n=>!hidden.has(n.id))};
function leaves(n,seen=new Set()){if(!n||seen.has(n.id))return [];seen.add(n.id);return n.kind==='fusion'?n.members.flatMap(id=>leaves(lookup(id),seen)):[n]}
function matchedRecipes(n){const ids=new Set(leaves(n).map(q=>q.id));return (data.recipes||[]).filter(r=>r.ingredients.every(id=>ids.has(id))).map(r=>lookup(r.result)).filter(q=>q&&!ids.has(q.id))}
function owner(id){let next=id;const seen=new Set();while(!seen.has(next)){seen.add(next);const parent=nodes.find(n=>n.kind==='fusion'&&n.members.includes(next));if(!parent)return next;next=parent.id}return id}
function candidate(n){if(!n||n.shared)return null;return visibleNodes().filter(q=>q.id!==n.id&&!q.shared).map(q=>({q,d:dist(screen(n.x,n.y),{x:q.sx,y:q.sy})})).filter(v=>v.d<=72).sort((a,b)=>a.d-b.d)[0]?.q||null}
function init(n){
  n.phase=hash(n.id)*Math.PI*2;
  n.seed=hash(n.id+'speed');
  const rawSize=.82+hash(n.id+'size')*.42;
  const kindBias=n.kind==='origin'?1.16:n.kind==='fusion'?1.10:n.kind==='artifact'?1.02:n.kind==='intention'?1.00:n.kind==='question'?.94:.98;
  n.sizeFactor=clamp(rawSize*kindBias,.86,1.34);
  const isThought=n.kind==='thought';
  n.pulseSpeed=2*Math.PI/((isThought?3:4)+3*hash(n.id+'tempo'));
  n.pulseDepth=(isThought ? .20 : .15)+.05*hash(n.id+'depth');
  n.energy=0;n.px=n.x;n.py=n.y;n.sx=0;n.sy=0
}nodes.forEach(init);
function save(){try{localStorage.setItem(key,JSON.stringify({positions:Object.fromEntries(nodes.filter(n=>!n.shared).map(n=>[n.id,{x:n.x,y:n.y}])),fragments:nodes.filter(n=>n.kind==='fragment'&&!n.shared).map(({id,kind,title,text,author,parent,x,y,links,submitted})=>({id,kind,title,text,author,parent,x,y,links,submitted})),clusters:nodes.filter(n=>n.kind==='fusion').map(({id,kind,title,text,members,x,y})=>({id,kind,title,text,members,x,y})),edges:privateEdges}))}catch{notify('Browser storage is unavailable.')}}
function snapshot(){undoStack.push({nodes:structuredClone(nodes),edges:structuredClone(privateEdges)});if(undoStack.length>30)undoStack.shift();$('#undo').disabled=false}
function undo(){if(merging)merging=null;const s=undoStack.pop();if(!s)return;nodes=s.nodes;privateEdges=s.edges;selected=null;hover=null;labelNode=null;label.style.opacity='0';closePanel();save();$('#undo').disabled=!undoStack.length;notify('Undone')}
function fit(){const mobile=W<=700;return {x:-172,y:-105,z:mobile?Math.max(W/535,H/1130):Math.max(W/920,H/575)}}
function resize(){W=innerWidth;H=innerHeight;D=Math.min(devicePixelRatio||1,1.5,Math.sqrt(2600000/(W*H)));canvas.width=Math.round(W*D);canvas.height=Math.round(H*D);if(!frame)cam=fit()}
addEventListener('resize',resize);resize();
const screen=(x,y)=>({x:(x-cam.x)*cam.z+W/2,y:(y-cam.y)*cam.z+H/2});const world=(x,y)=>({x:(x-W/2)/cam.z+cam.x,y:(y-H/2)/cam.z+cam.y});
function hit(x,y,r=60){let best=null,d=r;for(const n of visibleNodes()){const nd=Math.hypot(x-n.sx,y-n.sy);if(nd<d){best=n;d=nd}}return best}
// Cached, circular stellar light: a compact luminous core with a soft, faint halo.
// No solid disc, diffraction rays, or angular components.
const glow=document.createElement('canvas');glow.width=glow.height=384;
const gc=glow.getContext('2d'),gradient=gc.createRadialGradient(192,192,0,192,192,192);
for(let i=0;i<=96;i++){
  const u=i/96,q=u*u;
  const alpha=(.88*Math.exp(-q/(2*.105*.105))+.12*Math.exp(-q/(2*.24*.24)))*Math.pow(1-q,2);
  gradient.addColorStop(u,`rgba(255,255,255,${alpha})`);
}
gc.fillStyle=gradient;gc.fillRect(0,0,384,384);
// Cache a softly diffused four-point star without a hard outline.
const thoughtGlow=document.createElement('canvas');thoughtGlow.width=thoughtGlow.height=128;
const tc=thoughtGlow.getContext('2d');
const sx=64,sy=64,sa=40,sb=sa*.23;
function paintThoughtStar(){
  tc.beginPath();tc.moveTo(sx,sy-sa);
  tc.quadraticCurveTo(sx+sb,sy-sb,sx+sa,sy);
  tc.quadraticCurveTo(sx+sb,sy+sb,sx,sy+sa);
  tc.quadraticCurveTo(sx-sb,sy+sb,sx-sa,sy);
  tc.quadraticCurveTo(sx-sb,sy-sb,sx,sy-sa);
  tc.closePath();tc.fill();
}
tc.fillStyle='#fff';
// Shadow-only layers also work in browsers without CanvasRenderingContext2D.filter.
tc.save();tc.translate(-256,0);tc.shadowOffsetX=256;tc.shadowColor='rgba(255,255,255,.48)';tc.shadowBlur=24;paintThoughtStar();
tc.shadowColor='rgba(255,255,255,.95)';tc.shadowBlur=10;paintThoughtStar();tc.restore();
// A single composited label, rather than rasterizing type every animation frame.
const label=document.createElement('div');label.className='light-label';label.setAttribute('aria-hidden','true');document.body.append(label);
let labelNode=null,labelOpacity=0;
// Ghost hero: rests submerged (opacity .08, blurred), surfaces with a water
// ripple while hovered, focused, or the canvas is being dragged; sinks the
// moment the pointer leaves. Driven from the existing draw loop, and idle
// frames write nothing once settled.
const heroEl=$('#hero'),heroNoise=$('#heroNoise'),heroDisp=$('#heroDisp');
let heroReveal=0,heroHover=false,heroFocus=false,heroApplied=-1;
function heroTarget(){return !heroEl.inert&&(heroHover||heroFocus||(gesture&&gesture.moved))?1:0}
function updateHero(now){
  if(!heroEl)return;
  if(reduced.matches){if(heroApplied!==2){heroApplied=2;heroEl.style.opacity='1';heroEl.style.filter='none'}return}
  const target=heroTarget();
  const vel=clamp(Math.hypot(velocity.x,velocity.y)*cam.z/24,0,1);
  if(Math.abs(target-heroReveal)<.001&&vel<.01){
    if(heroApplied!==target){heroReveal=target;heroApplied=target;const e=target;heroEl.style.opacity=(.08+.92*e).toFixed(3);heroEl.style.filter=`url(#heroWater) blur(${((1-e)*3.4).toFixed(2)}px)`;heroDisp?.setAttribute('scale','0')}
    return;
  }
  heroApplied=-1;
  heroReveal+=(target-heroReveal)*(target>heroReveal?.05:.03);
  if(Math.abs(target-heroReveal)<.001)heroReveal=target;
  const ease=heroReveal*heroReveal*(3-2*heroReveal),t=now/1000;
  heroEl.style.opacity=(.08+.92*ease).toFixed(3);
  heroEl.style.filter=`url(#heroWater) blur(${((1-ease)*3.4).toFixed(2)}px)`;
  heroDisp?.setAttribute('scale',(Math.sin(clamp(heroReveal,0,1)*Math.PI)*10+vel*7*(1-ease*.5)).toFixed(2));
  heroNoise?.setAttribute('baseFrequency',`${(0.004+0.002*Math.sin(t*.5)).toFixed(5)} ${(0.009+0.003*Math.cos(t*.4)).toFixed(5)}`);
}
if(heroEl){
  document.addEventListener('pointermove',e=>{
    if(e.pointerType==='touch'&&!gesture){heroHover=false;return}
    const r=heroEl.getBoundingClientRect();
    heroHover=e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom;
  },{passive:true});
  document.addEventListener('pointerup',e=>{if(e.pointerType==='touch')heroHover=false},{passive:true});
  document.addEventListener('pointercancel',()=>{heroHover=false},{passive:true});
  document.documentElement.addEventListener('pointerleave',()=>{heroHover=false});
  heroEl.addEventListener('focusin',()=>{heroFocus=true});
  heroEl.addEventListener('focusout',e=>{if(!heroEl.contains(e.relatedTarget))heroFocus=false});
  reduced.addEventListener?.('change',()=>{heroApplied=-1});
}
function draw(now){
  frame=requestAnimationFrame(draw);const dt=Math.min((now-last||16.67)/16.67,3);last=now;
  const quiet=reduced.matches,t=quiet?0:now/1000;
  if(target){const a=quiet?1:1-Math.pow(.92,dt);cam.x=mix(cam.x,target.x,a);cam.y=mix(cam.y,target.y,a);cam.z=mix(cam.z,target.z,a);if(Math.abs(cam.x-target.x)+Math.abs(cam.y-target.y)+Math.abs(cam.z-target.z)<.02){cam={...target};target=null}}
  else if(!gesture&&!quiet){cam.x+=velocity.x*dt;cam.y+=velocity.y*dt;velocity.x*=Math.pow(.86,dt);velocity.y*=Math.pow(.86,dt)}
  updateHero(now);
  ctx.setTransform(D,0,0,D,0,0);ctx.globalAlpha=1;ctx.fillStyle='#000';ctx.fillRect(0,0,W,H);
  for(const n of nodes){const a=quiet||gesture?.id===n.id?0:5+n.seed*9;const ox=Math.sin(t*(.10+n.seed*.06)+n.phase)*a,oy=Math.cos(t*(.08+n.seed*.07)+n.phase*1.7)*a*.8;n.px=n.x+ox;n.py=n.y+oy;n.sx=(n.px-cam.x)*cam.z+W/2;n.sy=(n.py-cam.y)*cam.z+H/2}
  const visible=visibleNodes();let completedMerge=null;
  if(merging){const m=merging;const u=quiet?1:clamp((now-m.start)/480,0,1);const v=u*u*(3-2*u);for(const [n,from] of [[m.a,m.fromA],[m.b,m.fromB]]){const pt=screen(mix(from.x,m.x,v),mix(from.y,m.y,v));n.sx=pt.x;n.sy=pt.y}if(u>=1)completedMerge=m}
  const nearMerge=gesture?.type==='node'&&gesture.moved?candidate(lookup(gesture.id)):null;
  // A stable hover target prevents flicker as a drifting point moves under a stationary cursor.
  const previous=hover&&nodes.includes(hover)?hover:null;
  hover=pointer.inside&&!gesture&&!merging?(previous&&visible.includes(previous)&&Math.hypot(pointer.x-previous.sx,pointer.y-previous.sy)<72?previous:hit(pointer.x,pointer.y,60)):null;
  const active=hover||lookup(selected);
  // Real relations are visible even at rest; hover brings only nearby relations forward.
  ctx.lineWidth=.8;
  const drawnEdges=new Set();
  for(const e of allEdges()){
    const a=owner(e.from),b=owner(e.to);if(a===b)continue;const edgeKey=[a,b].sort().join('\0');if(drawnEdges.has(edgeKey))continue;drawnEdges.add(edgeKey);
    const n=lookup(a),q=lookup(b);if(!n||!q)continue;
    if(Math.max(n.sx,q.sx)<0||Math.min(n.sx,q.sx)>W||Math.max(n.sy,q.sy)<0||Math.min(n.sy,q.sy)>H)continue;
    const strength=Math.max(n.energy,q.energy);
    ctx.strokeStyle=`rgba(255,255,255,${.12+.15*strength})`;
    ctx.beginPath();ctx.moveTo(n.sx,n.sy);ctx.lineTo(q.sx,q.sy);ctx.stroke();
  }
  for(const n of visible){
    const focused=active?.id===n.id||nearMerge?.id===n.id||(nearMerge&&gesture?.id===n.id);
    n.energy=mix(n.energy,focused?1:0,quiet?1:1-Math.pow(.91,dt));
    const isThought=n.kind==='thought';
    const wave=t*n.pulseSpeed+n.phase;
    const pulse=quiet ? .5 : clamp(.5+.5*Math.sin(wave+(isThought ? .65*Math.sin(wave*.37+n.seed*6.28) : 0)),0,1);
    const scale=clamp(Math.sqrt(cam.z/fitZoom),.52,1.42);
    const clusterScale=n.kind==='fusion'?Math.min(2.15,Math.sqrt(leaves(n).length)):1;
    const birth=n.born?clamp((now-n.born)/420,0,1):1;
    const baseRadius=(n.kind==='origin'?176:163)*n.sizeFactor;
    const radius=baseRadius*(1+n.pulseDepth*pulse+.43*n.energy)*scale*(W<=700?.82:1)*clusterScale*(.83+.17*birth);
    if(n.sx+radius<0||n.sx-radius>W||n.sy+radius<0||n.sy-radius>H)continue;
    const fusing=merging&&(n===merging.a||n===merging.b);
    ctx.globalAlpha=clamp((isThought ? .25 : .40)+(isThought ? .75 : .55)*pulse+.05*n.energy,0,1)*(fusing?1-.40*clamp((now-merging.start)/480,0,1):1);
    if(n.kind==='thought'){
      // The thought is a four-point star, not a professional/creative work circle.
      const r=radius*.64;
      ctx.drawImage(glow,n.sx-r,n.sy-r,r*2,r*2);
      const a=(9+3*pulse+4*n.energy)*scale*n.sizeFactor;
      const extent=a*64/40;
      ctx.drawImage(thoughtGlow,n.sx-extent,n.sy-extent,extent*2,extent*2);
    }else ctx.drawImage(glow,n.sx-radius,n.sy-radius,radius*2,radius*2);
  }
  if(nearMerge){const n=lookup(gesture.id);ctx.globalAlpha=.20;ctx.lineWidth=1;ctx.strokeStyle='#fff';ctx.beginPath();ctx.moveTo(n.sx,n.sy);ctx.lineTo(nearMerge.sx,nearMerge.sy);ctx.stroke()}
  ctx.globalAlpha=1;
  if(active&&labelNode!==active){labelNode=active;label.textContent=nodeTitle(active);labelOpacity=0}
  if(labelNode){const r=clamp(Math.sqrt(cam.z/fitZoom),.52,1.42);const desired=active===labelNode?1:0;labelOpacity=mix(labelOpacity,desired,quiet?1:1-Math.pow(.90,dt));label.style.opacity=labelOpacity.toFixed(3);const x=clamp(labelNode.sx,Math.min(125,W/2),Math.max(W-125,W/2));const y=clamp(labelNode.sy+78*r,44,H-42);label.style.transform=`translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) translate(-50%,-50%)`;if(labelOpacity<.008&&!active){labelNode=null;label.textContent=''}}
  if(completedMerge)finishFusion(completedMerge,now);
}
let fitZoom=fit().z;
addEventListener('resize',()=>{fitZoom=fit().z});
frame=requestAnimationFrame(draw);
function cancelMotion(){target=null;velocity={x:0,y:0}}
function zoomAt(x,y,z){const p=world(x,y);cam.z=clamp(z,.10,3.8);cam.x=p.x-(x-W/2)/cam.z;cam.y=p.y-(y-H/2)/cam.z}
canvas.addEventListener('wheel',e=>{e.preventDefault();cancelMotion();zoomAt(e.clientX,e.clientY,cam.z*Math.exp(-e.deltaY*(e.deltaMode===1?.035:.0014)))},{passive:false});
function pair(){const [a,b]=[...pointers.values()];return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.max(1,dist(a,b))}}
canvas.addEventListener('pointerdown',e=>{if(merging||(e.button!==0&&e.pointerType==='mouse'))return;cancelMotion();canvas.setPointerCapture(e.pointerId);let p={x:e.clientX,y:e.clientY};pointers.set(e.pointerId,p);pointer={...p,inside:e.pointerType==='mouse'};if(pointers.size===2){if(gesture?.id&&gesture.moved)save();const q=pair();gesture={type:'pinch',...q,z:cam.z,anchor:world(q.x,q.y),moved:true};return}if(pointers.size>2)return;const n=hit(p.x,p.y,e.pointerType==='mouse'?60:67);gesture={type:n?'node':'pan',id:n?.id,start:p,last:p,moved:false,offset:n?{x:n.px-world(p.x,p.y).x,y:n.py-world(p.x,p.y).y}:null}});
canvas.addEventListener('pointermove',e=>{const p={x:e.clientX,y:e.clientY};pointer={...p,inside:e.pointerType==='mouse'};if(!pointers.has(e.pointerId)||!gesture)return;pointers.set(e.pointerId,p);if(gesture.type==='pinch'){if(pointers.size<2)return;const q=pair();cam.z=clamp(gesture.z*q.d/gesture.d,.10,3.8);cam.x=gesture.anchor.x-(q.x-W/2)/cam.z;cam.y=gesture.anchor.y-(q.y-H/2)/cam.z;return}let g=gesture;if(!g.moved&&dist(p,g.start)>5){g.moved=true;if(g.type==='node')snapshot();closePanel()}if(g.moved){if(g.type==='pan'){let dx=-(p.x-g.last.x)/cam.z,dy=-(p.y-g.last.y)/cam.z;cam.x+=dx;cam.y+=dy;velocity={x:clamp(dx,-24/cam.z,24/cam.z),y:clamp(dy,-24/cam.z,24/cam.z)}}else{let n=lookup(g.id),w=world(p.x,p.y);if(n){n.x=w.x+g.offset.x;n.y=w.y+g.offset.y}}}g.last=p});
function beginFusion(a,b){
  if(!a||!b||a.shared||b.shared||a.id===b.id)return false;
  hover=null;labelNode=null;label.style.opacity='0';labelOpacity=0;
  merging={a,b,x:(a.x+b.px)/2,y:(a.y+b.py)/2,fromA:{x:a.x,y:a.y},fromB:{x:b.px,y:b.py},start:performance.now()};
  cancelMotion();if(reduced.matches)finishFusion(merging,performance.now());return true;
}
function finishFusion(m,now){
  if(merging!==m)return;
  const id='fusion-'+(crypto.randomUUID?.()||Date.now().toString(36)+Math.random().toString(36).slice(2));
  const n={id,kind:'fusion',title:'a new thought.',text:'',members:[m.a.id,m.b.id],x:m.x,y:m.y};init(n);const discoveries=matchedRecipes(n);if(discoveries.length===1&&leaves(n).length===2)n.title=discoveries[0].title;n.born=now;nodes.push(n);merging=null;save();
}
function splitFusion(n){
  snapshot();const members=n.members.map(lookup).filter(Boolean);const gap=125/Math.max(.2,cam.z);
  members.forEach((m,i)=>{m.x=n.x+(i===0?-gap:gap);m.y=n.y+(i===0?-gap*.25:gap*.25)});
  for(const child of nodes.filter(q=>q.parent===n.id))child.parent=members[0]?.id||'origin';
  nodes=nodes.filter(q=>q.id!==n.id);privateEdges=privateEdges.filter(e=>e.from!==n.id&&e.to!==n.id);hover=null;labelNode=null;label.style.opacity='0';closePanel();save();
}
function end(e,cancel=false){if(!pointers.has(e.pointerId))return;pointers.delete(e.pointerId);if(!gesture)return;let g=gesture;if(g.type==='pinch'){if(pointers.size===0)gesture=null;return}gesture=null;if(g.moved){if(g.type==='node'){const n=lookup(g.id),q=!cancel&&n&&!n.shared?candidate(n):null;if(q&&beginFusion(n,q))return;save()}return}if(cancel)return;if(g.id)openNode(g.id,true);else closePanel()}
canvas.addEventListener('pointerup',e=>end(e));canvas.addEventListener('pointercancel',e=>end(e,true));canvas.addEventListener('pointerleave',()=>{pointer.inside=false;hover=null});
function notify(text){clearTimeout(toastTimer);$('#toast').textContent=tr(text);$('#toast').classList.add('show');toastTimer=setTimeout(()=>$('#toast').classList.remove('show'),2300)}
function el(tag,text,cls){const x=document.createElement(tag);if(text!==undefined)x.textContent=text;if(cls)x.className=cls;return x}
function button(text,fn,cls='panelAction'){let b=el('button',text,cls);b.addEventListener('click',fn);return b}
function safeURL(s){try{let u=new URL(s);return ['https:','http:'].includes(u.protocol)?u.href:null}catch{return null}}
const panel=$('#panel'),body=$('#panelBody');function show(){if(panel.hidden)focus=document.activeElement;pointer.inside=false;hover=null;panel.hidden=false;body.replaceChildren();$('#close').focus({preventScroll:true})}function closePanel(){selected=null;panelView=null;if(!panel.hidden){panel.hidden=true;if(focus&&focus.isConnected)focus.focus({preventScroll:true})}}
function openNode(id,move=false){let n=lookup(id);if(!n)return;selected=owner(id);show();panelView=()=>openNode(id,false);const anchor=lookup(selected)||n;if(move){velocity={x:0,y:0};let z=clamp(cam.z,fitZoom*.8,fitZoom*1.12);target={x:anchor.x+(W>600?Math.min(400,W)*.24/z:0),y:anchor.y+(W<=600?H*.28/z:0),z}}body.append(el('div',[n.date,tr(n.kind),n.draft?tr('draft'):null].filter(Boolean).join(' / '),'meta'),el('h1',nodeTitle(n)));if(n.kind==='fusion'){renderFusion(n);return}appendIdentity(body,n);if(nodeText(n))body.append(el('p',nodeText(n)));if(n.image&&(!n.shared&&n.kind!=='fragment')){const img=el('img');img.className='art';img.src=n.image;img.alt=n.imageAlt||nodeTitle(n);body.append(img)}if(n.author)body.append(el('p',`— ${n.author}`));appendLinks(body,n);appendAvailability(body,n);body.append(el('div',undefined,'sep'));if(owner(id)!==id)body.append(button(tr('back to fusion ↗'),()=>openNode(owner(id))));body.append(button(tr('fork this thought +'),()=>form(id)));if(n.kind==='fragment'&&!n.shared){if(api&&!n.submitted&&base.some(b=>b.id===n.parent))body.append(button(tr('submit for review ↗'),()=>submit(n)));body.append(button(tr('remove my fragment'),()=>{snapshot();if(owner(id)!==id){notify('Separate the fusion first.');return}nodes=nodes.filter(x=>x.id!==id);privateEdges=privateEdges.filter(e=>e.from!==id&&e.to!==id);save();closePanel()}))}}
function appendIdentity(container,n){
  if(n.identity==='disposable'){
    container.append(el('div',`${tr('Identity')} · ${tr('Disposable labour')}`,'meta'),el('p',tr('Once used as a single-use consumable.')));
  }else if(n.independent){
    container.append(el('div',`${tr('Identity')} · ${tr('Independent Creator')}`,'meta'));
  }
}
function appendAvailability(container,n){if(n.availability==='under-review')container.append(el('p',tr('Temporarily taken down for review.'),'workAvailability'));else if(n.linkPending)container.append(el('p',tr('Link to be added.'),'meta'))}
function appendLinks(container,n){for(const link of n.links||[]){const url=safeURL(link.url);if(!url)continue;const a=el('a',`${tr(link.label||'Visit')} ↗`);a.href=url;a.target='_blank';a.rel='noopener noreferrer';container.append(a)}}
function renderFusion(n){
  const parts=leaves(n);body.append(el('p',parts.map(nodeTitle).join(' + '),'fusionEquation'));
  for(const work of matchedRecipes(n)){const section=el('div',undefined,'fusionPart');section.append(el('div',tr('A real creation'),'meta'),button(nodeTitle(work),()=>openNode(work.id,false),'fusionName'));if(nodeText(work))section.append(el('p',nodeText(work)));appendLinks(section,work);appendAvailability(section,work);body.append(section)}
  for(const q of parts){const section=el('div',undefined,'fusionPart');section.append(button(nodeTitle(q),()=>openNode(q.id,false),'fusionName'));appendLinks(section,q);appendAvailability(section,q);body.append(section)}
  const f=el('form',undefined,'fusionForm'),title=el('input'),note=el('textarea');title.value=n.title==='a new thought.'?'':n.title;title.placeholder=tr('Name this thought');title.maxLength=100;title.setAttribute('aria-label',tr('Name this thought'));note.value=n.text||'';note.placeholder=tr('What could these become together?');note.maxLength=1000;note.setAttribute('aria-label',tr('Your idea'));const b=el('button',tr('keep this thought +'),'panelAction');b.type='submit';f.append(title,note,b);f.addEventListener('submit',e=>{e.preventDefault();snapshot();n.title=title.value.trim()||'a new thought.';n.text=note.value.trim();save();openNode(n.id);notify('Kept in your space.')});body.append(f,button(tr('separate again ↗'),()=>splitFusion(n)));
}
function index(){
  selected=null;show();panelView=index;
  // Professional editor work leads; independent creations follow.
  const rank={'ai-slides':0,'jsdesign':1,'ai-web':2,'gaoding':3,'gaoding-image':3,'gaoding-video':3,'wonders':4,'pose':5,'fire-city':6,'subway-game':7};
  const works=base.map(n=>({node:n,links:(n.links||[]).map(l=>({label:l.label,url:safeURL(l.url)})).filter(l=>l.url)})).filter(w=>w.links.length||w.node.availability==='under-review'||w.node.linkPending||w.node.id==='wonders').sort((a,b)=>(rank[a.node.id]??99)-(rank[b.node.id]??99));
  body.append(el('h1',tr('works.')),el('p',tr('Professional editor work first, then independent creations.'),'workIndexIntro'));
  const list=el('div',undefined,'workIndex');
  const groups=data.indexGroups||[], renderedGroups=new Set();
  const workById=new Map(works.map(w=>[w.node.id,w]));
  const groupByMember=new Map(groups.flatMap(g=>[...g.members.map(m=>[m.id,g]),...(g.parent?[[g.parent,g]]:[])]));
  for(const {node,links} of works){
    const group=groupByMember.get(node.id);
    if(group){
      if(renderedGroups.has(group.id))continue;
      renderedGroups.add(group.id);
      const section=el('div',undefined,'workIndexEntry');
      section.append(el('div',group.i18n?.[lang]?.title??group.title,'workIndexTitle'));
      const employment=workById.get(group.parent)?.node.employment;
      if(employment?.role&&employment?.period)section.append(el('div',`${tr(employment.role)} · ${localPeriod(employment.period)}`,'workIndexEmployment'));
      else section.append(el('div',tr('Independently developed'),'workIndexIndependent'));
      const groupSummary=group.i18n?.[lang]?.summary??group.summary;
      if(groupSummary)section.append(el('p',groupSummary,'workIndexSummary'));
      const row=el('div',undefined,'workIndexLinks');
      for(const member of group.members){
        const work=workById.get(member.id);
        if(!work||work.node.availability==='under-review')continue;
        const link=work.links.find(l=>l.label==='Visit work')||work.links.find(l=>l.label!=='Source');
        if(!link)continue;
        const a=el('a',`${member.i18n?.[lang]?.title??(lang==='en'?member.title:undefined)??nodeTitle(work.node)} ↗`);
        a.href=link.url;a.target='_blank';a.rel='noopener noreferrer';row.append(a);
      }
      if(row.children.length){section.append(row);list.append(section)}
      continue;
    }
    const unavailable=node.availability==='under-review';
    const section=el('div',undefined,'workIndexEntry'+(unavailable?' workIndexUnavailable':''));
    const appendSubtitle=()=>{
      if(node.employment?.role&&node.employment?.period)section.append(el('div',`${tr(node.employment.role)} · ${localPeriod(node.employment.period)}`,'workIndexEmployment'));
      else if(!node.employment)section.append(el('div',tr('Independently developed'),'workIndexIndependent'));
    };
    const appendSummary=()=>{const summary=nodeSummary(node);if(summary)section.append(el('p',summary,'workIndexSummary'))};
    if(unavailable||!links.length){
      section.append(el('div',nodeTitle(node),'workIndexTitle'));appendSubtitle();appendSummary();appendAvailability(section,node);
      if(links.length){const row=el('div',undefined,'workIndexLinks');for(const link of links){const a=el('a',`${tr(link.label||'Visit')} ↗`);a.href=link.url;a.target='_blank';a.rel='noopener noreferrer';row.append(a)}section.append(row)}
    }else if(links.length===1){
      const a=el('a',undefined,'workIndexMain');a.href=links[0].url;a.target='_blank';a.rel='noopener noreferrer';
      a.append(el('span',nodeTitle(node)),el('span','↗','workIndexArrow'));section.append(a);appendSubtitle();appendSummary();
    }else{
      section.append(el('div',nodeTitle(node),'workIndexTitle'));appendSubtitle();appendSummary();
      const row=el('div',undefined,'workIndexLinks');
      for(const link of links){const a=el('a',`${tr(link.label||'Visit')} ↗`);a.href=link.url;a.target='_blank';a.rel='noopener noreferrer';row.append(a)}
      section.append(row);
    }
    list.append(section);
  }
  body.append(list);
}
function form(parent){parent=lookup(parent)?.id||'origin';selected=parent;show();panelView=()=>form(parent);body.append(el('div',tr('A NEW BRANCH'),'meta'),el('h1',tr('what if?')));let f=el('form');function field(label,max,area=false){let l=el('label',label),i=el(area?'textarea':'input');i.maxLength=max;l.append(i);f.append(l);return i}let title=field(tr('Your thought'),80),text=field(tr('A little more (optional)'),500,true),author=field(tr('Name (optional)'),40),url=field(tr('Link (optional)'),500);title.required=true;let b=el('button',tr('plant a fragment +'),'panelAction');b.type='submit';f.append(b);f.addEventListener('submit',e=>{e.preventDefault();let t=title.value.trim(),u=url.value.trim();if(!t)return;if(u&&!safeURL(u)){notify('Use an http or https link.');return}snapshot();let p=lookup(parent)||lookup('origin'),id='private-'+(crypto.randomUUID?.()||Date.now().toString(36)+Math.random().toString(36).slice(2));let n={id,kind:'fragment',title:t,text:text.value.trim(),author:author.value.trim(),parent:p.id,x:p.x+200+Math.random()*140,y:p.y+140+Math.random()*120,links:u?[{label:'Visit',url:u}]:[]};init(n);nodes.push(n);save();openNode(id,true);notify('A fragment of your own.')});body.append(f,el('p',tr('Private until you choose to share.')))}
async function submit(n){try{let r=await fetch('/api/fragments',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({title:n.title,text:n.text||'',author:n.author||'',parent:n.parent,url:n.links?.[0]?.url||''})});if(!r.ok)throw Error();n.submitted=true;save();openNode(n.id);notify('Submitted for review.')}catch{notify('Could not submit. Your local fragment is safe.')}}
$('#home').onclick=()=>{closePanel();cancelMotion();target=fit()};$('#reset').onclick=()=>{closePanel();cancelMotion();target=fit()};$('#indexBtn').onclick=index;const heroWorks=$('#heroWorks');if(heroWorks)heroWorks.onclick=index;$('#plant').onclick=()=>form(selected||'origin');$('#close').onclick=closePanel;$('#undo').onclick=undo;document.addEventListener('keydown',e=>{if(e.key==='Escape')closePanel()});$('#hint')?.remove();
if(!window.JING_STATIC_HOST&&location.protocol!=='file:')fetch('/api/fragments').then(r=>{if(!r.ok)throw Error();return r.json()}).then(d=>{if(!Array.isArray(d.fragments))return;api=true;for(const n of d.fragments){if(n&&typeof n.id==='string'&&typeof n.title==='string'&&Number.isFinite(n.x)&&Number.isFinite(n.y)&&!lookup(n.id)){init(n);nodes.push(n)}}}).catch(()=>{});
// First-person dialogue. The scene is intentionally separate from the graph state.
function initDitan(){
  const intro=$('#ditanIntro');if(!intro)return;
  const line=$('#ditanLine'),choices=$('#ditanChoices'),langButton=$('#ditanLang'),skip=$('#ditanSkip'),replay=$('#ditanReplay');
  const seenKey='jing-history-ditan-intro-v1';
  const dialogue={
    zh:{
      arrival:{line:'这是一个世界。\n我来指引你……',options:[['什么世界？','question'],['你是谁？','identity']]},
      identity:{line:'Ditan。一只猫。\n这里暂时归我管。',options:[['什么世界？','question'],['带路。','question']]},
      question:{line:'别管。',options:[['不管规则','end'],['继续','wander']]},
      wander:{line:'拖动光点。靠近一点。\n有些东西只有走过去才会发现。',options:[['继续','fusion'],['我自己来','end']]},
      fusion:{line:'把两个光点放在一起。\n有时候，它们会变成新的东西。',options:[['比如？','works'],['我自己试试','end']]},
      works:{line:'有些光，通往真的存在过的世界。\n点进去看看。',options:[['继续','farewell']]},
      farewell:{line:'哦，对了。别太相信规则。\n欢迎来到地球 Online 的一个支线世界。',options:[['进入世界','end']]}
    },
    en:{
      arrival:{line:'This is a world.\nI’ll be your guide…',options:[['What world?','question'],['Who are you?','identity']]},
      identity:{line:'Ditan. A cat.\nI’m in charge here. For now.',options:[['What world?','question'],['Lead the way.','question']]},
      question:{line:'Never mind.',options:[['Ignore the rules','end'],['Continue','wander']]},
      wander:{line:'Move the lights. Get a little closer.\nSome things only appear when you go looking.',options:[['Continue','fusion'],['I’ll find my own way','end']]},
      fusion:{line:'Bring two lights together.\nSometimes they become something new.',options:[['Like what?','works'],['I’ll try it','end']]},
      works:{line:'Some lights lead to worlds that really exist.\nGo inside.',options:[['Continue','farewell']]},
      farewell:{line:'Oh, and don’t trust the rules too much.\nWelcome to a side quest in Earth Online.',options:[['Enter the world','end']]}
    }
  };
  let scene='arrival',restoreFocus=null,open=false;
  const background=['#field','header','footer','#panel','#hero'].map(s=>$(s)).filter(Boolean);
  function render(){
    const d=dialogue[lang][scene];intro.dataset.lang=lang;line.lang=lang;choices.lang=lang;
    langButton.textContent=lang==='zh'?'EN':'中文';skip.textContent=lang==='zh'?'跳过 ↗':'Skip ↗';
    line.textContent=d.line;line.classList.remove('ditanReveal');void line.offsetWidth;line.classList.add('ditanReveal');
    choices.replaceChildren();for(const [text,next] of d.options){const b=button(text,()=>{if(next==='end')finish();else{scene=next;render();choices.firstElementChild?.focus({preventScroll:true})}},'ditanOption');b.type='button';choices.append(b)}
  }
  function start(){if(open)return;restoreFocus=document.activeElement;closePanel();cancelMotion();pointer.inside=false;hover=null;selected=null;scene='arrival';open=true;intro.hidden=false;for(const node of background)node.inert=true;render();choices.firstElementChild?.focus({preventScroll:true})}
  function finish(){if(!open)return;open=false;intro.hidden=true;for(const node of background)node.inert=false;try{localStorage.setItem(seenKey,'1')}catch{};if(restoreFocus===replay)replay.focus({preventScroll:true});else $('#indexBtn').focus({preventScroll:true})}
  refreshDitan=()=>{if(open)render()};langButton.onclick=()=>setLanguage(lang==='zh'?'en':'zh');skip.onclick=finish;replay.onclick=start;
  intro.addEventListener('keydown',e=>{if(e.key==='Escape'){e.stopPropagation();finish();return}if(e.key==='Tab'){const items=[langButton,skip,...choices.querySelectorAll('button')];const i=items.indexOf(document.activeElement);if((e.shiftKey&&i<=0)||(!e.shiftKey&&i===items.length-1)){e.preventDefault();items[e.shiftKey?items.length-1:0].focus()}}});
  let seen=false;try{seen=localStorage.getItem(seenKey)==='1'}catch{};if(!seen)start();
}
syncLanguageUI();const siteLanguage=$('#siteLanguage');if(siteLanguage)siteLanguage.addEventListener('change',()=>setLanguage(siteLanguage.value));addEventListener('languagechange',()=>{if(languageMode==='auto')setLanguage('auto')});
initDitan();
})();
