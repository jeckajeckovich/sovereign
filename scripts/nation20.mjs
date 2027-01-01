import {plan} from '../src/district.mjs'
import {createGame,tick,audit,act,serialize,restore} from '../src/living.mjs'
import {previewParcel} from '../src/geography.mjs'
import assert from 'node:assert/strict'
import {writeFileSync,mkdirSync} from 'node:fs'
import {gzipSync} from 'node:zlib'
const dir='docs/nation/freight';mkdirSync(dir,{recursive:true})
for(const [lon,lat,w,id] of [[147.1,-43.1,30,'AUS'],[22.5,58.3,20,'EST'],[-79.55,8.95,20,'PAN']]){
 let s=createGame({parcel:previewParcel(lon,lat,w,w,id),seed:1,capital:5e6}),r=s.regions[0]
 const run=a=>{const v=act(s,{region:r.id,...a});if(!v.ok)console.log(id,s.month,v.msg)}
 const [x,y]=r.center;const start=r.people
 run({type:'tax',value:id==='AUS'?.22:.26})
 run({type:'policy',policy:{autoTrade:false,autoImport:true,reserveMonths:5}})
 run({type:'send',from:id,to:r.id,good:'equipment',qty:100,charter:true})
 run({type:'zone',building:'office',point:[x+.01,y]})
 let cash180,net=0,minFood=1
 for(let i=1;i<=240;i++){
  if(i===2)run({type:'send',from:id,to:r.id,good:'steel',qty:70,charter:true});if(i===13)run({type:'policy',policy:{autoTrade:true}});if(i===9)for(const [j,building] of ['water','solar','farm',id==='EST'?'garden':id==='PAN'?'sawmill':'farm'].entries()){
   const point=Array.from({length:55},(_,n)=>[x+Math.sin(n*2.4)*(.024+n*.001),y+Math.cos(n*2.4)*(.024+n*.001)]).find(v=>!plan(r,building,v).error)
   if(point)run({type:'build',building,point})
  }
  tick(s);if(i===180)cash180=s.treasury;if(i>180)net+=s.last.income-s.last.expenses
  minFood=Math.min(minFood,r.food)
  if(i===120){s=restore(serialize(s));r=s.regions[0]}
 }
 const a=audit(s);assert.ok(a.relative<1e-8&&a.moneyRelative<1e-8&&a.min>=-1e-6&&Math.abs(a.popError)<2)
 console.log(id,{start,pop:r.people,treasury:s.treasury,cashDelta60:s.treasury-cash180,net,minFood,private:r.privateBuildings,jobs:r.employment,imports:r.importsReceived,exports:r.exportsReceived,debt:s.debt})
 writeFileSync(dir+'/'+id+'.json.gz',gzipSync(serialize(s)))
}
