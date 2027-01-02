// A policy trial. The target changes investment demand only, never population.
import {createGame,tick,act,regionMetrics,audit,serialize,restore} from '../src/living.mjs'
import {previewParcel} from '../src/geography.mjs'
import {delegatedPlot} from '../src/municipal.mjs'
import {BUILDINGS} from '../src/foundation-data.mjs'
import {gzipSync} from 'node:zlib'
import {writeFileSync,mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'
const dir=process.argv[2]||'docs/nation/rc2'
mkdirSync(dir,{recursive:true})
const expand=process.argv.includes('--expand')
const logistics=process.argv.includes('--logistics')
const metro=process.argv.includes("--metro")
for(const goal of expand?[250000]:logistics?[100000,250000,500000]:metro?[50000,100000,250000,500000]:[10000,25000,50000,100000]){
 let s=createGame({parcel:previewParcel(22.5,58.3,10,10,'EST'),seed:1,capital:5e6})
 let r=s.regions[0],peak=r.people,first=null,arrivals=0
 const start=r.people,failures={},series=[]
 const apply=a=>act(s,{region:r.id,...a})
 for(const action of [{type:'policy',policy:{autoTrade:true,autoImport:true,source:'IND',migrationBudget:50000,reserveMonths:5}},
 {type:'tax',value:.26},{type:'wage',value:410},{type:'law',law:'migration'},{type:'law',law:'education'}])assert.ok(apply(action).ok)
 const record=key=>failures[key]=(failures[key]||0)+1
 const project=k=>{
  const underway=r.queue.filter(v=>v.building===k).length
  const lanes=process.argv.includes('--serial')?1:Math.min(6,1+Math.floor(r.employment/1200))
  if(underway>=lanes)return
  let ready=true
  for(const [good,n] of Object.entries(BUILDINGS[k].materials)){
   if(r.stock[good]>=n)continue
   ready=false;record(good)
   const incoming=s.shipments.some(x=>x.to===r.id&&x.good===good)||r.dockLoads?.some(x=>x.cargo[good])
   if(!incoming){
    const order=apply({type:'send',from:r.owner,to:r.id,good,qty:n*(logistics?6:3),charter:true})
    if(!order.ok)record('import/'+s.lastDispatch.code)
   }
  }
  if(!ready)return
  const point=delegatedPlot(r,k)
  if(!point){record('land');return}
  const result=apply({type:'build',building:k,point})
  if(!result.ok)record(result.msg)
 }
 for(let month=1;month<=(metro?1200:600);month++){
  if(month===1)apply({type:'zone',building:'office',point:[r.center[0]+.01,r.center[1]]})
  if((month%2===0||!process.argv.includes('--serial')&&r.employment>2000)&&r.people<goal&&s.treasury>400000){
   const m=regionMetrics(r),f=r.last.migrationFactors
   if(logistics&&m.storage<r.people*.21&&!r.queue.some(q=>q.building==='warehouse'))project('warehouse')
   else if(r.last.powerCoverage<.98)project('solar')
   else if(r.waterCoverage<.98||r.last.industrialWaterCoverage<.95)project('water')
   else if(process.argv.includes('--hubs')&&r.buildings.road<Math.ceil(r.people/7000))project('road')
   else if(m.housing+650*r.queue.filter(q=>q.building==='housing').length<Math.min(goal,r.people*1.15))project('housing')
   else if(r.food<.9)project('farm')
   else if(f.vacancies+r.queue.filter(q=>q.building==='office').length*120<r.people*.05)project('office')
   else if(r.buildings.university<r.people/2500)project('university')
   else if(r.buildings.school*900<r.demography.child)project('school')
   else if(r.buildings.treatment*4000<r.people)project('treatment')
   else if(r.buildings.recycling*5000<r.people)project('recycling')
  }
  tick(s);arrivals+=r.last.populationChange.immigration;peak=Math.max(peak,r.people)
  if(!first&&r.people>=goal)first=month
  if(month%60===0){
   if(expand&&[60,300,600,900,1200].includes(month))writeFileSync(dir+'/year-'+month/12+'.json.gz',gzipSync(serialize(s)))
   const check=audit(s)
   assert.ok(check.relative<1e-8&&check.moneyRelative<1e-8&&Math.abs(check.popError)<2&&check.min>=-1e-6)
   series.push({roadUsed:r.roadUsed,roadCapacity:Math.min(500+r.buildings.road*600,r.people*.12+100),portUsed:r.portUsed,port:regionMetrics(r).port,storage:regionMetrics(r).storage,queue:r.queue.length,month,pop:r.people,treasury:s.treasury,cash:r.cash,employed:r.employment,food:r.food,power:r.last.powerCoverage,water:r.waterCoverage,housing:regionMetrics(r).housing,vacancies:r.last.migrationFactors.vacancies})
   s=restore(serialize(s));r=s.regions[0]
  }
 }
 console.log(JSON.stringify({goal,start,first,peak,arrivals,series,failures,buildings:r.buildings,private:r.privateBuildings,debt:s.debt}))
 writeFileSync(dir+'/town-'+goal+'.json.gz',gzipSync(serialize(s)))
}
