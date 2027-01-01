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
export function processSites(s,r,k,b,rate,reserve){
 let made=0,used=0,count=0;
 for(const x of r.sites){
  if(x.type!==k||!x.route)continue;
  count++;x.bin??={};x.loads??=[];x.output=0;
  const months=Math.max(1,Math.ceil(x.length/8)),max=100+25*r.buildings.road;
  const ship=(cargo,out)=>{if(Object.values(cargo).some(v=>v>0))x.loads.push({cargo,out,start:s.month,eta:s.month+months})};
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
