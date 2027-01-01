import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
import {gunzipSync} from "node:zlib";
import {createGame,act,tick,metrics,restore,serialize,audit,shipmentPlan,treatyQuote,regionMetrics} from '../src/living.mjs';
import {previewParcel} from '../src/geography.mjs';
import {parseDecision,previewDecision} from '../src/decisions.mjs';
const make=()=>createGame({parcel:previewParcel(147.1,-43.1,30,30,'AUS'),mode:'sandbox',seed:1,capital:10e6});
const balance=s=>{const a=audit(s);assert.ok(a.min>=-1e-6&&a.relative<1e-8&&a.moneyRelative<1e-8&&Math.abs(a.popError)<2&&Math.abs(a.areaError)<1);};
test('Meridian archived 0.3 campaign migrates without resetting money, territory or population; 15-year recovery',()=>{
 const data=JSON.parse(gunzipSync(readFileSync(new URL('./fixtures/meridian-2037-v3.json.gz',import.meta.url))));const s=restore(JSON.stringify(data));
 assert.equal(s.version,4);assert.equal(s.treasury,data.treasury);assert.equal(s.regions.length,2);assert.equal(metrics(s).pop,data.regions.reduce((a,r)=>a+r.people,0));balance(s);
 tick(s,180);const m=metrics(s);assert.ok(m.pop>2970);assert.ok(m.gdp>1.66e6);assert.ok(m.worstWater>.95);assert.ok(m.worstFood>.95);assert.ok(s.regions[1].employment>0);assert.ok(m.rank>100);balance(s);assert.equal(serialize(restore(serialize(s))),serialize(s));
});
test('diplomacy cannot create great power by two deals and ranking quality separated',()=>{const s=make();tick(s);for(const partner of ['GBR','AUS'])assert.ok(act(s,{type:'treaty',partner,years:10,terms:[{kind:'trade'},{kind:'recognition'},{kind:'payment',amount:200000}]}).ok);const m=metrics(s);assert.ok(m.rank>150);assert.ok(m.categoryRanks.diplomacy>100);assert.notEqual(m.rank,m.qualityRank);balance(s);});
test('internal cargo requires stock, fuel, money, capacity and arrives after elapsed time',()=>{const s=make(),r=s.regions[0],p=previewParcel(147.1,-42.82,8,8,'AUS');assert.ok(act(s,{type:'expand',parcel:p,mode:'sandbox',amount:0,years:30}).ok);const other=s.regions[1];const before=other.stock.bread,from=r.stock.bread;const a={type:'send',region:other.id,from:r.id,to:other.id,good:'bread',qty:10,public:true,transport:'land'};const plan=shipmentPlan(s,a);assert.ok(plan.ok,plan.msg);assert.ok(act(s,a).ok);assert.equal(other.stock.bread,before);assert.ok(r.stock.bread<from);assert.equal(s.shipments.at(-1).transport,'road');tick(s);assert.ok(!s.shipments.some(q=>q.good==='bread'));balance(s);});
test('food coverage cannot hide a water crisis; national weighted average and local minimum independent',()=>{const s=make();const p=previewParcel(147.1,-42.82,8,8,'AUS');act(s,{type:'expand',parcel:p,mode:'sandbox',amount:0,years:30});s.regions[1].waterCoverage=0;s.regions[1].food=.2;const m=metrics(s);assert.equal(m.worstWater,0);assert.equal(m.worstFood,.2);assert.ok(m.food>m.worstFood);});
test('charter breaks fuel-import deadlock while debiting physical carrier fuel and money',()=>{const s=make(),r=s.regions[0];const original=r.stock.fuel; r.stock.fuel=0;s.ledger.sink.fuel+=original;const before=s.countries.AUS.stock.fuel;const a={type:'send',region:r.id,from:'AUS',to:r.id,good:'fuel',qty:20,charter:true};assert.ok(act(s,a).ok,s.lastDispatch.msg);assert.equal(r.stock.fuel,0);assert.ok(s.countries.AUS.stock.fuel<before-20);assert.equal(s.shipments.at(-1).transport,'charter');balance(s);});
test('exact transport failure diagnosis for no stock / blockaded route',()=>{const s=make(),r=s.regions[0];const a={region:r.id,from:r.id,to:'AUS',good:'electronics',qty:1};const original=r.stock.electronics;r.stock.electronics=0;s.ledger.sink.electronics+=original;assert.equal(shipmentPlan(s,a).code,'stock');s.blockade=4;assert.equal(shipmentPlan(s,a).code,'blocked');balance(s);});
test('negotiation counter and signature not same action; expiry and money',()=>{const s=make();const a={type:'proposeTreaty',partner:'GBR',years:10,terms:[{kind:'trade'},{kind:'payment',amount:0}]};const cash=s.treasury;assert.ok(treatyQuote(s,a).ok);assert.ok(act(s,a).ok);assert.equal(s.treaties.length,0);assert.equal(s.treasury,cash);assert.ok(act(s,{type:'signTreaty',id:s.negotiations[0].id}).ok);assert.equal(s.treaties.length,1);assert.ok(s.treasury<=cash);balance(s);});
test('compound decision is atomic, preview read-only, unsupported action not silently ignored',()=>{const s=make(),r=s.regions[0],before=serialize(s);const p=parseDecision('Повысить налог до 18% и построить школу',s,r.id);assert.equal(p.action.type,'batch');const q=previewDecision(s,p.action);assert.ok(q.ok,q.msg);assert.equal(serialize(s),before);assert.ok(act(s,p.action).ok);assert.equal(s.tax,.18);const after=serialize(s);assert.ok(!act(s,{type:'batch',actions:[{type:'tax',value:.2},{type:'build',building:'invalid'}]}).ok);assert.equal(serialize(s),after);assert.ok(parseDecision('налог 20% и предоставить льготы',s,r.id).error);balance(s);});
test('private working capital uses household savings and records a loan, with no money creation',()=>{
 const s=make(),r=s.regions[0];r.households+=r.cash;r.cash=0;
 assert.ok(act(s,{type:'policy',region:r.id,policy:{private:true,autoImport:false,autoBuild:false}}).ok);
 tick(s);assert.ok(r.last.householdInvestment>0);assert.ok(r.householdDebt>0);assert.ok(r.employment>0);balance(s);
 const loaded=restore(serialize(s));assert.equal(loaded.regions[0].householdDebt,r.householdDebt);assert.equal(serialize(loaded),serialize(s));
});
test('idle factories do not charge full staffed payroll when their material inputs are unavailable',()=>{
 const s=make(),r=s.regions[0];r.buildings.steelworks=5;
 for(const g of ['ore','coal']){s.ledger.sink[g]+=r.stock[g];r.stock[g]=0;}
 const capacity=regionMetrics(r).jobs;tick(s);
 assert.ok(r.last.plannedJobs<capacity);assert.equal(r.last.production.steel,0);
 assert.ok(r.employment<=r.last.plannedJobs+1e-6);balance(s);
});
test('archipelago has separate regional inventories and conserved territorial transfer',()=>{
 const p=previewParcel(14.35,35.93,40,30,'MLT');assert.ok(p?.parts.length>=2);
 const s=createGame({parcel:p,mode:'sandbox',seed:2,capital:20e6});
 assert.ok(s.regions.length>=2);assert.notEqual(s.regions[0].stock,s.regions[1].stock);
 const area=s.regions.reduce((n,r)=>n+r.area,0);assert.ok(Math.abs(area-p.area)<.001);
 tick(s,2);balance(s);assert.equal(serialize(restore(serialize(s))),serialize(s));
});
