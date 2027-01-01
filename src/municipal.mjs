import {distance,plan,network} from './district.mjs'
import {BUILDINGS as B} from './foundation-data.mjs'
export const zones={housing:'housing',office:'office',sawmill:'sawmill'}
export function develop(s,r,m,apply){
 if(!r.zones?.length||s.month%3||s.nation.economicModel==='state')return
 const roads=network(r)
 for(const lot of r.zones){
  const k=lot.type,b=B[k],point=lot.point
  const demand=k==='housing'?r.people>.8*m.housing:
    k==='office'?r.last.sales>0&&r.people>1800*(r.buildings.office+1):
    r.stock.timber>=b.recipe.in.timber&&r.stock.boards<Math.max(200,r.people*.1)
  lot.wait=!demand?'demand':m.workers-r.employment<b.jobs?'workers':
   r.waterCoverage<.85||r.last.powerCoverage<.8?'utilities':
   !roads.nodes.some(n=>distance(r,n.point,point)<2)?'road':
   r.cash<b.cost+r.last.wages*3?'capital':
   Object.entries(b.materials).some(([g,n])=>r.stock[g]<n)?'materials':''
  if(lot.wait)continue
  const result=apply(s,{type:'build',private:true,region:r.id,point,building:k,rot:lot.rot,lot:lot.id})
  if(result.ok){r.zones.splice(r.zones.indexOf(lot),1);break}
  lot.wait='site'
 }
}
export function zone(s,r,a){
 if(!r||!Object.hasOwn(zones,a.building)||(r.zones?.length||0)>=128)return false
 const rot=+(a.rot===1)
 if(plan(r,a.building,a.point,rot).error)return false
 ;(r.zones??=[]).push({id:s.next++,type:a.building,point:a.point.slice(),rot,wait:'review'})
 return true
}
export function unload(s,r,g,n){
 const dock=r.portPoint||r.center
 ;(r.dockLoads??=[]).push({cargo:{[g]:n},start:s.month,eta:s.month+1+Math.floor(distance(r,dock,r.center)/15),path:[dock,r.center]})
}
export function dray(s,r){
 let capacity=(r.buildings.warehouse*200+r.buildings.road*80+50)*r.condition
 r.dockLoads=(r.dockLoads||[]).filter(load=>{
  if(load.eta>s.month)return true
  for(const g in load.cargo){
   const moved=Math.min(capacity,load.cargo[g]);load.cargo[g]-=moved;r.stock[g]+=moved;capacity-=moved
  }
  if(Object.values(load.cargo).some(v=>v>0)){load.eta++;return true}
  return false
 })
}

export const utilities={
 water:{supply:['water'],radius:6},power:{supply:['solar','power'],radius:10},
 sewer:{supply:['treatment'],radius:6},waste:{supply:['recycling'],radius:9}
}
export function coverage(r,key,point){
 const {supply,radius}=utilities[key]
 const plants=r.sites.filter(v=>supply.includes(v.type)&&!v.blocked)
 const inherited=supply.some(k=>r.buildings[k]>r.sites.filter(v=>v.type===k).length)
 const range=Math.min(inherited?distance(r,point,r.center):Infinity,...plants.map(v=>distance(r,point,v.point)))
 const load=key==='sewer'?r.buildings.treatment*4000:key==='waste'?r.buildings.recycling*5000:Infinity
 const capacity=key==='water'?r.waterCoverage:key==='power'?r.last.powerCoverage:Math.min(1,load/Math.max(1,r.people))*r.condition
 return range<=radius?(capacity??0):0
}
