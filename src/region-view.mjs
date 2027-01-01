import {plan,footprint} from './district.mjs';
// Original stylised atlas. Geography uses Natural Earth; terrain and facility layout are schematic.
import {inside,GEO,rings,WORLD} from './geography.mjs';
import {BUILDINGS} from './foundation-data.mjs';
const inRegion=(p,r)=>inside(p,r.geometry[0])&&!r.geometry.slice(1).some(ring=>inside(p,ring));
function rand(seed){return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};}
const poly=(c,p,fill,stroke)=>{c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=.8/Math.max(1,c.getTransform().a);c.stroke();}};
const rect=(c,x,y,w,h,f)=>{c.fillStyle=f;c.fillRect(x,y,w,h);};
function prism(c,x,y,w,d,h,roof='#b8a690',front='#d8c7a4',side='#8a9a94'){const a=[x-w,y],b=[x,y-d],e=[x+w,y],f=[x,y+d];poly(c,[a,f,[f[0],f[1]-h],[a[0],a[1]-h]],front,'#263a36');poly(c,[f,e,[e[0],e[1]-h],[f[0],f[1]-h]],side,'#263a36');poly(c,[a,b,e,f].map(([x,y])=>[x,y-h]),roof,'#263a36');}
function house(c,x,y,z,roof='#a6573e'){prism(c,x,y,.64*z,.38*z,.58*z,'#d2cbb1','#e0d2b7','#8d9b84');poly(c,[[x-.79*z,y-.6*z],[x-.07*z,y-1.18*z],[x+.79*z,y-.6*z],[x+.02*z,y-.25*z]],roof,'#484a3d');poly(c,[[x-.07*z,y-1.18*z],[x+.79*z,y-.6*z],[x+.02*z,y-.25*z]],'#78483e');rect(c,x-.35*z,y-.25*z,.22*z,.28*z,'#344e4d');}
function trees(c,x,y,z){c.fillStyle='#172e2990';c.beginPath();c.ellipse(x+z*.18,y,z*.68,z*.27,0,0,Math.PI*2);c.fill();rect(c,x-.08*z,y-.4*z,.16*z,.5*z,'#695a3d');for(let i=0;i<2;i++)poly(c,[[x,y-z*(1.4-i*.32)],[x-z*(.42+i*.17),y-z*(.48-i*.23)],[x+z*(.42+i*.17),y-z*(.48-i*.23)]],i?'#477247':'#31583f');}
function facility(c,x,y,k,z,progress){
 c.save();c.translate(x,y);c.scale(z,z);c.lineJoin='round';c.fillStyle='#142a2970';c.beginPath();c.ellipse(.2,.5,1.65,.55,-.1,0,Math.PI*2);c.fill();
 if(progress!==undefined&&progress>.25){c.save();c.scale(1,.35+progress*.65);facility(c,0,0,k,1);c.restore();}if(progress!==undefined){poly(c,[[-1.5,0],[0,-.9],[1.5,0],[0,.9]],'#b49c68','#e8ce91');for(let i=-1;i<=1;i++)rect(c,i*.6-.07,-.35,.14,.55,'#534d3f');c.strokeStyle='#ffdc82';c.lineWidth=.1;c.setLineDash([.2,.13]);c.strokeRect(-1.48,-1.25,2.96,2.05);c.setLineDash([]);rect(c,-1.5,1.04,3,.17,'#243a3b');rect(c,-1.5,1.04,3*Math.max(.04,progress),.17,'#e3c27a');c.restore();return;}
 if(k==='sawmill'){prism(c,0,0,1.25,.72,.75,'#9e5440','#e3bb83','#916b47');for(let i=0;i<4;i++){rect(c,-1.5,.05+i*.16,1.35,.12,'#825135');c.fillStyle='#f7cc8b';c.beginPath();c.arc(-.15,.11+i*.16,.07,0,7);c.fill()}prism(c,.7,0,.2,.15,1.45,'#454c4c','#987c69','#5c5651');}
 else if(['farm','garden','riceFarm'].includes(k)){poly(c,[[-1.7,-.12],[.15,-1.15],[1.6,-.15],[-.2,.93]],k==='riceFarm'?'#82aa7e':'#b19b4e','#7d723f');for(let i=0;i<8;i++){let f=i/8;c.strokeStyle=i%2===0?'#e3ca79':'#6f793d';c.lineWidth=.12;c.beginPath();c.moveTo(-1.64+1.79*f,-.1-1.01*f);c.lineTo(-.2+1.76*f,.92-1.02*f);c.stroke();}house(c,.95,.34,.48);}
 else if(k==='housing'){house(c,-.8,.18,.85,'#9d5a43');house(c,.72,.25,.9,'#bd794e');house(c,.04,-.48,.9,'#93513b');trees(c,-1.28,.52,.43);}
 else if(['office','hotel','research','university','school','clinic'].includes(k)){const tall=k==='office'||k==='hotel',h=tall?1.7:.75;prism(c,-.45,.32,.8,.46,h,tall?'#9fc4c5':'#ceba91','#e1d7b9','#729a9e');prism(c,.85,.1,.56,.36,tall?1.15:.62,'#aabdb7','#c9d2bc','#748f90');for(let i=0;i<(tall?4:2);i++)for(let j=0;j<3;j++)rect(c,-1.05+j*.24,.16-h+i*.3,.13,.16,'#375866');if(k==='clinic'){rect(c,-.47,-.72,.12,.43,'#a43e3b');rect(c,-.63,-.56,.43,.12,'#a43e3b');}if(k==='school'||k==='university'){trees(c,1.25,.5,.6);} }
 else if(k==='port'||k==='fishery'){poly(c,[[-1.6,-.55],[1.3,-.55],[1.65,.48],[-1.2,.76]],'#958e75','#d4c4a2');for(let i=-1;i<2;i++)rect(c,i*.65-.23,-.34,.46,.31,i%2?'#ad6949':'#567a8a');c.strokeStyle='#d3a45c';c.lineWidth=.13;c.beginPath();c.moveTo(.7,.15);c.lineTo(.7,-1.33);c.lineTo(-.05,-1.33);c.stroke();c.strokeStyle='#555c53';c.lineWidth=.06;c.beginPath();c.moveTo(-.03,-1.33);c.lineTo(-.03,-.4);c.stroke();poly(c,[[-.8,.45],[-1.18,.88],[-.7,1.29],[.38,1.1],[.53,.75]],'#254e64','#b6d7d1');poly(c,[[-.74,.59],[-.62,1.04],[.25,.95],[.35,.68]],'#e8dcc0','#8c9ca2');}
 else if(k==='water'){for(const [a,b] of [[-.6,0],[.65,.18]]){prism(c,a,b,.55,.38,.3,'#a8c4c2','#cdcfc0','#739994');c.fillStyle='#76b4ba';c.beginPath();c.ellipse(a,b-.35,.52,.34,0,0,Math.PI*2);c.fill();c.strokeStyle='#c5e0d8';c.stroke();}prism(c,0,-.5,.3,.23,.7,'#b4c5bb');}
 else if(k==='solar'){for(let i=-1;i<=1;i++)for(let j=0;j<2;j++)poly(c,[[i*.87-.42,j*.47-.65],[i*.87+.42,j*.47-.65],[i*.87+.58,j*.47-.22],[i*.87-.25,j*.47-.22]],'#416c96','#b6d0c4');}
 else if(k==='road'){poly(c,[[-1.5,.5],[1.5,-.3],[1.2,-.7],[-1.8,.1]],'#797c72','#aaa99b');c.strokeStyle='#ebd29a';c.setLineDash([.24,.15]);c.lineWidth=.08;c.beginPath();c.moveTo(-1.55,.29);c.lineTo(1.35,-.5);c.stroke();c.setLineDash([]);house(c,.35,.22,.65);}
 else if(k==='forestry'){for(let i=0;i<5;i++)trees(c,(i%3-1)*.85,(Math.floor(i/3)-.4)*.7,.8);house(c,.8,.5,.55);}
 else {prism(c,-.2,.3,1.18,.67,.65,'#788a8a','#c6b69b','#8b9c93');poly(c,[[-1.4,-.42],[-.55,-1.0],[.4,-.83],[1.13,-.34],[.0,.19]],'#a97b55','#6f684f');for(let i=0;i<3;i++)rect(c,-1.04+i*.47,.0,.28,.25,'#375159');if(!['warehouse','mill','bakery','sawmill'].includes(k)){prism(c,.88,-.33,.2,.16,1.32,'#8c8e83','#b8a58e','#7c8883');rect(c,.68,-1.15,.39,.16,'#c8b8a2');}if(k==='power'){prism(c,1.22,.27,.22,.2,1.02,'#a4b1a0');}}
 c.restore();
}
const thumbnails=new Map();
export function facilityThumb(k){if(!thumbnails.has(k)){let cn=document.createElement('canvas');cn.width=144;cn.height=90;let c=cn.getContext('2d');let g=c.createLinearGradient(0,0,0,90);g.addColorStop(0,'#294f4c');g.addColorStop(1,'#182f32');c.fillStyle=g;c.fillRect(0,0,144,90);poly(c,[[10,55],[72,23],[134,55],[72,85]],'#758365','#aab193');facility(c,72,54,k,25);thumbnails.set(k,cn.toDataURL('image/png'));}return thumbnails.get(k);}
export function renderRegionMap(el,r,s,point,t,select,{build=null,view={zoom:1,x:0,y:0},onView=()=>{},rotation=0,onInspect=()=>{}}={}){
 const rect=el.getBoundingClientRect(),w=rect.width,h=rect.height;if(w<10||h<10)return;
 const d=Math.min(devicePixelRatio||1,2);el.width=Math.round(w*d);el.height=Math.round(h*d);
 const cx=el.getContext('2d');cx.scale(d,d);const points=r.geometry.flat(),xs=points.map(p=>p[0]),ys=points.map(p=>p[1]),minX=Math.min(...xs),maxX=Math.max(...xs),minY=Math.min(...ys),maxY=Math.max(...ys);
 const extentX=Math.max(.001,maxX-minX),extentY=Math.max(.001,maxY-minY),sc=Math.min((w-180)/extentX,(h-132)/extentY)*Math.max(.75,Math.min(4,view.zoom||1)),ox=(w-extentX*sc)/2+(view.x||0),oy=(h-extentY*sc)/2+(view.y||0);
 const pj=p=>[ox+(p[0]-minX)*sc,oy+(maxY-p[1])*sc],un=(x,y)=>[minX+(x-ox)/sc,maxY-(y-oy)/sc];
 const harbour=['port','fishery'].includes(build),anchor=r.coastal&&r.portPoint?r.portPoint:null;
 const positioned=[...r.sites,...r.queue].filter(q=>q.point);
 const minGap=Math.max(extentX,extentY)*.018;
 const candidate=p=>{
   if(harbour){if(!anchor)return {reason:t('Нет доступного побережья','No available coastline')};
     if(Math.hypot(p[0]-anchor[0],p[1]-anchor[1])*sc>Math.max(38,Math.min(96,sc*Math.max(extentX,extentY)*.095)))return {reason:t('Выберите выделенную портовую зону у берега','Select the highlighted coastal harbour zone')};
     for(const f of [.025,.05,.09,.15,.23,.35,.5]){let p0=[anchor[0]+(r.center[0]-anchor[0])*f,anchor[1]+(r.center[1]-anchor[1])*f];if(inRegion(p0,r)&&!plan(r,build,p0,rotation).error)return {point:p0};}
     return {reason:t('Нет допустимой площадки возле модельной гавани','No valid site at the modeled harbour')};
   }
   if(!inRegion(p,r))return {reason:t('За границей региона','Outside region')};
   if(build&&positioned.some(q=>Math.hypot(p[0]-q.point[0],p[1]-q.point[1])<minGap))return {reason:t('Участок занят объектом или стройкой','Site occupied by a facility or construction')};
   const e=build&&plan(r,build,p,rotation).error;
   if(e)return {reason:e==='crossing'?t('Вода на пути. Проложите дорогу в обход','Water crossing. Route a road around it'):t('Площадка занята или выходит за границы','Footprint occupied or outside')};
   return {point:p};
 };
 const sea=cx.createLinearGradient(0,0,w,h);sea.addColorStop(0,'#436c76');sea.addColorStop(.5,'#2b5665');sea.addColorStop(1,'#183e51');cx.fillStyle=sea;cx.fillRect(0,0,w,h);
 // Actual nearby coastline from Natural Earth. The selected parcel can be inland, not an invented island.
 const allGeo=[GEO[r.owner],...WORLD.countries.filter(c=>c.id!==r.owner&&Math.abs(c.label[0]-r.center[0])<12&&Math.abs(c.label[1]-r.center[1])<12)].filter(Boolean);
 const makePath=poly=>{cx.beginPath();for(const ring of poly){ring.forEach((p,i)=>i?cx.lineTo(...pj(p)):cx.moveTo(...pj(p)));cx.closePath();}};
 for(const g of allGeo)for(const p of rings(g)){makePath(p);cx.strokeStyle='#82a6a0';cx.lineWidth=5;cx.stroke();cx.fillStyle='#506e53';cx.fill('evenodd');cx.strokeStyle='#b6ae7d';cx.lineWidth=1;cx.stroke();}
 const landPath=()=>makePath(r.geometry);
 // Contour-like procedural texture, consciously not an elevation survey.
 const rng=rand(Math.floor(Math.abs(r.center[0]*10003+r.center[1]*23111))+14);
 cx.save();landPath();cx.clip('evenodd');const soil=cx.createLinearGradient(ox,oy,ox+extentX*sc,oy+extentY*sc);soil.addColorStop(0,'#8fa06a');soil.addColorStop(.6,'#718b5e');soil.addColorStop(1,'#526d4d');cx.fillStyle=soil;cx.fillRect(0,0,w,h);
 for(let i=0;i<160;i++){const x=ox+rng()*extentX*sc,y=oy+rng()*extentY*sc,rr=16+rng()*85;
 const g=cx.createRadialGradient(x,y,0,x,y,rr);g.addColorStop(0,i%4?'#c5b77b36':'#244f365e');g.addColorStop(1,'#b6ac7200');cx.fillStyle=g;cx.fillRect(x-rr,y-rr,rr*2,rr*2);}
 for(let i=0;i<4200;i++){const x=ox+rng()*extentX*sc,y=oy+rng()*extentY*sc;cx.fillStyle=i%3?'#f5e8b412':'#183b2e1e';cx.fillRect(x,y,1+rng()*1.8,1+rng()*1.2);}
 for(let i=0;i<8;i++){let a=ox+extentX*sc*rng(),b=oy+extentY*sc*rng(),sz=(.08+rng()*.18)*Math.min(extentX*sc,extentY*sc);for(let j=0;j<5;j++){cx.strokeStyle='#e1d2a41b';cx.lineWidth=1;cx.beginPath();cx.ellipse(a,b,sz*(1+j*.23),sz*.45*(1+j*.23),-.4,0,Math.PI*2);cx.stroke();}}
 for(let i=0;i<18;i++){const x=ox+rng()*extentX*sc,y=oy+rng()*extentY*sc;if(i>r.forest*18)break;for(let j=0;j<26;j++)trees(cx,x+(rng()-.5)*58,y+(rng()-.5)*42,2+rng()*4.3);}
 cx.restore();landPath();cx.strokeStyle='#e3c891';cx.lineWidth=2.5;cx.setLineDash([7,3]);cx.stroke();cx.setLineDash([]);
 const placed=r.sites.filter(x=>x.point&&inRegion(x.point,r)),sites=[...placed];const counts={};for(const x of placed)counts[x.type]=(counts[x.type]||0)+1;
 const rng2=rand(4242+Math.floor(Math.abs(r.center[0]*234+r.center[1]*456)));
 for(const [type,n] of Object.entries(r.buildings)){let count=Math.min(100,Math.max(0,n-(counts[type]||0)));for(let i=0;i<count;i++){let p=null;if(type==='port'&&r.portPoint)p=r.portPoint;else for(let j=0;j<100;j++){const a=.22+rng2()*.56,b=.2+rng2()*.6,candidate=[minX+a*extentX,minY+b*extentY];if(inRegion(candidate,r)){p=candidate;break;}}if(!p)p=r.center;if(p)sites.push({type,point:p,estimated:true,groupCount:i===count-1?Math.max(1,n-(counts[type]||0)-count+1):1});}}
 const all=[...sites,...r.queue.map(x=>({type:x.building,point:x.point||r.center,progress:Math.max(0,1-(x.until-s.month)/(BUILDINGS[x.building].months+(x.delay||0)))}))];
 cx.save();landPath();cx.clip('evenodd');const center=pj(r.center);cx.lineCap='round';
 for(const x of sites){if(!x.point)continue;const a=pj(x.point);if(x.route){cx.beginPath();cx.moveTo(...pj(x.route[0]));cx.lineTo(...a);cx.lineWidth=x.type==='road'?9:2;cx.strokeStyle=x.type==='road'?'#534439':'#e6cd98';cx.stroke();if(x.type==='road'){cx.lineWidth=5;cx.strokeStyle='#cbb995';cx.stroke()}continue;}cx.strokeStyle=r.buildings.road?'#313e36aa':'#4e664b77';cx.lineWidth=r.buildings.road?6:2;cx.beginPath();cx.moveTo(...center);cx.lineTo(a[0],center[1]);cx.lineTo(...a);cx.stroke();cx.strokeStyle=r.buildings.road?'#c0b79a':'#aab48b88';cx.lineWidth=r.buildings.road?3:1;cx.stroke();}cx.restore();
 for(const q of r.queue)if(q.route&&q.cargo&&s.month<q.started+q.delay){
 const [a,b]=q.route.map(pj),f=(s.month-q.started+.5)/q.delay;
 cx.beginPath();cx.moveTo(...a);cx.lineTo(...b);cx.lineWidth=3;cx.strokeStyle='#eed28a';cx.setLineDash([6,5]);cx.stroke();cx.setLineDash([]);
 const x=a[0]+f*(b[0]-a[0]),y=a[1]+f*(b[1]-a[1]);prism(cx,x,y,11,6,8,'#ce9551');prism(cx,x+9,y+4,5,3,6,'#618995');
}
 const groups=new Map();for(const x of all){if(!x.point)continue;const key=x.point.map(v=>v.toFixed(5)).join(',');let g=groups.get(key);if(!g){g={point:x.point,types:new Map()};groups.set(key,g);}const k=x.type+(x.progress!==undefined?':queue':':built'),old=g.types.get(k);if(old){old.count+=x.groupCount||1;if(x.progress!==undefined)old.progress=Math.min(old.progress,x.progress);}else g.types.set(k,{...x,count:x.groupCount||1});}
 const glyphCount=[...groups.values()].reduce((n,g)=>n+g.types.size,0),z=Math.max(8,Math.min(26,Math.sqrt(w*h/Math.max(20,glyphCount))*.18))*Math.min(1.25,Math.sqrt(view.zoom||1)),hits=[],draws=[];
 for(const g of groups.values()){const [gx,gy]=pj(g.point),items=[...g.types.values()],cols=Math.ceil(Math.sqrt(items.length)),rows=Math.ceil(items.length/cols);for(let i=0;i<items.length;i++){let x=items[i],a=gx+(i%cols-(cols-1)/2)*z*3.35,b=gy+(Math.floor(i/cols)-(rows-1)/2)*z*2.65;draws.push({x,a,b});}}
 draws.sort((a,b)=>a.b-b.b);for(const {x,a,b} of draws){facility(cx,a,b,x.type,z,x.progress);if(x.count>1){const label='×'+x.count;cx.font='bold 11px system-ui';cx.textAlign='center';const len=cx.measureText(label).width+10;cx.fillStyle='#173732e8';cx.fillRect(a-len/2,b+z*.83,len,16);cx.fillStyle='#f7e5bd';cx.fillText(label,a,b+z*.83+12);}hits.push({a,b,x});}
 for(const site of r.sites)for(const v of site.loads||[]){
 const [a,b]=site.route.map(pj),f=(s.month-v.start+.5)/(v.eta-v.start),t=v.out?1-f:f;
 const x=a[0]+t*(b[0]-a[0]),y=a[1]+t*(b[1]-a[1])+(v.out?6:-6);
 cx.beginPath();cx.moveTo(...a);cx.lineTo(...b);cx.strokeStyle=v.out?'#ffd977':'#a8e6ee';cx.lineWidth=2;cx.stroke();
 prism(cx,x,y,10,6,7,v.out?'#e5a147':'#78acc0');prism(cx,x+8,y+4,5,3,5,'#efead0');
 }
 const cap=pj(r.center);cx.fillStyle='#ffedbd';cx.font='600 18px Georgia,serif';cx.textAlign='center';cx.shadowColor='#162f2a';cx.shadowBlur=6;cx.fillText(r.name,cap[0],cap[1]-35);cx.shadowBlur=0;
 if(harbour&&anchor){const [a,b]=pj(anchor),radius=Math.max(38,Math.min(96,sc*Math.max(extentX,extentY)*.095));cx.save();cx.beginPath();cx.arc(a,b,radius,0,Math.PI*2);cx.fillStyle='#dec77b35';cx.fill();cx.lineWidth=2;cx.setLineDash([6,4]);cx.strokeStyle='#f0d6a0';cx.stroke();cx.setLineDash([]);cx.fillStyle='#fff0bd';cx.textAlign='center';cx.font='600 12px system-ui';cx.fillText(t('Портовая зона','Harbour zone'),a,b-radius-9);cx.restore();}
 if(point&&build){const [a,b]=pj(point),v=plan(r,build,point,rotation),[fw,fh]=footprint(build,rotation),ww=fw*sc/111/Math.cos(r.center[1]*Math.PI/180),hh=fh*sc/111;
 cx.strokeStyle=v.error?'#ff7058':'#f7e3a7';cx.lineWidth=3;cx.strokeRect(a-ww/2,b-hh/2,ww,hh);
 if(v.route){cx.beginPath();cx.moveTo(...pj(v.route[0]));cx.lineTo(a,b);cx.setLineDash([8,5]);cx.stroke();cx.setLineDash([]);}cx.globalAlpha=.62;facility(cx,a,b,build,z,0);cx.globalAlpha=1;cx.strokeStyle='#f7e5ba';cx.lineWidth=2;cx.beginPath();cx.arc(a,b,z*1.9,0,Math.PI*2);cx.stroke();}
 cx.textAlign='left';cx.fillStyle='#f3ead3';cx.font='12px system-ui';cx.shadowColor='#182f32';cx.shadowBlur=3;cx.fillText(t('ОКРЕСТНОСТИ · СХЕМА РЕЛЬЕФА','LOCAL ATLAS · SCHEMATIC TERRAIN'),18,27);cx.fillText(t('Колесо: масштаб · перетаскивание: обзор','Wheel: zoom · drag: pan'),18,h-18);cx.shadowBlur=0;
 let tip=document.getElementById('regionTip'),drag=null;el.onpointerdown=e=>{drag={x:e.clientX,y:e.clientY,moved:false,x0:view.x||0,y0:view.y||0};el.setPointerCapture(e.pointerId);};
 el.onpointermove=e=>{const ar=el.getBoundingClientRect(),x=e.clientX-ar.left,y=e.clientY-ar.top;if(drag&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>6){drag.moved=true;return;}const hit=hits.filter(h=>Math.hypot(h.a-x,h.b-y)<z*1.5).at(-1),p=un(x,y);if(tip){tip.hidden=!hit&&!build;if(hit&&!build){const b=BUILDINGS[hit.x.type];tip.textContent=t(b.ru,b.en)+(hit.x.count>1?' ×'+hit.x.count:'')+(hit.x.progress!==undefined?' · '+Math.round(hit.x.progress*100)+'%':'');}else if(build){const q=candidate(p);tip.textContent=q.reason||t('Доступный участок','Available site');}}el.style.cursor=build?(candidate(p).point?'crosshair':'not-allowed'):'grab';};
 el.onpointerup=e=>{const ar=el.getBoundingClientRect(),x=e.clientX-ar.left,y=e.clientY-ar.top;if(drag?.moved){onView({...view,x:drag.x0+e.clientX-drag.x,y:drag.y0+e.clientY-drag.y});drag=null;return;}drag=null;const hit=hits.filter(h=>Math.hypot(h.a-x,h.b-y)<z*1.5).at(-1);if(hit&&!build){onInspect(hit.x);return;}const p=un(x,y);const q=candidate(p);select(q.point||null,q.reason);};
 el.onpointercancel=()=>{drag=null;};el.onmouseleave=()=>{if(tip)tip.hidden=true;};el.onwheel=e=>{e.preventDefault();onView({...view,zoom:Math.max(.75,Math.min(4,(view.zoom||1)*(e.deltaY<0?1.15:1/1.15)))});};
}
