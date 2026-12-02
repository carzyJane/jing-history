(()=>{'use strict';
const $=s=>document.querySelector(s),canvas=$('#field'),ctx=canvas.getContext('2d',{alpha:false}),data=window.JING_HISTORY,base=structuredClone(data.nodes),edges=structuredClone(data.edges),key='jing-history-v2.6',reduced=matchMedia('(prefers-reduced-motion: reduce)');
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
  n.pulseSpeed=.18+n.sizeFactor*.19+hash(n.id+'tempo')*.06;
  n.pulseDepth=.045+n.sizeFactor*.025;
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
// A single composited label, rather than rasterizing type every animation frame.
const label=document.createElement('div');label.className='light-label';label.setAttribute('aria-hidden','true');document.body.append(label);
let labelNode=null,labelOpacity=0;
function draw(now){
  frame=requestAnimationFrame(draw);const dt=Math.min((now-last||16.67)/16.67,3);last=now;
  const quiet=reduced.matches,t=quiet?0:now/1000;
  if(target){const a=quiet?1:1-Math.pow(.92,dt);cam.x=mix(cam.x,target.x,a);cam.y=mix(cam.y,target.y,a);cam.z=mix(cam.z,target.z,a);if(Math.abs(cam.x-target.x)+Math.abs(cam.y-target.y)+Math.abs(cam.z-target.z)<.02){cam={...target};target=null}}
  else if(!gesture&&!quiet){cam.x+=velocity.x*dt;cam.y+=velocity.y*dt;velocity.x*=Math.pow(.86,dt);velocity.y*=Math.pow(.86,dt)}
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
    const pulse=quiet?.5:.5+.5*Math.sin(t*n.pulseSpeed+n.phase);
    const scale=clamp(Math.sqrt(cam.z/fitZoom),.52,1.42);
    const clusterScale=n.kind==='fusion'?Math.min(2.15,Math.sqrt(leaves(n).length)):1;
    const birth=n.born?clamp((now-n.born)/420,0,1):1;
    const baseRadius=(n.kind==='origin'?176:163)*n.sizeFactor;
    const radius=baseRadius*(1+n.pulseDepth*pulse+.43*n.energy)*scale*(W<=700?.82:1)*clusterScale*(.83+.17*birth);
    if(n.sx+radius<0||n.sx-radius>W||n.sy+radius<0||n.sy-radius>H)continue;
    const fusing=merging&&(n===merging.a||n===merging.b);
    ctx.globalAlpha=clamp(.84+.09*pulse+.05*n.energy,0,1)*(fusing?1-.40*clamp((now-merging.start)/480,0,1):1);
    ctx.drawImage(glow,n.sx-radius,n.sy-radius,radius*2,radius*2);
  }
  if(nearMerge){const n=lookup(gesture.id);ctx.globalAlpha=.20;ctx.lineWidth=1;ctx.strokeStyle='#fff';ctx.beginPath();ctx.moveTo(n.sx,n.sy);ctx.lineTo(nearMerge.sx,nearMerge.sy);ctx.stroke()}
  ctx.globalAlpha=1;
  if(active&&labelNode!==active){labelNode=active;label.textContent=active.title;labelOpacity=0}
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
function notify(text){clearTimeout(toastTimer);$('#toast').textContent=text;$('#toast').classList.add('show');toastTimer=setTimeout(()=>$('#toast').classList.remove('show'),2300)}
function el(tag,text,cls){const x=document.createElement(tag);if(text!==undefined)x.textContent=text;if(cls)x.className=cls;return x}
function button(text,fn,cls='panelAction'){let b=el('button',text,cls);b.addEventListener('click',fn);return b}
function safeURL(s){try{let u=new URL(s);return ['https:','http:'].includes(u.protocol)?u.href:null}catch{return null}}
const panel=$('#panel'),body=$('#panelBody');function show(){if(panel.hidden)focus=document.activeElement;pointer.inside=false;hover=null;panel.hidden=false;body.replaceChildren();$('#close').focus({preventScroll:true})}function closePanel(){selected=null;if(!panel.hidden){panel.hidden=true;if(focus&&focus.isConnected)focus.focus({preventScroll:true})}}
function openNode(id,move=false){let n=lookup(id);if(!n)return;selected=owner(id);show();const anchor=lookup(selected)||n;if(move){velocity={x:0,y:0};let z=clamp(cam.z,fitZoom*.8,fitZoom*1.12);target={x:anchor.x+(W>600?Math.min(400,W)*.24/z:0),y:anchor.y+(W<=600?H*.28/z:0),z}}body.append(el('div',[n.date,n.kind,n.draft?'draft':null].filter(Boolean).join(' / '),'meta'),el('h1',n.title));if(n.kind==='fusion'){renderFusion(n);return}if(n.text)body.append(el('p',n.text));if(n.image&&(!n.shared&&n.kind!=='fragment')){const img=el('img');img.className='art';img.src=n.image;img.alt=n.imageAlt||n.title;body.append(img)}if(n.author)body.append(el('p',`— ${n.author}`));appendLinks(body,n);if(n.linkPending)body.append(el('p','Link to be added.','meta'));body.append(el('div',undefined,'sep'));if(owner(id)!==id)body.append(button('back to fusion ↗',()=>openNode(owner(id))));body.append(button('fork this thought +',()=>form(id)));if(n.kind==='fragment'&&!n.shared){if(api&&!n.submitted&&base.some(b=>b.id===n.parent))body.append(button('submit for review ↗',()=>submit(n)));body.append(button('remove my fragment',()=>{snapshot();if(owner(id)!==id){notify('Separate the fusion first.');return}nodes=nodes.filter(x=>x.id!==id);privateEdges=privateEdges.filter(e=>e.from!==id&&e.to!==id);save();closePanel()}))}}
function appendLinks(container,n){for(const link of n.links||[]){const url=safeURL(link.url);if(!url)continue;const a=el('a',`${link.label||'Visit'} ↗`);a.href=url;a.target='_blank';a.rel='noopener noreferrer';container.append(a)}}
function renderFusion(n){
  const parts=leaves(n);body.append(el('p',parts.map(q=>q.title).join(' + '),'fusionEquation'));
  for(const work of matchedRecipes(n)){const section=el('div',undefined,'fusionPart');section.append(el('div','A real creation','meta'),button(work.title,()=>openNode(work.id,false),'fusionName'));if(work.text)section.append(el('p',work.text));appendLinks(section,work);if(work.linkPending)section.append(el('p','Link to be added.','meta'));body.append(section)}
  for(const q of parts){const section=el('div',undefined,'fusionPart');section.append(button(q.title,()=>openNode(q.id,false),'fusionName'));appendLinks(section,q);body.append(section)}
  const f=el('form',undefined,'fusionForm'),title=el('input'),note=el('textarea');title.value=n.title==='a new thought.'?'':n.title;title.placeholder='Name this thought';title.maxLength=100;title.setAttribute('aria-label','Name this thought');note.value=n.text||'';note.placeholder='What could these become together?';note.maxLength=1000;note.setAttribute('aria-label','Your idea');const b=el('button','keep this thought +','panelAction');b.type='submit';f.append(title,note,b);f.addEventListener('submit',e=>{e.preventDefault();snapshot();n.title=title.value.trim()||'a new thought.';n.text=note.value.trim();save();openNode(n.id);notify('Kept in your space.')});body.append(f,button('separate again ↗',()=>splitFusion(n)));
}
function index(){
  selected=null;show();
  const works=base.map(n=>({node:n,links:(n.links||[]).map(l=>({label:l.label,url:safeURL(l.url)})).filter(l=>l.url)})).filter(w=>w.links.length);
  body.append(el('h1','works.'));
  const list=el('div',undefined,'workIndex');
  for(const {node,links} of works){
    const section=el('div',undefined,'workIndexEntry');
    const appendEmployment=()=>{if(node.employment?.role&&node.employment?.period){section.append(el('div',`${node.employment.role} · ${node.employment.period}`,'workIndexEmployment'))}};
    if(links.length===1){
      const a=el('a',undefined,'workIndexMain');a.href=links[0].url;a.target='_blank';a.rel='noopener noreferrer';
      a.append(el('span',node.title),el('span','↗','workIndexArrow'));section.append(a);appendEmployment();
    }else{
      section.append(el('div',node.title,'workIndexTitle'));appendEmployment();
      const row=el('div',undefined,'workIndexLinks');
      for(const link of links){const a=el('a',`${link.label||'Visit'} ↗`);a.href=link.url;a.target='_blank';a.rel='noopener noreferrer';row.append(a)}
      section.append(row);
    }
    list.append(section);
  }
  body.append(list);
}
function form(parent){parent=lookup(parent)?.id||'origin';selected=parent;show();body.append(el('div','A NEW BRANCH','meta'),el('h1','what if?'));let f=el('form');function field(label,max,area=false){let l=el('label',label),i=el(area?'textarea':'input');i.maxLength=max;l.append(i);f.append(l);return i}let title=field('Your thought',80),text=field('A little more (optional)',500,true),author=field('Name (optional)',40),url=field('Link (optional)',500);title.required=true;let b=el('button','plant a fragment +','panelAction');b.type='submit';f.append(b);f.addEventListener('submit',e=>{e.preventDefault();let t=title.value.trim(),u=url.value.trim();if(!t)return;if(u&&!safeURL(u)){notify('Use an http or https link.');return}snapshot();let p=lookup(parent)||lookup('origin'),id='private-'+(crypto.randomUUID?.()||Date.now().toString(36)+Math.random().toString(36).slice(2));let n={id,kind:'fragment',title:t,text:text.value.trim(),author:author.value.trim(),parent:p.id,x:p.x+200+Math.random()*140,y:p.y+140+Math.random()*120,links:u?[{label:'Visit',url:u}]:[]};init(n);nodes.push(n);save();openNode(id,true);notify('A fragment of your own.')});body.append(f,el('p','Private until you choose to share.'))}
async function submit(n){try{let r=await fetch('/api/fragments',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({title:n.title,text:n.text||'',author:n.author||'',parent:n.parent,url:n.links?.[0]?.url||''})});if(!r.ok)throw Error();n.submitted=true;save();openNode(n.id);notify('Submitted for review.')}catch{notify('Could not submit. Your local fragment is safe.')}}
$('#home').onclick=()=>{closePanel();cancelMotion();target=fit()};$('#reset').onclick=()=>{closePanel();cancelMotion();target=fit()};$('#indexBtn').onclick=index;$('#plant').onclick=()=>form(selected||'origin');$('#close').onclick=closePanel;$('#undo').onclick=undo;document.addEventListener('keydown',e=>{if(e.key==='Escape')closePanel()});$('#hint')?.remove();
if(location.protocol!=='file:')fetch('/api/fragments').then(r=>{if(!r.ok)throw Error();return r.json()}).then(d=>{if(!Array.isArray(d.fragments))return;api=true;for(const n of d.fragments){if(n&&typeof n.id==='string'&&typeof n.title==='string'&&Number.isFinite(n.x)&&Number.isFinite(n.y)&&!lookup(n.id)){init(n);nodes.push(n)}}}).catch(()=>{});
})();
