import {Worker,isMainThread,parentPort,workerData} from 'node:worker_threads';
import {writeFileSync} from 'node:fs';
import {createGame,tick,act,metrics,audit,serialize,restore} from '../src/living.mjs';
import {previewParcel} from '../src/geography.mjs';
const strategies=['agriculture','industry','trade','finance','isolation','imports','military','migration','blockade','peaceful-expansion'];
const sites=[[147.1,-43.1,'AUS'],[22.5,58.3,'EST'],[-73.84,-42.59,'CHL'],[118.74,9.74,'PHL'],[6.6,.3,'STP']];
function run(i){const strategy=strategies[i%10],p=sites[Math.floor(i/10)%sites.length],parcel=previewParcel(p[0],p[1],30+(i%3)*5,30+(i%3)*5,p[2])||previewParcel(...p.slice(0,2),30,30,p[2]);const s=createGame({parcel,mode:'sandbox',seed:101+i,name:strategy});const r=s.regions[0],partner=p[2],results=[],actions={ok:0,failed:0};function order(a){const q=act(s,{region:r.id,...a});actions[q.ok?'ok':'failed']++;return q.ok;}
const coastal=r.coastal,imports=['trade','finance','imports','military','migration','blockade','peaceful-expansion','industry','agriculture'].includes(strategy);
if(imports&&coastal){for(const [good,target,limit] of [['fuel',r.people*.14,450],['wheat',r.people*.09,400]])order({type:'contract',from:partner,to:r.id,good,target,limit});}
if(strategy==='industry'){order({type:'build',building:'refinery'});order({type:'build',building:'oilfield'});}
if(strategy==='agriculture'){order({type:'build',building:'farm'});order({type:'build',building:'farm'});}
if(strategy==='migration')order({type:'law',law:'migration'});
if(strategy==='finance')order({type:'law',law:'tax'});
if(strategy==='military'){order({type:'army',size:Math.min(50,Math.floor(r.people*.06))});order({type:'war',partner:'CHL'===partner?'GBR':'CHL'});}
if(strategy==='trade'&&coastal)order({type:'ship',ship:'feeder',mode:'buy'});
if(strategy==='blockade')s.blockade=12;
let worst=0;
for(let m=1;m<=1200;m++){if(m%12===1&&strategy!=='isolation'){if(r.cash<r.people*100&&s.treasury>r.people*250)order({type:'subsidy',amount:Math.min(s.treasury*.25,r.people*100)});if(strategy==='finance'&&s.treasury<r.people*30)order({type:'borrow',amount:r.people*100});if(['trade','agriculture','industry','peaceful-expansion'].includes(strategy)&&coastal){for(const good of ['timber','boards','wheat']){if(r.stock[good]>Math.max(20,r.people*.15)&&order({type:'send',from:r.id,to:partner,good,qty:Math.min(300,r.stock[good]-Math.max(20,r.people*.1))}))break;}}}
if(m===25&&strategy==='military')order({type:'peace'});
if(m===61&&strategy==='peaceful-expansion'){const p2=parcel.owner==='AUS'?previewParcel(-73.84,-42.59,10,10,'CHL'):previewParcel(147.1,-43.1,10,10,'AUS');if(p2&&p2.owner!==parcel.owner)order({type:'expand',parcel:p2,mode:'purchase',amount:p2.cost*1.5,years:30});}
if(m===121&&strategy==='migration')order({type:'law',law:'education'});
tick(s);if([120,300,600,1200].includes(m)){const a=audit(s),z=metrics(s);worst=Math.max(worst,a.relative,a.moneyRelative);if(a.min<-.0001||a.relative>1e-7||a.moneyRelative>1e-9)throw Error('Balance '+JSON.stringify(a));results.push({year:m/12,pop:z.pop,gdp:z.gdp,food:z.food,rank:z.rank,influence:z.influence,treasury:s.treasury,debt:s.debt,everDefault:s.everDefault,regions:s.regions.length,trade:s.tradeDelivered,worldPop:Object.values(s.countries).reduce((n,c)=>n+c.pop,0),worldGDP:Object.values(s.countries).reduce((n,c)=>n+c.gdp,0),foreignTransit:s.foreignShipments.length,alliances:Object.values(s.countries).reduce((n,c)=>n+c.allies.length,0)});}
}
const restored=restore(serialize(s));if(JSON.stringify(restored)!==JSON.stringify(s))throw Error('Save mismatch');return {i,strategy,initialPop:parcel.people,actions,worst,results};}
if(!isMainThread){const rs=[];for(let i=workerData.idx;i<100;i+=workerData.count){rs.push(run(i));parentPort.postMessage({done:i});}parentPort.postMessage({results:rs});}
else {const start=Date.now(),count=Number(process.env.SIM_WORKERS||8),entries=[];await Promise.all(Array.from({length:count},(_,idx)=>new Promise((resolve,reject)=>{const w=new Worker(new URL(import.meta.url),{workerData:{idx,count}});w.on('message',m=>{if(m.results)entries.push(...m.results);else console.log('Campaign',m.done+1,'complete');});w.on('error',reject);w.on('exit',code=>code?reject(Error('Worker '+code)):resolve());})));entries.sort((a,b)=>a.i-b.i);const summary=[10,25,50,100].map(year=>{const a=entries.map(e=>e.results.find(r=>r.year===year));return {year,campaigns:a.length,defaults:a.filter(r=>r.everDefault).length,foodCrisis:a.filter(r=>r.food<.8).length,rank1:a.filter(r=>r.rank===1).length,trade:a.filter(r=>r.trade>0).length,minRank:Math.min(...a.map(r=>r.rank)),medianPop:a.map(r=>r.pop).sort((a,b)=>a-b)[50]};});const data={version:'0.2.0',elapsedSeconds:(Date.now()-start)/1000,ticks:120000,entries,summary,maxRelativeError:Math.max(...entries.map(e=>e.worst))};writeFileSync('docs/living-simulation.json',JSON.stringify(data,null,2));console.log(JSON.stringify({...data,entries:undefined},null,2));}
