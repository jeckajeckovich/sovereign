import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {restore,tick,act,audit} from '../src/living.mjs'
const file=gunzipSync(readFileSync(new URL('../docs/nation/checks/ui.json.gz',import.meta.url))).toString()
for(const rate of [.15,.22,.26,.3]){
 const s=restore(file),start=s.treasury
 act(s,{type:'tax',value:rate})
 const totals={};let minimum=1
 for(let i=0;i<60;i++){
  tick(s);const r=s.regions[0]
  minimum=Math.min(minimum,r.food)
  for(const [key,value] of Object.entries({...r.last.budget,income:s.last.income,expenses:s.last.expenses}))totals[key]=(totals[key]||0)+value
 }
 const r=s.regions[0],a=audit(s)
 console.log(rate,Math.round(s.treasury-start),Math.round(r.people),Math.round(r.households),minimum,a.moneyRelative,Object.fromEntries(Object.entries(totals).map(([k,v])=>[k,Math.round(v/60)])))
}
