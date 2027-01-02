import test from 'node:test'
import assert from 'node:assert/strict'
import {network} from '../src/district.mjs'
import {createGame,tick,act,audit,restore,serialize} from '../src/living.mjs'
import {previewParcel} from '../src/geography.mjs'
const make=()=>createGame({parcel:previewParcel(147.1,-43.1,30,30,'AUS'),seed:1,capital:5e6})
test('seasonal idle capacity does not trigger departures with funded jobs and necessities',()=>{
 const s=make(),r=s.regions[0]
 tick(s,6)
 assert.ok(r.employment<200)
 assert.equal(r.last.populationChange.emigration,0)
 assert.equal(r.last.migrationFactors.vacancies,0)
 assert.equal(r.last.migrationFactors.unpaidShare,0)
 tick(s,60)
 assert.ok(r.demography.emigrants>0)
 assert.ok(audit(s).relative<1e-8)
})
test('crossroads split links and closing roads routes around a detour or disconnects',()=>{
 const center=[0,0],a=[.1,0],b=[0,.1],c=[.1,.1]
 const r={center,sites:[[center,a],[center,b],[b,c],[c,a],[[.05,-.1],[.05,.05]]].map(route=>({type:'road',route}))}
 const fast=network(r).to(a)
 assert.equal(fast.path.length,3)
 assert.ok(network(r).to([.05,-.1]))
 r.sites[0].closed=true
 assert.ok(network(r).to(a).time>fast.time)
 r.sites[1].closed=true
 assert.equal(network(r).to(a),undefined)
})
test('a closed feeder prevents new sawmill loads, reopening restores them without duplicating stock',()=>{
 const s=make(),r=s.regions[0]
 for(const [building,offset] of [['road',.03],['sawmill',.04]]){
  assert.ok(act(s,{type:'build',building,point:[r.center[0]+offset,r.center[1]]}).ok)
  tick(s,r.queue[0].until-s.month)
 }
 const index=r.sites.findIndex(x=>x.type==='road'),x=r.sites.find(x=>x.type==='sawmill'&&!x.estimated)
 assert.ok(act(s,{type:'roadStatus',index,pave:true}).ok)
 assert.ok(act(s,{type:'roadStatus',index}).ok)
 tick(s,5);assert.ok(x.blocked);assert.equal(x.loads.length,0)
 assert.ok(act(s,{type:'roadStatus',index}).ok)
 tick(s);assert.ok(x.loads.some(v=>v.path.length===3))
 assert.ok(audit(restore(serialize(s))).relative<1e-8)
})
test('quarterly zoning consumes capital and materials and rejects an occupied parcel',()=>{
 const s=make(),r=s.regions[0],point=[r.center[0]+.01,r.center[1]]
 const order={type:'zone',point,building:'office'}
 assert.ok(act(s,order).ok);assert.equal(act(s,order).ok,false)
 assert.equal(act(s,{type:'build',building:'housing',point}).ok,false)
 tick(s,2);assert.equal(r.queue.length,0);tick(s)
 const x=r.queue.find(q=>q.private)
 assert.ok(x.cargo.equipment>0);assert.equal(r.zones.length,0)
 tick(s,x.until-s.month);assert.equal(r.privateBuildings.office,1)
 assert.ok(audit(s).relative<1e-8)
})
test('sea import cannot be spent before inland delivery, even after restore',()=>{
 const s=make(),r=s.regions[0]
 assert.ok(act(s,{type:'send',from:'AUS',to:r.id,region:r.id,qty:40,good:'steel',transport:'sea',charter:true}).ok)
 const sh=s.shipments[0];assert.ok(sh.sea)
 tick(s,sh.eta)
 assert.ok(r.dockLoads[0].cargo.steel>0)
 const copy=restore(serialize(s));tick(copy,r.dockLoads[0].eta-s.month)
 assert.equal(copy.regions[0].dockLoads.length,0);assert.ok(audit(copy).relative<1e-8)
})
test('harvest leaves a local depot as freight and balances after reload',()=>{
 const s=make(),r=s.regions[0]
 tick(s,2)
 assert.ok(r.sites.some(q=>q.type==='farm'&&q.loads.some(l=>l.cargo.wheat>0)))
 const copy=restore(serialize(s));tick(copy,24);assert.ok(audit(copy).relative<1e-8)
})
test('completed treatment changes real coverage, demolition removes it',async()=>{
 const {coverage}=await import('../src/municipal.mjs')
 const s=make(),r=s.regions[0]
 assert.equal(coverage(r,'sewer',r.center),0)
 assert.ok(act(s,{type:'build',building:'treatment',point:r.center}).ok)
 tick(s,r.queue[0].until)
 assert.ok(coverage(r,'sewer',r.center)>0)
 assert.equal(coverage(r,'sewer',[r.center[0]+.2,r.center[1]]),0)
 const index=r.sites.findIndex(v=>v.type==='treatment')
 assert.ok(act(s,{type:'demolish',index}).ok)
 assert.equal(coverage(r,'sewer',r.center),0)
 assert.ok(audit(s).relative<1e-8)
})
test('road crossing water requires a bridge and both banks in territory',async()=>{
 const {plan}=await import('../src/district.mjs')
 const r={center:[0,0],geometry:[[[-.1,-.1],[.1,-.1],[.1,.1],[-.1,.1]],[[.01,-.03],[.02,-.03],[.02,.03],[.01,.03]]],queue:[],sites:[]}
 assert.equal(plan(r,'road',[.03,0]).error,'crossing')
 assert.equal(plan(r,'bridge',[.03,0]).error,undefined)
 assert.equal(plan(r,'bridge',[.015,0]).error,'outside')
})
test('export load is reserved once and travels inland before the maritime leg',()=>{
 const s=make(),r=s.regions[0],initial=r.stock.boards
 assert.ok(act(s,{type:'send',from:r.id,region:r.id,to:'AUS',good:'boards',qty:10,transport:'sea',charter:true}).ok)
 const sh=s.shipments.at(-1)
 assert.equal(sh.landLeg.eta,sh.depart);assert.ok(sh.depart>s.month&&sh.eta>sh.depart)
 assert.equal(r.stock.boards,initial-10);assert.equal(sh.qty,10)
 const copy=restore(serialize(s));tick(copy,sh.depart);assert.equal(copy.regions[0].exportsReceived||0,0)
 tick(copy,sh.eta-sh.depart);assert.ok(copy.regions[0].exportsReceived>0);assert.ok(audit(copy).relative<1e-8)
})
test('a cut port feeder queues imports until a connected truck can depart',async()=>{
 const {dray,unload}=await import('../src/municipal.mjs')
 const r={center:[0,0],condition:1,sites:[{type:'road',closed:true,route:[[0,0],[.1,0]]},{type:'port',point:[.11,0],route:[[.1,0],[.11,0]]}],stock:{steel:0},buildings:{warehouse:1,port:1,road:1}}
 const s={month:0}
 unload(s,r,'steel',130);dray(s,r)
 assert.equal(r.dockLoads[0].queued,0);assert.equal(r.stock.steel,0)
 r.sites[0].closed=false
 const step=()=>{s.month++;r.dispatchUsed=0;dray(s,r);assert.equal(r.stock.steel+r.dockLoads.reduce((n,l)=>n+l.cargo.steel,0),130)}
 step();assert.deepEqual(r.dockLoads[0].path,[[.11,0],[.1,0],[0,0]])
 assert.equal(r.dockLoads[0].cargo.steel,105);assert.equal(r.dockLoads[1].cargo.steel,25)
 const {forecast}=await import("../src/living.mjs")
 r.last={production:{},used:{}};s.shipments=[]
 assert.equal(forecast(s,r,"steel",0),0);assert.equal(forecast(s,r,"steel",90),105)
 step();step();step();assert.equal(r.stock.steel,130)
})
test('all four utility corridors follow road detours, disconnection and restoration',async()=>{
 const {coverage}=await import('../src/municipal.mjs')
 const a=[0,0],b=[0,.04],c=[.01,0],p=[.011,0]
 const road=(from,to)=>({type:'road',route:[from,to],point:to})
 const r={center:a,people:900,condition:1,last:{powerCoverage:1},waterCoverage:1,
 buildings:{water:1,power:1,treatment:1,recycling:1},sites:[road(a,b),road(b,c),road(a,c),{type:'housing',route:[c,p],point:p}]}
 const read=()=>['water','power','sewer','waste'].map(k=>coverage(r,k,p))
 assert.deepEqual(read(),[1,1,1,1])
 r.sites[2].closed=true
 assert.deepEqual(read(),[0,1,0,0])
 r.sites[1].closed=true
 assert.deepEqual(read(),[0,0,0,0])
 r.sites[2].closed=false
 assert.deepEqual(read(),[1,1,1,1])
})
test('a full fuel bin cannot prevent delivery of missing wheat to a mill',async()=>{
 const {processSites}=await import('../src/freight.mjs')
 const {BUILDINGS}=await import('../src/foundation-data.mjs')
 const s=make(),r=s.regions[0],a=r.center
 const mill={point:[a[0]+.001,a[1]],route:[a,[a[0]+.001,a[1]]],type:'mill',bin:{fuel:3.75,wheat:0}}
 r.sites=[mill];r.stock.wheat=150;r.stock.fuel=0
 processSites(s,r,'mill',BUILDINGS.mill,0,()=>50,network(r))
 assert.deepEqual(mill.loads[0].cargo,{wheat:100})
 assert.equal(r.stock.wheat,50)
 assert.equal(mill.bin.fuel,3.75)
})
test('isolating utility plants removes supply and reconnecting restores it',async()=>{
 const {connectedPlants}=await import('../src/municipal.mjs')
 const a=[0,0],b=[.01,0],p=[.011,0],road={type:'road',point:b,route:[a,b]}
 for(const type of ['water','power','solar','treatment','recycling']){
  const r={center:a,sites:[road,{type,point:p,route:[b,p]}],buildings:{[type]:2}}
  road.closed=true
  assert.equal(connectedPlants(r,type,network(r)),1)
  road.closed=false
  assert.equal(connectedPlants(r,type,network(r)),2)
 }
})
test('settled export enters the business accounts once, including across save and load',()=>{
 const s=make(),r=s.regions[0]
 assert.ok(act(s,{type:'send',from:r.id,region:r.id,to:'AUS',good:'boards',qty:10,transport:'sea',charter:true}).ok)
 const paid=r.exportInvoices
 assert.ok(paid>0)
 const loaded=restore(serialize(s))
 tick(loaded)
 assert.equal(loaded.regions[0].last.goodsExports,paid)
 tick(loaded)
 assert.equal(loaded.regions[0].last.goodsExports,0)
 assert.ok(audit(loaded).moneyRelative<1e-8)
})
test('overlapping automatic reserve requests never buy the same deficit twice',async()=>{
 const {supplyRequest}=await import('../src/municipal.mjs')
 const wants=[]
 supplyRequest(wants,'steel',50,30)
 supplyRequest(wants,'steel',30,88)
 supplyRequest(wants,'steel',0,101)
 assert.deepEqual(wants,[{k:'steel',qty:50,priority:88}])
})
test('municipal projects reserve actual cargo and are routed to valid plots',()=>{
 const s=make(),r=s.regions[0]
 assert.ok(act(s,{type:'policy',region:r.id,policy:{autoBuild:true,autoImport:true}}).ok)
 for(let i=0;i<24&&!r.queue.length;i++)tick(s)
 const q=r.queue[0]
 assert.ok(q?.point&&q.route&&q.delay>0)
 assert.ok(Object.values(q.cargo).some(n=>n>0))
 assert.ok(audit(s).relative<1e-8)
})

test('overland imports do not reserve a seaport berth',()=>{
 const s=createGame({parcel:previewParcel(22.5,58.3,10,10,'EST'),seed:1,capital:5e6}),r=s.regions[0]
 assert.ok(act(s,{type:'send',from:'EST',to:r.id,region:r.id,qty:20,good:'steel',charter:true}).ok)
 assert.equal(s.shipments[0].sea,false)
 tick(s,s.shipments[0].eta)
 assert.ok(r.importsReceived>0)
 assert.equal(r.portUsed,0)
})
test('service exports and domestic customers share a staffed office shift',()=>{
 for(const autoTrade of [true,false]){
  const s=make(),r=s.regions[0]
  assert.ok(act(s,{type:'policy',region:r.id,policy:{autoTrade}}).ok)
  assert.ok(act(s,{type:'build',region:r.id,building:'office',point:[r.center[0]+.01,r.center[1]]}).ok)
  let billed=false
  for(let m=0;m<18;m++){
   tick(s)
   const {total,domestic,exported}=r.last.officeHours
   assert.ok(domestic>=0&&exported>=0&&domestic+exported<=total+1e-7)
   billed ||=domestic+exported>0
  }
  assert.ok(billed)
  assert.ok(audit(s).moneyRelative<1e-8)
 }
})
