import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {dirname} from 'node:path';
import {restore,tick,serialize,metrics,audit} from '../src/living.mjs';
const file=process.argv[2],s=restore(gunzipSync(readFileSync(new URL('../tests/fixtures/meridian-2037-v3.json.gz',import.meta.url))).toString());
const results=[];
for(let i=0;i<=180;i++){if(i%12===0){const m=metrics(s);results.push({month:s.month,pop:m.pop,gdp:m.gdp,rank:m.rank,qualityRank:m.qualityRank,treasury:s.treasury,debt:s.debt,food:m.food,worstFood:m.worstFood,worstWater:m.worstWater,
regions:s.regions.map(r=>({id:r.id,name:r.name,pop:r.people,employment:r.employment,cash:r.cash,water:r.waterCoverage,food:r.food,immigrants:r.demography.immigrants})),audit:audit(s)});}if(i<180)tick(s);}
if(file){mkdirSync(dirname(file),{recursive:true});writeFileSync(file,serialize(s));}
console.log(JSON.stringify(results,null,2));
