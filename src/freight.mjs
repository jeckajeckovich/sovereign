import {coverage} from './municipal.mjs';
import {distance,plan} from './district.mjs';
// Local depots and loads remain inside the world material ledger.
import {BUILDINGS,GOODS} from './foundation-data.mjs';
import {take,add} from './living-world.mjs';
export const stores=r=>(r.dockLoads||[]).map(v=>v.cargo).concat(r.sites.flatMap(x=>[x.bin,...(x.loads||[]).map(v=>v.cargo)].filter(Boolean)));
export function receive(s,r){
 for(const x of r.sites){
  if(!x.loads)continue;
  x.loads=x.loads.filter(v=>{
   for(const k in v.cargo)take(s,v.cargo,k,v.cargo[k]*GOODS[k].spoil*.35);
   if(v.eta>s.month)return true;
   const dest=v.out?r.stock:x.bin;
   for(const [k,n] of Object.entries(v.cargo))dest[k]=(dest[k]||0)+n;
   return false;
  });
  for(const k in x.bin)take(s,x.bin,k,x.bin[k]*GOODS[k].spoil*.35);
 }
}
export function processSites(s,r,k,b,rate,reserve,roads,grid){
 let made=0,used=0,count=0;
 for(const x of r.sites){
  if(x.type!==k||!x.route)continue;
  count++;x.bin??={};x.loads??=[];x.output=0;
  const link=roads.to(x.route[0]);
  x.blocked=!link;
  if(!link)continue;
  const gap=distance(r,...x.route);
  const months=Math.max(1,Math.ceil(link.time+gap/8)),max=Math.min(link.cap,100+25*r.buildings.road)*r.condition;
  const path=[...link.path,x.point];
  const ship=(cargo,out)=>{if(Object.values(cargo).some(v=>v>0))x.loads.push({cargo,out,path,start:s.month,eta:s.month+months})};
  const localUtility=Math.min(coverage(r,'power',x.point,grid),coverage(r,'water',x.point,grid));
  x.utility=localUtility;
  let n=Math.min(rate*(localUtility>0?1:0),max/Object.values(b.recipe.out).reduce((a,v)=>a+v,0));
  for(const [g,q] of Object.entries(b.recipe.in))n=Math.min(n,(x.bin[g]||0)/q);
  const cargo={};
  if(n>0){
   for(const [g,q] of Object.entries(b.recipe.in)){let v=take(s,x.bin,g,n*q);used+=v*GOODS[g].price;r.last.used[g]+=v}
   for(const [g,q] of Object.entries(b.recipe.out)){cargo[g]=0;add(s,cargo,g,n*q);made+=n*q*GOODS[g].price;r.last.production[g]+=n*q;x.output+=n*q}
   ship(cargo,true);
  }
  const batch={},inputs=Object.entries(b.recipe.in);
  // Different spoilage rates break fixed recipe ratios in transit.
  // Refill the missing ingredient even when another bin is full.
  const buffered={}
  let target=(months+1)*b.recipe.rate
  for(const [g,q] of inputs){
   buffered[g]=(x.bin[g]||0)+x.loads.reduce((a,v)=>a+(v.out?0:v.cargo[g]||0),0)
   target=Math.min(target,(buffered[g]+Math.max(0,r.stock[g]-reserve(g)))/q)
  }
  let total=0
  for(const [g,q] of inputs){
   const need=Math.min(Math.max(0,target*q-buffered[g]),q*b.recipe.rate)
   if(need>1e-9){batch[g]=need;total+=need}
  }
  if(total>0&&max>0){
   for(const g in batch){
    batch[g]=Math.min(r.stock[g],batch[g]*Math.min(1,max/total))
    r.stock[g]-=batch[g]
   }
   ship(batch,false)
  }
 }
 return {made,used,count};
}

// Materialise legacy recipe counts as depots. No new goods, roads or jobs.
// Non-spatial facilities share the old town depot if space runs out.
export function spatialise(r,occupied=false){
 const remaining={...r.buildings};
 for(const x of r.sites)if(x.route)remaining[x.type]--;
 let slot=0;
 const extent=Math.max(...r.geometry[0].map(p=>Math.max(Math.abs(p[0]-r.center[0]),Math.abs(p[1]-r.center[1]))));
 const stride=Math.max(.012,extent*.108);
 for(const [type,b] of Object.entries(BUILDINGS)){
  if(!b.recipe&&!['forestry','quarry','mine','coalMine','oilfield','copperMine','farm','garden','riceFarm','fishery'].includes(type))continue;
  for(let j=0;j<remaining[type];j++){
   const site=r.sites.find(x=>x.type===type&&!x.route)||{type,built:0};
   let proposal,point;
   for(let attempt=0;attempt<12;attempt++){
    const angle=++slot*2.39996,rad=Math.sqrt(slot)*stride*111;
    point=[r.center[0]+Math.cos(angle)*rad/111,r.center[1]+Math.sin(angle)*rad/111];
    proposal=plan(r,type,point);
    if(!proposal.error)break
   }
   if(proposal.error){point=r.center;proposal={route:[point,point],length:0}}
   Object.assign(site,{point,route:proposal.route,length:proposal.length,estimated:true,loads:[],bin:{}});
   if(occupied&&b.recipe){
    const inputs=Object.entries(b.recipe.in).filter(([g])=>g!=="wheat"&&g!=="rice");
    const batch=Math.min(b.recipe.rate,...inputs.map(([g,q])=>r.stock[g]/q));
    for(const [g,q] of inputs){const amount=Math.min(r.stock[g],batch*q);r.stock[g]-=amount;site.bin[g]=amount}
   }
   if(!r.sites.includes(site))r.sites.push(site)
  }
 }
}

// Harvests and raw materials wait at the producer until a carrier departs.
export function collectRaw(s,r,roads,k,good,total){
 const sites=r.sites.filter(x=>x.type===k&&x.route);
 if(!sites.length)return false;
 for(const x of sites){
  x.bin??={};x.loads??=[];
  const n=total/sites.length;
  x.bin[good]??=0;add(s,x.bin,good,n);x.output=n;
  const link=roads.to(x.route[0]);x.blocked=!link;if(!link)continue;
  const moved=Math.min(x.bin[good],link.cap,180*r.condition);
  if(moved>0){
   x.bin[good]-=moved;
   x.loads.push({cargo:{[good]:moved},out:true,path:[...link.path,x.point],start:s.month,eta:s.month+Math.max(1,Math.ceil(link.time+distance(r,...x.route)/8))})
  }
 }
 return true
}
