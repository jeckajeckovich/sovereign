import {readFileSync,writeFileSync,existsSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
const v3=JSON.parse(readFileSync('docs/foundations-simulation.json')),v4=JSON.parse(existsSync('docs/rise-simulation.json')?readFileSync('docs/rise-simulation.json'):gunzipSync(readFileSync('docs/rise-simulation.json.gz')));
const common=v4.entries.filter(e=>e.i<200).map(e=>[v3.entries.find(a=>a.i===e.i),e]);
if(common.length!==200||common.some(([a,b])=>!a||a.site!==b.site||a.strategy!==b.strategy||Math.abs(a.initialPop-b.initialPop)>1e-6))throw Error('Unmatched starting cases');
const median=xs=>{let a=[...xs].sort((x,y)=>x-y),i=Math.floor(a.length/2);return a.length%2?a[i]:(a[i-1]+a[i])/2;};
const summary=(arr)=>({n:arr.length,medianPopulation:median(arr.map(r=>r.pop)),medianGDP:median(arr.map(r=>r.gdp)),maxGDP:Math.max(...arr.map(r=>r.gdp)),medianTreasury:median(arr.map(r=>r.treasury)),defaults:arr.filter(r=>r.everDefault).length,fiscalCrises:arr.filter(r=>r.fiscal>0).length,foodCrisisAtHorizon:arr.filter(r=>(r.worstFood??r.food)<.8).length,waterCrisisAtHorizon:arr.every(r=>r.worstWater!=null)?arr.filter(r=>r.worstWater<.8).length:null,bestRank:Math.min(...arr.map(r=>r.rank)),medianRank:median(arr.map(r=>r.rank)),regionalCenterOrHigher:arr.filter(r=>['regional center','regional power','great power','superpower','hegemon'].includes(r.status)).length,greatPowerOrHigher:arr.filter(r=>['great power','superpower','hegemon'].includes(r.status)).length,rank1:arr.filter(r=>r.rank===1).length});
const results=[10,25,50,100,200].map(year=>{
 const a=common.map(([x])=>x.results.find(r=>r.year===year)),b=common.map(([,x])=>x.results.find(r=>r.year===year));return {year,base:summary(a),rise:summary(b),allRise:summary(v4.entries.map(e=>e.results.find(r=>r.year===year))),pairedPopulationHigher:b.filter((r,i)=>r.pop>a[i].pop).length,pairedGDPHigher:b.filter((r,i)=>r.gdp>a[i].gdp).length};
});
const active=v4.entries.filter(e=>e.i>=200);
const activeResults=[10,25,50,100,200].map(year=>({year,...summary(active.map(e=>e.results.find(r=>r.year===year)))}));
const data={matchedCases:common.length,notes:['Rank formula changed: cross-version ranks are not a direct economic comparison.','0.3 records national food; 0.4 reports worst regional food, so food crisis counts are not fully comparable.','200 shared initial cases; 100 additional active-policy cases. Tests sample strategies rather than optimal play.','Median is arithmetic mean of middle values for an even sample.'],results,activeResults};
writeFileSync('docs/rise-comparison.json',JSON.stringify(data,null,2));console.log(JSON.stringify(data,null,2));
