import {createGame,tick,audit,act,serialize} from '../../src/living.mjs'
import {previewParcel} from '../../src/geography.mjs'
let s=createGame({parcel:previewParcel(147.1,-43.1,30,30,'AUS'),mode:'sandbox',seed:1,capital:5e6}),r=s.regions[0]
console.log(act(s,{type:"send",region:r.id,from:"AUS",to:r.id,good:"equipment",qty:25,charter:true}));
console.log(r.people,r.policy,r.demography)
for(let i=1;i<=120;i++){tick(s);if(i===6)for(const [key,j] of [['water',1],['solar',2],...(process.argv.includes('--farm')?[['farm',3]]:[])])console.log(act(s,{type:'build',building:key,point:[r.center[0]+j*.035,r.center[1]]}));if(r.food<.75||[1,6,12,24,60,120].includes(i))console.log(i,...[r.people,r.food,r.waterCoverage,r.housingCoverage,r.employment,r.last.plannedJobs,r.last.migration,r.cash,s.treasury].map(n=>Math.round(n*100)/100))}
console.log(audit(s))
import {writeFileSync} from 'node:fs'
import {gzipSync} from 'node:zlib'
writeFileSync(process.argv.includes('--farm')?'docs/nation/tasmania-farm-2037.json.gz':'docs/nation/tasmania-2037.json.gz',gzipSync(serialize(s)))
