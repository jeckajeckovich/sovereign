import {createObserver,tick,metrics,audit,restore,serialize} from '../src/living.mjs';
import {writeFileSync} from 'node:fs';
const s=createObserver(7429),levels=[0,10,25,50,100,200],entries=[],start=Date.now();
for(let i=0;i<levels.length;i++){const years=levels[i];if(i)tick(s,(years-levels[i-1])*12);const a=audit(s),countries=Object.values(s.countries);const row={years,actors:countries.length,population:countries.reduce((n,c)=>n+c.pop,0),gdp:countries.reduce((n,c)=>n+c.gdp,0),allies:countries.reduce((n,c)=>n+c.allies.length,0),foreignCargo:s.foreignShipments.length,audit:a};if(a.min<-.0001||a.relative>1e-7||a.moneyRelative>1e-9||Math.abs(a.popError)>Math.max(5,s.populationLedger.initial*1e-7)||Math.abs(a.areaError)>.001)throw Error('Observer balance: '+JSON.stringify(a));entries.push(row);console.log(years,row.actors,row.population,row.gdp,a.relative,a.moneyRelative);}
if(serialize(restore(serialize(s)))!==serialize(s))throw Error('Observer save mismatch');
writeFileSync('docs/rise-observer.json',JSON.stringify({seed:7429,elapsedSeconds:(Date.now()-start)/1000,entries},null,2));
