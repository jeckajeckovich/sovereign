// Reproducible active playbook. All changes are validated player commands, not save edits.
import {createGame,act,tick,metrics,regionMetrics,audit,serialize} from '../src/living.mjs';
import {previewParcel} from '../src/geography.mjs';
import {writeFileSync} from 'node:fs';
const cases=[{name:'Tasmania small',site:'AUS',lon:147.1,lat:-43.1,w:30,h:30,capital:1e7},{name:'Panama trade',site:'PAN',lon:-79.55,lat:8.95,w:20,h:20,capital:2e7},{name:'Verdant island',site:'STP',lon:6.6,lat:.3,w:18,h:18,capital:5e6}];
const outputs=[];
for(const cfg of cases.filter(x=>!process.env.STRATEGY_SITE||x.site===process.env.STRATEGY_SITE)){
 const s=createGame({parcel:previewParcel(cfg.lon,cfg.lat,cfg.w,cfg.h,cfg.site),name:cfg.name,mode:'sandbox',seed:1,capital:cfg.capital});
 const own=s.regions[0],start=metrics(s),counts={ok:0,failed:0};let lastExpansion=-240;
 const order=(a,r=own)=>{const q=act(s,{region:r.id,...a});counts[q.ok?'ok':'failed']++;return q.ok};
 order({type:'economicModel',model:'finance'});order({type:'tax',value:.18});
 function policy(r){order({type:'policy',policy:{autoImport:true,autoBuild:true,private:true,autoTrade:true,source:'ZWE',reserveMonths:5,migrationBudget:Math.max(50000,r.people*50)}},r);for(const law of ['migration','education','health'])if(!r.laws[law])order({type:'law',law},r);}
 policy(own);
 const partners=[...new Set([cfg.site,'GBR','USA','ZWE','BRA','DEU','CHL'])];
 function agreements(){for(const id of partners){if(s.treasury<500000||s.treaties.some(t=>t.partner===id&&t.until>s.month+24))continue;order({type:'treaty',partner:id,years:25,terms:[{kind:'trade'},{kind:'recognition'},{kind:'visa'},{kind:'payment',amount:100000}]});}}
 agreements();
 for(let y=0;y<200;y++){
  if(y%5===0)agreements();
  for(const r of [...s.regions]){
   const rm=regionMetrics(r),cash=r.cash,safe=r.food>.9&&r.waterCoverage>.9;
   if(r.last.powerCoverage<.95||y===0)order({type:'build',building:'solar',private:cash>1e6},r);
   if(r.waterCoverage<.98||r.last.industrialWaterCoverage<.9)order({type:'build',building:'water',private:cash>1e6},r);
   if(r.food<.95||y===0)for(const b of [r.coastal?'fishery':'farm','farm'])order({type:'build',building:b,private:cash>1e6},r);
   if(rm.housing<r.people*1.3)for(let j=0;j<Math.min(8,1+Math.ceil((r.people*1.3-rm.housing)/650));j++)if(!order({type:'build',building:'housing',private:r.cash>1e6},r))break;
   if(safe&&rm.jobs<rm.workers*1.3&&r.cash>r.employment*r.wage*3)for(let j=0;j<Math.min(12,Math.ceil((rm.workers*1.3-rm.jobs)/120));j++)if(!order({type:'build',building:'office',private:true},r))break;
   if(r.coastal&&r.food<.85&&s.ships.filter(x=>x.home===r.id).length<3&&s.treasury>2e6)order({type:'ship',mode:'buy',ship:'freighter'},r);
   if(y===0&&r.coastal)for(const [good,target,limit] of [['wheat',r.people*.09,800],['bread',r.people*.04,500],['fuel',r.people*.12,500]])order({type:'contract',from:cfg.site,to:r.id,good,target,limit,public:false,charter:true},r);
  }
  if(y%10===0&&y-lastExpansion>=20&&s.treasury>4e7&&s.regions.length<12){
   // A non-contiguous leased/traded territory with real transfer; never bypass owner negotiation.
   const options=[[147.1,-42.82,'AUS'],[-73.84,-42.59,'CHL'],[22.5,58.3,'EST'],[-79.55,8.95,'PAN'],[-24.4,14.94,'CPV'],[118.74,9.74,'PHL']];
   for(const [x,z,id] of options){const p=previewParcel(x,z,15,15,id);if(!p||s.treasury<p.cost*3)continue;if(order({type:'expand',parcel:p,mode:'purchase',amount:p.cost*1.5,years:30})){lastExpansion=y;policy(s.regions.at(-1));break;}}
  }
  tick(s,12);
  if([9,24,49,99,199].includes(y)){const m=metrics(s),a=audit(s);console.log(cfg.site,y+1,Math.round(m.pop),Math.round(m.gdp),m.rank,m.status,'food',m.worstFood.toFixed(3),'regions',s.regions.length,'cash',Math.round(s.treasury),'balance',a.relative,a.moneyRelative);outputs.push({site:cfg.site,initialPop:start.pop,year:y+1,metrics:{pop:m.pop,gdp:m.gdp,rank:m.rank,status:m.status,food:m.worstFood,water:m.worstWater,regions:s.regions.length,treasury:s.treasury,shares:m.shares},actions:{...counts},audit:{relative:a.relative,moneyRelative:a.moneyRelative,popError:a.popError,areaError:a.areaError}});}
 }
 if(process.env.STRATEGY_SAVE)writeFileSync(process.env.STRATEGY_SAVE+'-'+cfg.site+'.json',serialize(s));
}
writeFileSync(process.env.STRATEGY_OUTPUT||'docs/rise-active-strategy.json',JSON.stringify(outputs,null,2));
