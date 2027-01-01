import {createGame,tick,audit} from '../src/living.mjs'
import {previewParcel} from '../src/geography.mjs'
let s=createGame({parcel:previewParcel(147.1,-43.1,30,30,'AUS'),mode:'sandbox',seed:1,capital:5e6}),r=s.regions[0]
console.log(r.people,r.policy,r.demography)
for(let i=1;i<=120;i++){tick(s);if([1,6,12,24,60,120].includes(i))console.log(i,...[r.people,r.food,r.waterCoverage,r.housingCoverage,r.employment,r.last.plannedJobs,r.last.migration,r.cash,s.treasury].map(n=>Math.round(n*100)/100))}
console.log(audit(s))
