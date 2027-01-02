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
// Utility mains follow road rights of way. The final spur belongs to the lot.
// A snapshot is scoped to one simulation step or one map refresh. Never
// retain a graph on the serialised region or reuse it after construction.
export function serviceGrid(r,roads=network(r)){
 const points=new Map(),plants={}
 for(const k of Object.keys(utilities))plants[k]=[]
 const counts={}
 for(const site of r.sites){
  if(site.point)points.set(site.point,site)
  counts[site.type]=(counts[site.type]||0)+1
  if(!site.closed&&!site.blocked)for(const [k,u] of Object.entries(utilities))
   if(u.supply.includes(site.type))plants[k].push(site)
 }
 for(const [key,u] of Object.entries(utilities))for(const k of u.supply){
  const n=r.buildings[k]-(counts[k]||0)
  if(n>0)plants[key].push({point:r.center,n})
 }
 return {points,plants,roads,routes:new Map()}
}
export function service(r,key,point,cache=serviceGrid(r)){
 const {radius}=utilities[key]
 const spur=x=>x?.route&&!['road','bridge'].includes(x.type)?x.route[0]:x?.point||r.center
 const site=cache.points.get(point)||(point===r.center?null:r.sites.find(x=>x.point&&distance(r,x.point,point)<.0001))
 const end=site?spur(site):r.center
 const plants=cache.plants[key]
 let length=Infinity,count=0
 for(const plant of plants){
  const from=spur(plant)
  if(!cache.roads.to(from))continue
  const id=from.join(',')
  if(!cache.routes.has(id))cache.routes.set(id,network(r,from,true))
  const link=cache.routes.get(id).to(end)
  if(!link)continue
  const km=plant===site?0:distance(r,plant.point,from)+link.length+distance(r,end,point)
  length=Math.min(length,km)
  if(km<=radius)count+=plant.n||1
 }
 const capacity=key==='water'?r.waterCoverage:key==='power'?r.last.powerCoverage:
  Math.min(1,count*(key==='sewer'?4000:5000)/Math.max(1,r.people))*r.condition
 return {length,radius,count,value:count?(capacity??0):0,reason:!plants.length?'source':!Number.isFinite(length)?'link':!count?'range':capacity<.999?'capacity':''}
}
export const coverage=(r,key,p,grid)=>service(r,key,p,grid).value

// Inherited installations are on the central grid. A built plant only
// contributes once its feeder reaches the distribution hub.
export function connectedPlants(r,type,roads){
 let active=r.buildings[type]||0
 for(const site of r.sites){
  if(site.type!==type||!site.route)continue
  site.blocked=!!site.closed||!roads.to(site.route[0])
  if(site.blocked)active--
 }
 return Math.max(0,active)
}

// Each request is a target inventory, not an additional order.
export function supplyRequest(wants,k,qty,priority){
 if(qty<=.1)return
 const order=wants.find(x=>x.k===k)
 if(!order)wants.push({k,qty,priority})
 else{
  order.qty=Math.max(order.qty,qty)
  order.priority=Math.max(order.priority,priority)
 }
}

// Search connected road nodes first, using the exact same validation as manual placement.
export function delegatedPlot(r,k){
 const coast=k==='port'||k==='fishery'
 if(coast&&!r.portPoint)return null
 const nodes=network(r).nodes
 const cos=Math.max(.01,Math.cos(r.center[1]*Math.PI/180))
 const offset=(r.sites.length+r.queue.length)%nodes.length
 // A repeated spiral can miss infill lots permanently when the queue stalls.
 // After the fast pass, sample the parcel bounds on a low-discrepancy sequence.
 const outline=r.geometry[0],xs=outline.map(p=>p[0]),ys=outline.map(p=>p[1])
 const west=Math.min(...xs),south=Math.min(...ys),width=Math.max(...xs)-west,height=Math.max(...ys)-south
 for(let i=0;i<(coast?640:1280);i++){
  if(i>=640){
   const n=i+offset+r.sites.length
   const point=[west+width*((n*.754877666)%1),south+height*((n*.569840291)%1)]
   if(!plan(r,k,point).error)return point
   continue
  }
  const origin=nodes[(offset+i)%nodes.length].point
  const radius=.42*Math.sqrt(i+1)
  const point=coast?r.portPoint.map((v,j)=>v+(r.center[j]-v)*i/1200):
   [origin[0]+radius*Math.sin(i*2.4)/(111*cos),origin[1]+radius*Math.cos(i*2.4)/111]
  if(!plan(r,k,point).error)return point
 }
 return null
}
