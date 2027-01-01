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
