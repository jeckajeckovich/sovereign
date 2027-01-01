import {inside} from './geo-core.mjs';
export const distance=(r,a,b)=>111*Math.hypot((a[0]-b[0])*Math.cos(r.center[1]*Math.PI/180),a[1]-b[1]);
export function footprint(k,rot=0){
 const farm=['farm','garden','riceFarm'].includes(k),w=farm?2:.3,h=farm?1:.2;
 return rot%2?[h,w]:[w,h];
}
export const onLand=(r,p)=>inside(p,r.geometry[0])&&!r.geometry.slice(1).some(g=>inside(p,g));
export function plan(r,k,p,rot=0){
 if(!Array.isArray(p)||p.length!==2||!p.every(Number.isFinite)||!onLand(r,p))return {error:'outside'};
 const [w,h]=footprint(k,rot),cos=Math.max(.01,Math.cos(r.center[1]*Math.PI/180));
 for(const i of [-1,0,1])for(const j of [-1,0,1])if(!onLand(r,[p[0]+i*w/222/cos,p[1]+j*h/222]))return {error:'outside'};
 for(const x of [...r.queue,...r.sites])if(x.point){
 const [a,b]=footprint(x.type||x.building,x.rot);
 if(222*cos*Math.abs(x.point[0]-p[0])<a+w&&222*Math.abs(x.point[1]-p[1])<b+h)return {error:'occupied'};
 }
 const straight=(a,b)=>Array.from({length:33},(_,i)=>[a[0]+(b[0]-a[0])*i/32,a[1]+(b[1]-a[1])*i/32]).every(q=>onLand(r,q));
 const origins=[{point:r.center,length:0},...r.sites.filter(x=>x.type==='road'&&x.route)];
 const routes=origins.filter(x=>straight(x.point,p)).map(x=>{const gap=distance(r,x.point,p),length=(x.length||0)+gap;return {route:[x.point,p],gap,length,delay:Math.ceil((x.length||0)/30+gap/6),cost:Math.ceil(gap*(k==='road'?1100:150)+(x.length||0)*30)}});
 return routes.sort((a,b)=>a.cost-b.cost)[0]||{error:'crossing'};
}
