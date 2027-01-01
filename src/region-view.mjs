// Original schematic atlas rendering. Inherited sites are approximate layouts, not cadastral data.
import {inside} from './geography.mjs';
import {BUILDINGS} from './foundation-data.mjs';
const inRegion=(p,r)=>inside(p,r.geometry[0])&&!r.geometry.slice(1).some(ring=>inside(p,ring));
const palette={housing:'#e5d9b1',farm:'#d2b36a',riceFarm:'#a8c96c',garden:'#9db973',port:'#74c0dc',power:'#d9a352',solar:'#7999d2',water:'#81c7e2',school:'#c7b2dc',university:'#c7b2dc',clinic:'#de9183',warehouse:'#a5b6bb',road:'#e1cfb0',office:'#e2d6aa',hotel:'#d7c7e0'};
function rand(seed){return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};}
function shape(ctx,x,y,k,scale,progress){
 const c=palette[k]||'#a8afa8',z=scale;ctx.save();ctx.translate(x,y);ctx.lineWidth=1.3;ctx.strokeStyle='#182d37';ctx.fillStyle=c;
 if(['farm','garden','riceFarm'].includes(k)){ctx.fillRect(-1.4*z,-.85*z,2.8*z,1.7*z);ctx.strokeRect(-1.4*z,-.85*z,2.8*z,1.7*z);ctx.strokeStyle='#647c43';for(let i=-2;i<=2;i++){ctx.beginPath();ctx.moveTo(i*z*.45,-.8*z);ctx.lineTo(i*z*.45,.8*z);ctx.stroke();}}
 else if(k==='housing'){for(const [a,b] of [[-.8,-.4],[.35,-.3],[-.2,.55]]){ctx.fillStyle='#dbd4ba';ctx.fillRect((a-.37)*z,(b-.28)*z,.74*z,.6*z);ctx.beginPath();ctx.moveTo((a-.46)*z,(b-.24)*z);ctx.lineTo(a*z,(b-.72)*z);ctx.lineTo((a+.46)*z,(b-.24)*z);ctx.closePath();ctx.fillStyle='#a35e48';ctx.fill();ctx.stroke();}}
 else if(k==='office'||k==='hotel'){for(const [dx,width,height] of [[-.85,.75,1.65],[.02,.9,2.15],[.85,.66,1.25]]){ctx.fillStyle=k==='hotel'?'#c7accc':'#b9d2d6';ctx.fillRect((dx-width/2)*z,(.78-height)*z,width*z,height*z);ctx.strokeRect((dx-width/2)*z,(.78-height)*z,width*z,height*z);ctx.fillStyle='#345d75';for(let y=.95-height;y<.48;y+=.4){ctx.fillRect((dx-width*.29)*z,y*z,width*.22*z,.2*z);ctx.fillRect((dx+width*.06)*z,y*z,width*.22*z,.2*z);}}}
 else if(k==='port'){ctx.fillRect(-z,-.7*z,2*z,1.4*z);ctx.fillStyle='#244d64';ctx.fillRect(-.6*z,-.35*z,1.2*z,.7*z);ctx.strokeStyle='#8bcce4';ctx.beginPath();ctx.moveTo(-z,.8*z);ctx.lineTo(z,.8*z);ctx.stroke();}
 else if(k==='water'){ctx.beginPath();ctx.arc(0,0,z*.85,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.strokeStyle='#275972';ctx.beginPath();ctx.arc(0,0,z*.45,0,Math.PI*2);ctx.stroke();}
 else if(k==='solar'){ctx.fillRect(-z,-.75*z,2*z,1.5*z);ctx.strokeRect(-z,-.75*z,2*z,1.5*z);ctx.strokeStyle='#273d64';for(let i=-1;i<=1;i++){ctx.beginPath();ctx.moveTo(i*z*.5,-.75*z);ctx.lineTo(i*z*.5,.75*z);ctx.stroke();}}
 else {ctx.fillRect(-z,-.7*z,2*z,1.4*z);ctx.strokeRect(-z,-.7*z,2*z,1.4*z);ctx.fillStyle='#566b72';ctx.fillRect(-.85*z,-.55*z,1.7*z,.35*z);if(k==='clinic'){ctx.fillStyle='#f5e9d8';ctx.fillRect(-.15*z,-.5*z,.3*z,1*z);ctx.fillRect(-.5*z,-.15*z,1*z,.3*z);}else if(k==='power'||!palette[k]){ctx.fillStyle='#5d6a68';ctx.fillRect(.55*z,-1.25*z,.3*z,.7*z);}else{ctx.fillStyle='#293d4a';ctx.fillRect(-.65*z,.08*z,.35*z,.35*z);ctx.fillRect(.3*z,.08*z,.35*z,.35*z);}}
 if(progress!==undefined){ctx.strokeStyle='#f6dd8e';ctx.setLineDash([4,3]);ctx.strokeRect(-1.6*z,-1.45*z,3.2*z,2.9*z);ctx.setLineDash([]);ctx.fillStyle='#10222b';ctx.fillRect(-1.3*z,1.6*z,2.6*z,4);ctx.fillStyle='#e8bd73';ctx.fillRect(-1.3*z,1.6*z,2.6*z*progress,4);}ctx.restore();
}
export function renderRegionMap(el,r,s,point,t,select){
 const rect=el.getBoundingClientRect(),w=rect.width,h=rect.height;if(w<10||h<10)return;
 const d=Math.min(devicePixelRatio||1,2);el.width=Math.round(w*d);el.height=Math.round(h*d);
 const cx=el.getContext('2d');cx.scale(d,d);const points=r.geometry.flat(),xs=points.map(p=>p[0]),ys=points.map(p=>p[1]),minX=Math.min(...xs),maxX=Math.max(...xs),minY=Math.min(...ys),maxY=Math.max(...ys);
 const sc=Math.min((w-76)/Math.max(.001,maxX-minX),(h-88)/Math.max(.001,maxY-minY)),ox=(w-(maxX-minX)*sc)/2,oy=(h-(maxY-minY)*sc)/2;
 const pj=p=>[ox+(p[0]-minX)*sc,oy+(maxY-p[1])*sc],un=(x,y)=>[minX+(x-ox)/sc,maxY-(y-oy)/sc];
 const sea=cx.createLinearGradient(0,0,w,h);sea.addColorStop(0,'#1f4052');sea.addColorStop(1,'#0d2638');cx.fillStyle=sea;cx.fillRect(0,0,w,h);
 const landPath=()=>{cx.beginPath();for(const ring of r.geometry){ring.forEach((p,i)=>i?cx.lineTo(...pj(p)):cx.moveTo(...pj(p)));cx.closePath()}};
 cx.save();landPath();cx.clip('evenodd');cx.fillStyle='#677d5a';cx.fillRect(0,0,w,h);
 const rng=rand(Math.floor(Math.abs(r.center[0]*10003+r.center[1]*23111))+14);
 // Abstract terrain texture generated offline, not elevation survey.
 for(let i=0;i<110;i++){const x=ox+rng()*(maxX-minX)*sc,y=oy+rng()*(maxY-minY)*sc,rr=18+rng()*64;cx.fillStyle=i%3?'#80956533':'#3e61452b';cx.beginPath();cx.ellipse(x,y,rr,rr*.45,rng()*Math.PI,0,Math.PI*2);cx.fill();}
 for(let i=0;i<160;i++){const x=ox+rng()*(maxX-minX)*sc,y=oy+rng()*(maxY-minY)*sc;cx.fillStyle='#34584265';cx.beginPath();cx.moveTo(x,y-4);cx.lineTo(x-3,y+3);cx.lineTo(x+3,y+3);cx.closePath();cx.fill();}
 cx.restore();landPath();cx.strokeStyle='#d8be8e';cx.lineWidth=2.4;cx.stroke();
 const placed=r.sites.filter(x=>x.point&&inRegion(x.point,r)),sites=[...placed];const counts={};for(const x of placed)counts[x.type]=(counts[x.type]||0)+1;
 const rng2=rand(4242+Math.floor(Math.abs(r.center[0]*234+r.center[1]*456)));
 for(const [type,n] of Object.entries(r.buildings)){let count=Math.min(80,Math.max(0,n-(counts[type]||0)));for(let i=0;i<count;i++){
  let p=null;if(type==='port'&&r.portPoint)p=r.portPoint;else for(let j=0;j<80;j++){const candidate=[minX+rng2()*(maxX-minX),minY+rng2()*(maxY-minY)];if(inRegion(candidate,r)){p=candidate;break;}}if(p)sites.push({type,point:p,estimated:true});}}
 const all=[...sites,...r.queue.map(x=>({type:x.building,point:x.point||r.center,progress:Math.max(0,1-(x.until-s.month)/BUILDINGS[x.building].months)}))];
 // Connections are schematic; road hubs make actual transport capacity in the engine.
 cx.save();landPath();cx.clip('evenodd');const center=pj(r.center);cx.strokeStyle=r.buildings.road?'#d2bd90aa':'#c0c8a04c';cx.lineWidth=r.buildings.road?2:1;cx.setLineDash(r.buildings.road?[]:[3,5]);for(const x of sites){const a=pj(x.point);cx.beginPath();cx.moveTo(...center);cx.lineTo(a[0],center[1]);cx.lineTo(...a);cx.stroke();}cx.restore();
 // Automated investments often share a model coordinate. Draw an explicit aggregate,
 // not dozens of hidden icons or invented surveyed streets. Preserve manual coordinates.
 const groups=new Map();
 for(const x of all){if(!x.point)continue;const key=x.point.map(v=>v.toFixed(5)).join(',');let g=groups.get(key);if(!g){g={point:x.point,types:new Map()};groups.set(key,g);}const k=x.type+(x.progress!==undefined?':queue':':built'),old=g.types.get(k);if(old){old.count++;if(x.progress!==undefined)old.progress=Math.min(old.progress,x.progress);}else g.types.set(k,{...x,count:1});}
 const glyphCount=[...groups.values()].reduce((n,g)=>n+g.types.size,0);
 const z=Math.max(5,Math.min(15,Math.sqrt(w*h/Math.max(15,glyphCount))*.17)),hits=[];
 for(const g of groups.values()){const [gx,gy]=pj(g.point),items=[...g.types.values()],cols=Math.ceil(Math.sqrt(items.length)),rows=Math.ceil(items.length/cols);
  if(items.length>1){cx.fillStyle='#243d43bb';cx.strokeStyle='#d6c49e66';cx.fillRect(gx-cols*z*1.9-5,gy-rows*z*1.9-5,cols*z*3.8+10,rows*z*3.8+10);cx.strokeRect(gx-cols*z*1.9-5,gy-rows*z*1.9-5,cols*z*3.8+10,rows*z*3.8+10);}
  for(let i=0;i<items.length;i++){const x=items[i],a=gx+(i%cols-(cols-1)/2)*z*3.8,b=gy+(Math.floor(i/cols)-(rows-1)/2)*z*3.8;
   shape(cx,a,b,x.type,z,x.progress);
   if(x.count>1){const label='×'+x.count;cx.font='bold 11px system-ui';cx.textAlign='center';const len=cx.measureText(label).width+8;cx.fillStyle='#122b39';cx.fillRect(a-len/2,b+z*.85,len,15);cx.strokeStyle='#c6b591';cx.strokeRect(a-len/2,b+z*.85,len,15);cx.fillStyle='#f5e7c3';cx.fillText(label,a,b+z*.85+11);}
   hits.push({a,b,x});
  }
 }
 const cap=pj(r.center);cx.fillStyle='#f3e0b9';cx.font='600 17px Georgia,serif';cx.textAlign='center';cx.shadowColor='#142333';cx.shadowBlur=5;cx.fillText((s.nation.capital===r.id?'★ ':'')+r.name,cap[0],cap[1]-24);cx.shadowBlur=0;
 if(point){const [a,b]=pj(point);cx.strokeStyle='#fff3c3';cx.lineWidth=2;cx.beginPath();cx.arc(a,b,13,0,Math.PI*2);cx.stroke();cx.moveTo(a-18,b);cx.lineTo(a+18,b);cx.moveTo(a,b-18);cx.lineTo(a,b+18);cx.stroke();}
 cx.textAlign='left';cx.fillStyle='#d6e1dd';cx.font='12px system-ui';cx.fillText(t('СХЕМА РЕГИОНА · модельное размещение','REGIONAL ATLAS · modeled placement'),18,26);
 cx.fillText(t('Клик по суше — строительство · ×N — группа объектов','Click land to build · ×N marks grouped facilities'),18,h-18);
 let tip=document.getElementById('regionTip');el.onmousemove=e=>{const ar=el.getBoundingClientRect(),x=e.clientX-ar.left,y=e.clientY-ar.top;const hit=hits.filter(h=>Math.hypot(h.a-x,h.b-y)<z*1.5).at(-1);if(tip){tip.hidden=!hit;if(hit){const b=BUILDINGS[hit.x.type];tip.textContent=t(b.ru,b.en)+(hit.x.count>1?' ×'+hit.x.count:'')+(hit.x.progress!==undefined?' · '+Math.round(hit.x.progress*100)+'%':hit.x.estimated?t(' · схема',' · inferred'):'');}}};
 el.onmouseleave=()=>{if(tip)tip.hidden=true;};el.onclick=e=>{const ar=el.getBoundingClientRect(),p=un(e.clientX-ar.left,e.clientY-ar.top);if(inRegion(p,r))select(p);else select(null);};
}
