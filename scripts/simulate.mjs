import {writeFileSync} from 'node:fs';
import {performance} from 'node:perf_hooks';
import {newGame,tick,dispatch,audit,encode,decode,metrics,partnerInfluence} from '../src/engine.mjs';
import {SITES, PARTNERS} from '../src/scenario.mjs';
const started=performance.now();
let months=0,checks=0,maxMoneyError=0,maxResourceError=0;
function step(s){tick(s);months++;const a=audit(s);checks++;if(!a.ok)throw new Error('Invariant failed '+JSON.stringify({month:s.month,site:s.territories[0].id,a}));maxMoneyError=Math.max(maxMoneyError,Math.abs(a.moneyError));maxResourceError=Math.max(maxResourceError,...Object.values(a.resourceError).map(Math.abs));}
const seeds=[1,42,909],rows=[];
const round=(n,d=2)=>+Number(n).toFixed(d);
function summary(s,site,seed,mode,counters){return {site,seed,mode,months:s.month,population:round(s.population,0),treasury:round(s.accounts.treasury,0),enterprise:round(s.accounts.enterprise,0),debt:round(s.debt,0),food:round(s.food),stability:round(s.stability,1),influence:round(s.influence.score,1),recognition:metrics(s).recognition,territories:s.territories.length,foreignAgreements:s.foreignDeals.length,crisisMonths:counters.crisis,defaultMonths:counters.defaults,lowestFood:round(counters.lowest),highestPopulation:round(counters.highest,0),maxDebt:round(counters.debt,0)};}
function counters(){return {crisis:0,defaults:0,lowest:1,highest:0,debt:0};}
function observe(s,c){c.crisis+=s.food<.65?1:0;c.defaults+=s.defaulted?1:0;c.lowest=Math.min(c.lowest,s.food);c.highest=Math.max(c.highest,s.population);c.debt=Math.max(c.debt,s.debt);}
for(const site of SITES)for(const seed of seeds){const s=newGame({site:site.id,seed}),c=counters();for(let i=0;i<1200;i++){step(s);observe(s,c);
 }rows.push(summary(s,site.id,seed,'passive',c));}
// Managed state: repeatable decisions based on observable needs, no fabricated stocks.
for(const mode of ['peaceful','war','blockade']){const s=newGame({site:'tasmania',seed:42}),c=counters(),actions={tried:0,accepted:0};
 const act=a=>{actions.tried++;const r=dispatch(s,a);actions.accepted+=r.ok?1:0;return r.ok;};
 for(let i=0;i<240;i++){
  if(i===0){for(const id of ['factory','factory','power','water','warehouse','housing','school'])act({type:'build',id});
    for(const contract of [{good:'steel',direction:'import',target:220,limit:130},{good:'fuel',direction:'import',target:220,limit:140},{good:'equipment',direction:'export',target:25,limit:100}])act({type:'contract',partner:'AUS',...contract});}
  if(i===5)act({type:'law',id:'education'});
  if(i===8)act({type:'law',id:'migration'});
  if(i===12)act({type:'tax',rate:.27});
  if(i%8===0&&s.accounts.treasury>500000&&s.accounts.enterprise<300000)act({type:'subsidy',amount:150000});
  if(i%12===0&&s.accounts.treasury>1000000){const m=metrics(s),b=s.stock;
    if(s.population>m.housing*.9)act({type:'build',id:'housing'});
    if(s.last.reasons.utilities==='power')act({type:'build',id:'power'});
    if(s.last.reasons.utilities==='water')act({type:'build',id:'water'});
    if(b.bread<s.population*.04&&s.buildings.bakery<4)act({type:'build',id:'bakery'});
    if(b.flour<s.population*.035&&s.buildings.mill<4)act({type:'build',id:'mill'});
    if(b.wheat<350&&s.buildings.farm<6)act({type:'build',id:'farm'});
    if(s.accounts.enterprise>1300000&&s.buildings.factory<4)act({type:'build',id:'factory'});
  }
  if(i%6===0&&s.accounts.treasury>1000000){const p=s.partners[(i/6)%10];if(p.relation<65)act({type:'mission',partner:p.id});if(p.relation>=50&&p.treatyUntil<=s.month)act({type:'treaty',partner:p.id});if(!p.recognized&&p.relation>=63)act({type:'recognize',partner:p.id});}
  if(i===24&&mode==='war'){act({type:'army',size:100});act({type:'war',partner:'AUS'});}
  if(i===36&&mode==='war'){act({type:'peace'});act({type:'army',size:0});}
  if(i===24&&mode==='blockade')s.blockade=13;
  step(s);observe(s,c);
 }
 rows.push({...summary(s,'tasmania',42,mode,c),actions,rank:1+partnerInfluence(s).filter(x=>x.score>s.influence.score).length});
}
const result={scenario:'modern-2027',runs:rows.length,months,checks,maxMoneyError,maxResourceError,elapsedMs:Math.round(performance.now()-started),rows};
writeFileSync('docs/simulation-results.json',JSON.stringify(result,null,2)+'\n');
const passive=rows.filter(x=>x.mode==='passive'),managed=rows.filter(x=>x.mode!=='passive');
console.log(JSON.stringify({runs:result.runs,months,checks,maxMoneyError,maxResourceError,elapsedMs:result.elapsedMs,passive:{everDefault:passive.filter(x=>x.defaultMonths>0).length,foodCrisis:passive.filter(x=>x.crisisMonths>0).length,finalPopulation:[Math.min(...passive.map(x=>x.population)),Math.max(...passive.map(x=>x.population))],finalTreasury:[Math.min(...passive.map(x=>x.treasury)),Math.max(...passive.map(x=>x.treasury))]},managed},null,2));
