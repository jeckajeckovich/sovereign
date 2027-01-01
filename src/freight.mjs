import {distance,plan} from './district.mjs';
// Local depots and loads remain inside the world material ledger.
import {BUILDINGS,GOODS} from './foundation-data.mjs';
import {take,add} from './living-world.mjs';
export const stores=r=>r.sites.flatMap(x=>[x.bin,...(x.loads||[]).map(v=>v.cargo)].filter(Boolean));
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
export function processSites(s,r,k,b,rate,reserve,roads){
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
  let n=Math.min(rate,max/Object.values(b.recipe.out).reduce((a,v)=>a+v,0));
  for(const [g,q] of Object.entries(b.recipe.in))n=Math.min(n,(x.bin[g]||0)/q);
  const cargo={};
  if(n>0){
   for(const [g,q] of Object.entries(b.recipe.in)){let v=take(s,x.bin,g,n*q);used+=v*GOODS[g].price;r.last.used[g]+=v}
   for(const [g,q] of Object.entries(b.recipe.out)){cargo[g]=0;add(s,cargo,g,n*q);made+=n*q*GOODS[g].price;r.last.production[g]+=n*q;x.output+=n*q}
   ship(cargo,true);
  }
  const batch={},inputs=Object.entries(b.recipe.in);
  let scale=Math.min(b.recipe.rate,max/inputs.reduce((a,[,q])=>a+q,0));
  for(const [g,q] of inputs){
   const incoming=x.loads.reduce((a,v)=>a+(v.out?0:v.cargo[g]||0),0);
   scale=Math.min(scale,Math.max(0,r.stock[g]-reserve(g))/q,Math.max(0,(months+1)*b.recipe.rate-(incoming+(x.bin[g]||0))/q));
  }
  if(scale>0){for(const [g,q] of inputs){batch[g]=Math.min(r.stock[g],q*scale);r.stock[g]-=batch[g]}ship(batch,false)}
 }
 return {made,used,count};
}

// Materialise legacy recipe counts as depots. No new goods, roads or jobs.
// Non-spatial facilities share the old town depot if space runs out.
export function spatialise(r,occupied=false){
 const remaining={...r.buildings};
 for(const x of r.sites)if(x.route)remaining[x.type]--;
 let slot=0;
 for(const [type,b] of Object.entries(BUILDINGS)){
  if(!b.recipe)continue;
  for(let j=0;j<remaining[type];j++){
   const site=r.sites.find(x=>x.type===type&&!x.route)||{type,built:0};
   let proposal,point;
   for(let attempt=0;attempt<12;attempt++){
    const angle=++slot*2.39996,rad=Math.sqrt(slot)*.62;
    point=[r.center[0]+Math.cos(angle)*rad/111,r.center[1]+Math.sin(angle)*rad/111];
    proposal=plan(r,type,point);
    if(!proposal.error)break
   }
   if(proposal.error){point=r.center;proposal={route:[point,point],length:0}}
   Object.assign(site,{point,route:proposal.route,length:proposal.length,estimated:true,loads:[],bin:{}});
   if(occupied){
    const inputs=Object.entries(b.recipe.in).filter(([g])=>g!=="wheat"&&g!=="rice");
    const batch=Math.min(b.recipe.rate,...inputs.map(([g,q])=>r.stock[g]/q));
    for(const [g,q] of inputs){const amount=Math.min(r.stock[g],batch*q);r.stock[g]-=amount;site.bin[g]=amount}
   }
   if(!r.sites.includes(site))r.sites.push(site)
  }
 }
}
