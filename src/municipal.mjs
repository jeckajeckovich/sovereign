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
// Inherited harbours retain the pre-campaign feeder. Player-built ports use
// the same access spur and junction graph as factories.
export function quay(r){
 const built=r.sites.filter(x=>x.type==='port'&&x.route)
 if(!built.length&&!r.buildings.port)return null
 const dock=r.portPoint||r.center
 const options=[]
 if(r.buildings.port>built.length)options.push({path:[r.center,dock],time:distance(r,dock,r.center)/15,cap:Infinity})
 if(built.length){
  const roads=network(r)
  for(const x of built){
   const link=roads.to(x.route[0])
   if(link)options.push({path:[...link.path,x.point],time:link.time+distance(r,...x.route)/8,cap:link.cap})
  }
 }
 const route=options.sort((a,b)=>a.time-b.time)[0]
 if(!route)return null
 return {path:route.path,months:Math.max(1,Math.ceil(route.time)),limit:Math.min(route.cap,(r.buildings.warehouse*200+r.buildings.road*80+50)*r.condition)}
}
export function unload(s,r,g,n){
 ;(r.dockLoads??=[]).push({cargo:{[g]:n},queued:s.month})
}
export function dray(s,r){
 if(!r.dockLoads?.length)return
 const link=quay(r),pending=[]
 let free=Math.max(0,(link?.limit||0)-(r.dispatchUsed||0))
 for(const load of r.dockLoads){
  if(load.path){
   if(load.eta>s.month)pending.push(load)
   else for(const [g,n] of Object.entries(load.cargo))r.stock[g]+=n
   continue
  }
  for(const [g,n] of Object.entries(load.cargo)){
   const moved=Math.min(free,n)
   if(moved>0){
    pending.push({cargo:{[g]:moved},start:s.month,eta:s.month+link.months,path:link.path.slice().reverse()})
    load.cargo[g]-=moved;free-=moved
   }
  }
  if(Object.values(load.cargo).some(v=>v>0))pending.push(load)
 }
 r.dockLoads=pending
 r.dispatchUsed=link?link.limit-free:0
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
