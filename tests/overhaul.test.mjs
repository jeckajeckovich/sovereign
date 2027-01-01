import test from 'node:test';
import assert from 'node:assert/strict';
import {createGame, act, tick, serialize, audit} from '../src/living.mjs';
import {previewParcel} from '../src/geography.mjs';
import {startingGuide, lessonList, buildStatus, foodDays, advisorItems, developmentPaths} from '../src/gameplay-guide.mjs';
import {BUILDINGS} from '../src/foundation-data.mjs';
const t=(a,b)=>b;
const make=()=>createGame({parcel:previewParcel(147.1,-43.1,30,30,'AUS'),mode:'sandbox',seed:1,capital:5e6});
test('guide uses completed actual construction, not selection or queue',()=>{
 const s=make(),r=s.regions[0],g=startingGuide(s),lesson=()=>lessonList(s,r,g,t).find(x=>x.id==='farm');
 assert.equal(lesson().done,false);assert.equal(lesson().queued,false);
 assert.ok(act(s,{type:'build',region:r.id,building:'farm'}).ok);
 assert.equal(lesson().done,false);assert.equal(lesson().queued,true);
 tick(s,BUILDINGS.farm.months);assert.equal(lesson().done,true);assert.equal(lesson().queued,false);
 const a=audit(s);assert.ok(a.min>=-1e-6&&a.relative<1e-8&&a.moneyRelative<1e-8);
});
test('guide and forecasts are read-only for simulation, identify missing materials and water',()=>{
 const s=make(),r=s.regions[0],g=startingGuide(s);const k=Object.keys(BUILDINGS.farm.materials)[0];r.stock[k]=0;r.waterCoverage=.3;
 const prior=serialize(s);assert.ok(buildStatus(s,r,'farm').missing.some(x=>x.key===k));assert.ok(foodDays(r)>=0);assert.ok(advisorItems(s,r,t).some(x=>x.build==='water'));assert.equal(lessonList(s,r,g,t).length,14);assert.equal(developmentPaths(s,r,t).length,5);assert.equal(serialize(s),prior);
});
test('all specialized tutorials reference functional sections and are separable',()=>{
 const s=make(),r=s.regions[0];for(const kind of ['foundation','construction','trade','finance','diplomacy','military']){const g=startingGuide(s,kind),l=lessonList(s,r,g,t);assert.ok(l.length&&l.every(x=>x.title&&x.instruction&&x.tab));}
});
test('national goals do not create money, resource or prestige',()=>{
 const s=make(),r=s.regions[0],prev=serialize(s);const goals=developmentPaths(s,r,t);assert.ok(goals.some(x=>x[3].some(y=>!y[1])));assert.equal(serialize(s),prev);
});
test('manual projects reserve cargo, reject overlaps, preserve balances on cancellation and completion',()=>{
 const s=make(),r=s.regions[0],a={type:'build',point:r.center,building:'housing',rot:1};
 assert.ok(act(s,a).ok);const x=r.queue[0];assert.ok(x.cargo.boards>0);assert.ok(audit(s).relative<1e-8);
 assert.equal(act(s,a).ok,false);assert.ok(act(s,{type:'stopSite',id:x.siteId}).ok);assert.equal(act(s,{type:'stopSite',id:x.siteId}).ok,false);
 assert.ok(act(s,a).ok);tick(s,r.queue[0].until);assert.ok(r.sites.some(v=>v.rot===1));assert.ok(audit(s).relative<1e-8);
});
test('placed sawmill has delayed inbound and outbound freight and retains balanced stocks after reload',async()=>{
 const {restore}=await import('../src/living.mjs');
 const s=make(),r=s.regions[0];assert.ok(act(s,{type:'build',building:'sawmill',point:r.center}).ok);
 tick(s,r.queue[0].until+1);let x=r.sites.find(x=>x.type==='sawmill'&&!x.estimated&&x.route);
 assert.ok(x.loads.some(l=>!l.out&&l.cargo.timber>0));assert.equal(x.output,0);
 const copy=restore(serialize(s));tick(copy,12);tick(s,12);assert.equal(serialize(copy),serialize(s));
 assert.ok(audit(s).relative<1e-8);assert.ok(audit(s).min>=-1e-6);
});
