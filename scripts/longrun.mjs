import {GOODS} from '../src/foundation-data.mjs'
import {plan} from '../src/district.mjs'
import {createGame,tick,audit,act,serialize,restore} from '../src/living.mjs'
import {previewParcel} from '../src/geography.mjs'
import assert from 'node:assert/strict'
import {writeFileSync,mkdirSync} from 'node:fs'
import {gzipSync} from 'node:zlib'
const dir=process.argv[2]||'docs/nation/longrun';mkdirSync(dir,{recursive:true})
const century=process.argv.includes('--century'),managed=process.argv.includes('--managed')
const small=process.argv.includes('--small')
for(const [strategy,projects] of Object.entries(small?{town:['housing','office'],control:['housing','office']}:{agrarian:["farm","garden"],industrial:["sawmill","forestry"],trade:["office","warehouse"],mixed:["farm","sawmill"],urban:["housing","office"]}))
for(const [lon,lat,w,id] of small?[[22.5,58.3,10,'EST']]:[[147.1,-43.1,30,'AUS'],[22.5,58.3,20,'EST'],[-79.55,8.95,20,'PAN']]){
 let s=createGame({parcel:previewParcel(lon,lat,w,w,id),seed:1,capital:5e6}),r=s.regions[0]
 const run=a=>{const v=act(s,{region:r.id,...a});assert.ok(v.ok,id+" "+s.month+" "+v.msg)}
 const [x,y]=r.center;const start=r.people
 run({type:'tax',value:id==='AUS'?.22:.26})
 run({type:'policy',policy:{autoTrade:false,autoImport:true,reserveMonths:5}})
 run({type:'send',from:id,to:r.id,good:'equipment',qty:100,charter:true})
 run({type:'zone',building:'office',point:[x+.01,y]})
 const windows=[{output:0,income:0,sector:{},budget:{}},{output:0,income:0,sector:{},budget:{}}]
 const failures={}
 let arrivals=0,paid=0,departures=0,monthsHiring=0,work=0,investment=0;let cash180,net=0,minFood=1
 for(let i=1;i<=(century?1200:600);i++){
  if(i===2)run({type:'send',from:id,to:r.id,good:'steel',qty:70,charter:true});if(i===13)run({type:'policy',policy:{autoTrade:true,reserveMonths:strategy==="trade"?3:5}});if(i===9)for(const [j,building] of ['water','solar',...projects].entries()){
   const point=Array.from({length:55},(_,n)=>[x+Math.sin(n*2.4)*(.024+n*.001),y+Math.cos(n*2.4)*(.024+n*.001)]).find(v=>!plan(r,building,v).error)
   assert.ok(point);run({type:'build',building,point})
  }
  if(strategy==='urban'||small||managed){
   if(small&&i===1)run({type:'wage',value:410})
   if(small&&i===1)run({type:'law',law:'education'})

   if(strategy!=='control'&&i===1){run({type:'policy',policy:{migrationBudget:10000,...(small?{source:'IND'}:{})}});run({type:'law',law:'migration'})}
   if(i%6===0&&s.treasury>650000){
    const m=r.last.migrationFactors
    const building=m.housingFree<350?'housing':r.waterCoverage<.92?'water':r.last.powerCoverage<.92?'solar':r.food<.9?'farm':i%24===0?'university':managed?projects[Math.floor(i/6)%2]:'office'
    const point=Array.from({length:120},(_,n)=>[x+Math.sin(n*2.4)*(.024+n*.0008),y+Math.cos(n*2.4)*(.024+n*.0008)]).find(v=>!plan(r,building,v).error)
    if(point){const v=act(s,{region:r.id,type:'build',building,point});if(!v.ok)failures[v.msg]=(failures[v.msg]||0)+1}
   }
  }
  tick(s)
  const pc=r.last.populationChange
  arrivals+=pc.immigration;departures+=pc.emigration;monthsHiring+=Number(r.last.migrationFactors.vacancies>0)
  paid+=r.last.wages;work+=r.employment;investment+=r.last.householdInvestment||0
  if(i===240||i===540||i===1140)cash180=s.treasury;if((i>240&&i<=300)||i>540&&i<=600||i>1140)net+=s.last.income-s.last.expenses
  if(i<=60||i>240&&i<=300||i>540&&i<=600||i>1140){
   const v=windows[Number(i>180)]
   v.services=(v.services||0)+r.last.serviceExports;v.maintenance=(v.maintenance||0)+r.last.upkeepPaid;v.income+=s.last.income
   for(const [k,n] of Object.entries(r.last.production)){const value=n*GOODS[k].price;v.output+=value;v.sector[k]=(v.sector[k]||0)+value}
   for(const [k,n] of Object.entries(r.last.budget))v.budget[k]=(v.budget[k]||0)+n
  }
  minFood=Math.min(minFood,r.food)
  if(i%12===0){s=restore(serialize(s));r=s.regions[0]}
  if(i!==300&&i!==600&&i!==1200)continue
 const a=audit(s);assert.ok(a.relative<1e-8&&a.moneyRelative<1e-8&&a.min>=-1e-6&&Math.abs(a.popError)<2)
 console.log(JSON.stringify({strategy,id,windows,heap:process.memoryUsage().heapUsed,start,pop:r.people,treasury:s.treasury,months:i,failures,arrivals,departures,monthsHiring,paid,work,investment,buildings:r.buildings,cashDelta60:s.treasury-cash180,net,minFood,private:r.privateBuildings,jobs:r.employment,imports:r.importsReceived,exports:r.exportsReceived,debt:s.debt}))
 if(i===300||i===600){windows[1]={output:0,income:0,sector:{},budget:{}};net=0}
 if(i===(century?1200:600))writeFileSync(dir+'/'+strategy+'-'+id+'.json.gz',gzipSync(serialize(s)))
}
}
