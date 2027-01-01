import {inside} from './geo-core.mjs';
export const distance=(r,a,b)=>111*Math.hypot((a[0]-b[0])*Math.cos(r.center[1]*Math.PI/180),a[1]-b[1]);
export function footprint(k,rot=0){
 const farm=['farm','garden','riceFarm'].includes(k),w=farm?2:.3,h=farm?1:.2;
 return rot%2?[h,w]:[w,h];
}
export const onLand=(r,p)=>inside(p,r.geometry[0])&&!r.geometry.slice(1).some(g=>inside(p,g));
export function plan(r,k,p,rot=0,lot=null){
 if(!Array.isArray(p)||p.length!==2||!p.every(Number.isFinite)||!onLand(r,p))return {error:'outside'};
 const [w,h]=footprint(k,rot),cos=Math.max(.01,Math.cos(r.center[1]*Math.PI/180));
 for(const i of [-1,0,1])for(const j of [-1,0,1])if(!onLand(r,[p[0]+i*w/222/cos,p[1]+j*h/222]))return {error:'outside'};
 for(const x of [...r.queue,...r.sites,...(r.zones||[]).filter(z=>z.id!==lot)])if(x.point){
 const [a,b]=footprint(x.type||x.building,x.rot);
 if(222*cos*Math.abs(x.point[0]-p[0])<a+w&&222*Math.abs(x.point[1]-p[1])<b+h)return {error:'occupied'};
 }
 const straight=(a,b)=>Array.from({length:33},(_,i)=>[a[0]+(b[0]-a[0])*i/32,a[1]+(b[1]-a[1])*i/32]).every(q=>onLand(r,q));
 const origins=network(r).nodes;
 const routes=origins.filter(x=>k==='bridge'?distance(r,x.point,p)<5&&!straight(x.point,p):straight(x.point,p)).map(x=>{const gap=distance(r,x.point,p),length=(x.length||0)+gap;return {path:[...x.path,p],route:[x.point,p],gap,length,delay:Math.ceil(x.time+gap/6),cost:Math.ceil(gap*(k==='road'?1100:150)+(x.length||0)*30)}});
 return routes.sort((a,b)=>a.cost-b.cost)[0]||{error:'crossing'};
}

// Split completed links at geometric junctions, then route by expected travel time.
// The regional depot is the root. A spur does not create a second source of goods.
export function network(r,origin=r.center,byLength=false){
 const links=r.sites.filter(x=>['road','bridge'].includes(x.type)&&x.route&&!x.closed).map(x=>({...x,t:[0,1]}));
 const key=p=>p.map(n=>n.toFixed(8)).join(',');
 const graph=new Map(),diff=(a,b)=>a.map((n,i)=>n-b[i]),cross=(a,b)=>a[0]*b[1]-a[1]*b[0];
 const edge=(a,b,road)=>{
  const k=key(a);if(!graph.has(k))graph.set(k,[]);
  const length=distance(r,a,b);
  graph.get(k).push({b,length,time:length/(road.paved?30:12),cap:road.paved?220:105});
 };
 links.forEach(({route:[a,b],t},i)=>{
  const ab=diff(b,a);
  for(const other of links.slice(i+1)){
   const [c,d]=other.route,cd=diff(d,c),den=cross(ab,cd);if(Math.abs(den)<1e-13)continue;
   const ca=diff(c,a),u=cross(ca,cd)/den,v=cross(ca,ab)/den;
   if(u>=0&&u<=1&&v>=0&&v<=1){t.push(u);other.t.push(v)}
  }
 });
 for(const link of links){
  const [a,b]=link.route;let prev=a;
  for(const t of link.t.sort((x,y)=>x-y)){
   const p=a.map((n,i)=>n+t*(b[i]-n));
   if(key(prev)!==key(p)){edge(prev,p,link);edge(p,prev,link)}prev=p
  }
 }
 const start={point:origin,length:0,time:0,cap:Infinity,path:[origin]};
 const best=new Map([[key(origin),start]]),open=[start];
 while(open.length){
  const u=open.sort((a,b)=>b.time-a.time).pop();
  if(u!==best.get(key(u.point)))continue;
  for(const e of graph.get(key(u.point))||[]){
   const k=key(e.b),time=u.time+(byLength?e.length:e.time);
   if(best.has(k)&&best.get(k).time<=time)continue;
   const next={point:e.b,time,length:u.length+e.length,cap:Math.min(u.cap,e.cap),path:[...u.path,e.b]};
   best.set(k,next);open.push(next)
  }
 }
 return {nodes:[...best.values()],to:p=>best.get(key(p))}
}
