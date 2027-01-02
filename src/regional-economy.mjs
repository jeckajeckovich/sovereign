import {serviceGrid,connectedPlants,coverage as serviceCoverage} from './municipal.mjs';
import {network} from './district.mjs';
import {GOODS,BUILDINGS,CROPS,FOOD,GOVERNMENTS} from './foundation-data.mjs';
import {goods,zeros,add,take,pay,random,note} from './living-world.mjs';
export const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export const sum=xs=>xs.reduce((a,b)=>a+b,0);
export const LAW={education:{cost:12000,delay:6,years:8,infra:'school',ru:'Образование',en:'Education'},health:{cost:15000,delay:5,years:3,infra:'clinic',ru:'Здравоохранение',en:'Healthcare'},tax:{cost:7000,delay:3,years:1,ru:'Налогообложение',en:'Tax administration'},migration:{cost:8000,delay:4,years:2,infra:'housing',ru:'Миграция',en:'Immigration'},labour:{cost:10000,delay:4,years:4,infra:'school',ru:'Трудовая политика',en:'Labour policy'},pension:{cost:12000,delay:6,years:3,ru:'Пенсии',en:'Pensions'},citizenship:{cost:6000,delay:4,years:5,ru:'Натурализация',en:'Naturalization'},environment:{cost:8000,delay:4,years:3,ru:'Экология',en:'Environment'},industry:{cost:14000,delay:6,years:4,infra:'research',ru:'Промышленная политика',en:'Industrial policy'}};
const foodKeys=Object.keys(FOOD),buildingEntries=Object.entries(BUILDINGS),recipeEntries=buildingEntries.filter(([,b])=>b.recipe),foodMass=r=>foodKeys.reduce((a,k)=>a+r.stock[k]*FOOD[k],0);
const areaNeed=k=>['farm','riceFarm','garden'].includes(k)?2:['forestry','mine','copperMine','oilfield','coalMine','quarry'].includes(k) ? .3 : .06;
export function regionMetrics(r){let jobs=0,skillJobs=0,land=0;for(const [k,b] of buildingEntries){const count=r.buildings[k]||0;jobs+=count*b.jobs;skillJobs+=count*b.jobs*(b.skill||0);land+=count*areaNeed(k);}const adults=r.demography?.adult??r.people*.59,workers=Math.max(0,adults*(.92+(r.laws.labour?.progress||0)*.03)-r.army-(r.crew||0)-5*r.queue.filter(x=>x.route).length),port=(r.buildings.port||0)*1300*(.75+.25*r.condition),storage=2000+(r.buildings.warehouse||0)*2200,housing=(r.buildings.housing||0)*650,school=(r.buildings.school||0)*900,health=(r.buildings.clinic||0)*3500;return {jobs,workers,skillJobs,port,storage,housing,school,health,land,landFree:Math.max(0,r.area-land)};}
export function initRegional(r,{old=false}={}){for(const [k] of buildingEntries)r.buildings[k]??=0;for(const k of goods){r.stock[k]??=0;r.price??={};r.price[k]??=GOODS[k].price;r.last.production[k]??=0;r.last.used[k]??=0;}const p=Math.max(0,r.people),ad=.62*p;r.demography??={child:.22*p,adult:ad,elder:.16*p,citizens:p,residents:0,births:0,deaths:0,immigrants:0,emigrants:0};r.crops??={};r.soilCondition??=1;r.wage??=240;r.techLevel??=.12;r.researchProgress??=0;r.gdpWindow??=[];r.housingCoverage??=1;r.waterCoverage??=1;r.privateBuildings??={};r.sites??=[];r.ration??=1;r.policy??={reserveMonths:4,autoImport:false,autoBuild:false,private:false,migrationBudget:50000,source:r.owner};r.stability??=.72;r.last.needed??={};r.last.budget??={};r.last.migration??=0;r.last.reasons??=[];r.deposits.stone??=r.area*3000;r.deposits.copper??=r.area*r.ore*900;r.deposits.timber??=r.area*r.forest*900;r.cohortSkill??=r.educated??p*.14;r.investors??={};r.businessDebt??=0;r.householdDebt??=0;r.last.householdInvestment??=0;r.lastPortThroughput??=0;r.migrationFlows??={};r.lastCashFlow??={};r.infrastructurePolicy??='mixed';r.lastWaterDemand??=p*2;r.last.powerCoverage??=1;r.last.foodCoverage??=r.food;r.last.waterCoverage??=r.waterCoverage;r.last.sales??=0;r.last.wages??=0;r.last.dividends??=0;r.policy.autoTrade??=r.policy.autoImport;r.policy.maxInvestment??=0.15;r.policy.source??=r.owner;
if(old&&!r.crops.wheat&&r.buildings.farm>0)r.crops.wheat={remaining:2,potential:Math.min(r.area*24,r.buildings.farm*900)*r.soil,quality:.8,months:2};return r;}
export function landFor(k){return areaNeed(k);}
export function initState(s){s.populationLedger??={initial:Object.values(s.countries).reduce((n,c)=>n+c.pop,0)+sum(s.regions.map(r=>r.people)),births:0,deaths:0};s.budget??={arrears:0,interestRate:.036,projection:[],history:[],unpaid:0};s.nation.short??=s.nation.name.slice(0,15);s.nation.government??='parliamentary';s.nation.language??='ru';s.nation.currency??='SD';s.nation.constitution??='Basic charter';s.nation.capital??=s.regions[0]?.id||null;s.nation.citizenship??='residence';s.nation.flagSymbol??='★';s.nation.recognition??=s.nation.status==='independent'?'treaty':'unrecognized';s.difficulty??='standard';s.settings??={wars:true,crises:1};s.monthlyForeignService??={};s.visas??=[];s.policies??={};s.timeline??=[];s.organizations??=[];s.negotiations??=[];s.templates??=[];s.nation.economicModel??='mixed';s.last.recovery??=0;for(const r of s.regions)initRegional(r);return s;}
function adjustPopulation(s,r,birth,death,mig=0,emig=0){const d=r.demography;const age1=d.child/(18*12),age2=d.adult/(47*12);d.child+=birth-age1-death*.08;d.adult+=age1-age2-death*.3+mig-emig;d.elder+=age2-death*.62;for(const k of ['child','adult','elder'])d[k]=Math.max(0,d[k]);const total=Math.max(0,r.people+birth-death+mig-emig),raw=d.child+d.adult+d.elder;if(raw>0){const f=total/raw;d.child*=f;d.adult*=f;d.elder*=f;}r.people=total;d.births+=birth;d.deaths+=death;d.immigrants+=mig;d.emigrants+=emig;s.populationLedger.births+=birth;s.populationLedger.deaths+=death;d.citizens=Math.max(0,Math.min(total,d.citizens+birth-death-emig));d.residents=total-d.citizens;}
function sourceMigrant(s,r,m,wanted){const source=s.countries[r.policy.source]||s.countries[r.owner];if(!source||source.pop<1||wanted<.0001)return 0;const budget=Math.min(s.treasury,r.policy.migrationBudget??0),cost=s.treaties.some(t=>t.partner===source.id&&t.until>s.month&&t.terms.some(x=>x.kind==='visa'))?330:450,n=Math.max(0,Math.min(wanted,source.pop*.0005,budget/cost));if(n<.001)return 0;const ratio=n/source.pop;pay(s,r,n*cost,'treasury','households');r.last.expenses+=n*cost;r.last.budget.migration=(r.last.budget.migration||0)+n*cost;pay(source,r,source.households*ratio,'households','households');source.pop-=n;r.educated+=n*clamp(source.productivity*.14,.07,.55);return n;}
// Services sell labour and knowledge, with real payment from foreign firms.
function serviceExports(s,r,utility,skill,factor,localShare){
 let value=0,tourism=0;if(s.war||s.blockade>0||r.food<.55)return {value,tourism};
 const office=r.buildings.office*120*factor*Math.min(1,skill/.25)*utility*(1-localShare),hotel=r.buildings.hotel*90*factor*utility;
 const capacity=office*(900+Math.min(1.5,r.techLevel)*1800)+hotel*900;
 if(capacity<=1)return {value,tourism};
 const agreements=new Set(s.treaties.filter(t=>t.until>s.month&&t.terms.some(z=>z.kind==='trade')).map(t=>t.partner));
 // The local market and treaty partners are distinct sources of demand; renewal improves access rather than switching exports off.
 const partners=[...new Set([...agreements,r.owner,r.policy.source,'USA','GBR','CHN','DEU'].filter(Boolean))];
 let left=capacity;
 for(const id of partners){if(left<=1)break;const c=s.countries[id];if(!c||c.war||c.relation<25)continue;
 const access=agreements.has(id)?1:0.38*Math.max(.15,c.relation/100),connect=r.coastal&&r.buildings.port?1:.65;
 const max=Math.min(Math.max(0,c.gdp*.00008*access*connect-(s.monthlyForeignService[id]||0)),c.cash*.0015);
 const q=pay(c,r,Math.min(max,left*access));if(q<=0)continue;
 s.monthlyForeignService[id]=(s.monthlyForeignService[id]||0)+q;left-=q;value+=q;tourism+=q*(hotel*900/Math.max(1,capacity));c.tradeValue+=q;
 }
 s.tradeValue+=value;s.serviceExports=(s.serviceExports||0)+value;s.last.serviceTrade=(s.last.serviceTrade||0)+value;return {value,tourism,capacity};
}
import {receive,processSites,spatialise,collectRaw} from './freight.mjs';
export function regionTick(s,r,month){initRegional(r);spatialise(r);receive(s,r);const roads=network(r);const prior=r.last;r.last={production:zeros(),used:zeros(),income:0,expenses:0,gdp:0,needed:{},budget:{},reasons:[],migration:0,services:0,unpaid:0,dividends:0,householdInvestment:0};const m=regionMetrics(r),d=r.demography,wage=r.wage,openingCash=r.cash,openingSavings=r.households;
 // Demand-based employment: idle plants do not pay their full installed payroll. Reserve utility
 // staff first, then allocate remaining workers and working capital across actually active capacity.
 const inventoryTarget=(k,b)=>{const out=Object.keys(b.recipe.out)[0];return Math.max(out==='bread'?r.people*.018*4:out==='flour'?Math.max(r.people*.025,r.buildings.bakery*50):Math.max(r.people*.006,b.recipe.rate*r.buildings[k]*3),r.productionTargets?.[out]||0);};
 const plants={}
 for(const k of ['water','power','solar','treatment','recycling'])plants[k]=connectedPlants(r,k,roads)
 const grid=serviceGrid(r,roads)
 r.last.connectedPlants=plants
 const plannedPower=Math.max(1,Math.min(m.jobs,m.workers)*.14+r.people*.012);
 const daylight=clamp(.9-Math.abs(r.center[1])/140,.3,.9);
 const utilization={};
 const desiredWater=Math.max(1,r.people*2+Math.min(m.jobs,m.workers)*.7,(prior.used.water||0)+(prior.needed?.water||0));
 for(const [k,b] of buildingEntries){
   if(!r.buildings[k]){utilization[k]=0;continue;}
   let u=1;
   if(k==='solar')u=Math.min(1,plannedPower/Math.max(1,plants.solar*120*daylight));
   if(k==='power')u=Math.min(1,Math.max(0,plannedPower-plants.solar*120*daylight)/(plants.power*156),r.stock.fuel/Math.max(1,plants.power*12));
   if(k==='water')u=Math.min(1,desiredWater*1.25/Math.max(1,plants.water*10000*r.water*Math.max(.22,r.condition)*(.55+.45*(prior.powerCoverage??1))));
   if(['farm','riceFarm','garden'].includes(k)){const crop=Object.entries(CROPS).find(([,c])=>c.building===k);if(crop){const [g,c]=crop;u=r.crops[g]||(r.center[1]>=0?c.seasonN:c.seasonS).includes(month)?1:.18;}}
   if(b.recipe){const out=Object.keys(b.recipe.out)[0],n=b.recipe.rate*r.buildings[k];u=Math.min(1,Math.max(0,inventoryTarget(k,b)-r.stock[out])/Math.max(.001,n*b.recipe.out[out]));for(const [g,q] of Object.entries(b.recipe.in))u=Math.min(u,(r.stock[g]+r.sites.reduce((v,x)=>v+(x.type===k?x.bin?.[g]||0:0),0))/Math.max(.001,n*q));}
   if(k==='port')u=Math.min(1,.15+(r.lastPortThroughput||0)/Math.max(1,m.port)); // port jobs follow actual use, not number of inherited piers.
   if(k==='warehouse'){const stored=goods.reduce((n,g)=>g==='water'?n:n+r.stock[g],0);u=Math.min(1,.15+stored/Math.max(1,m.storage));}
   if(k==='housing')u=Math.min(1,r.people/Math.max(1,m.housing));
   if(k==='school')u=Math.min(1,d.child/Math.max(1,m.school));
   if(k==='clinic')u=Math.min(1,r.people/Math.max(1,m.health));
   const depositGood={forestry:'timber',mine:'ore',coalMine:'coal',oilfield:'oil',quarry:'stone',copperMine:'copper'}[k];
   if(depositGood&&r.deposits[depositGood]<.1)u=0;
   if(Object.hasOwn(plants,k))u=plants[k]?u*plants[k]/r.buildings[k]:0
   utilization[k]=clamp(u,0,1);
 }
 const vitalKeys=['power','solar','water'],essentialJobs=vitalKeys.reduce((n,k)=>n+r.buildings[k]*BUILDINGS[k].jobs*utilization[k],0);
 const desired=buildingEntries.reduce((n,[k,b])=>n+r.buildings[k]*b.jobs*utilization[k],0);
 const work=Math.max(0,Math.min(m.workers,desired,r.cash/wage)),allocatedVital=Math.min(work,essentialJobs),skilled=clamp(r.educated/Math.max(1,m.workers),0,1);
 const vitalFactor=essentialJobs>0?allocatedVital/essentialJobs*r.condition:0;
 const nonEssentialFactor=desired>essentialJobs?Math.max(0,work-allocatedVital)/(desired-essentialJobs)*r.condition:0;
 const factor=work/Math.max(1,desired)*r.condition,staff=k=>utilization[k]*(vitalKeys.includes(k)?vitalFactor:nonEssentialFactor);
 r.employment=work;r.last.plannedJobs=desired;
const wages=pay(r,r,work*wage,'cash','households');const tax=pay(r,s,wages*clamp(s.tax*(.86+(r.laws.tax?.progress||0)*.14),.05,.45),'households','treasury');r.last.income+=tax;r.last.budget.incomeTax=tax;r.last.wages=wages;let output=0,inputValue=0,industry=0;
const cropsOut=new Set();
const prod=(k,q,industrial=false,source=null)=>{q=Math.max(0,q);
if(source)cropsOut.add(k);
if(!source||!collectRaw(s,r,roads,source,k,q))add(s,r.stock,k,q);r.last.production[k]+=q;output+=q*GOODS[k].price;if(industrial)industry+=q*GOODS[k].price;};
const use=(k,q,intermediate=true)=>{q=Math.max(0,q);const n=take(s,r.stock,k,q);r.last.used[k]+=n;if(intermediate)inputValue+=n*GOODS[k].price;if(q>n+1e-7)r.last.needed[k]=(r.last.needed[k]||0)+(q-n);return n;};
const powerNeed=Math.max(1,work*.14+r.people*.012),solarPower=r.buildings.solar*120*staff('solar')*daylight;
 const power=solarPower+use('fuel',Math.min(r.buildings.power*12*staff('power'),Math.max(0,powerNeed-solarPower)/13))*13,powerCoverage=clamp(power/powerNeed,0,1);
 // Pumping can use gravity/direct engine backup but remains labour, infrastructure and water-resource limited.
 const waterMade=r.buildings.water*10000*staff('water')*r.water*(.55+.45*powerCoverage);prod('water',waterMade);
 const householdWater=use('water',r.people*2,false);r.waterCoverage=clamp(householdWater/Math.max(.001,r.people*2),0,1);
 const industrialDemand=Math.max(0,(work-allocatedVital)*.7),industrialWater=use('water',industrialDemand);
 const industrialCoverage=industrialDemand>0?clamp(industrialWater/industrialDemand,0,1):1;
 const util=Math.min(powerCoverage,industrialCoverage),f=nonEssentialFactor*util*(1+Math.min(.55,r.techLevel*.28+skilled*.17));
 r.last.powerCoverage=powerCoverage;r.last.waterCoverage=r.waterCoverage;r.last.industrialWaterCoverage=industrialCoverage;
 if(factor<.6)r.last.reasons.push(work<m.workers&&work<desired&&openingCash<Math.min(desired,m.workers)*wage?'capital':'workforce');
 if(powerCoverage<.85)r.last.reasons.push('power');if(r.waterCoverage<.95||industrialCoverage<.85)r.last.reasons.push('water');if(r.condition<.65)r.last.reasons.push('wear');
const weather=clamp(.78+random(s)*.44-(s.settings.crises&&random(s)<.018*s.settings.crises ? .4 : 0),.25,1.25),manual=Math.min(1,Math.max(0,work-allocatedVital)/Math.max(1,(r.buildings.farm+r.buildings.riceFarm+r.buildings.garden)*75))*r.condition;
for(const [k,c] of Object.entries(CROPS)){const n=r.buildings[c.building];if(!n)continue;let crop=r.crops[k];if(crop){const needWater=crop.potential*c.water/c.length,irrig=use('water',needWater),moist=clamp(r.water*weather+(needWater?irrig/needWater*.55:0),.08,1.15);const fert=use('fertilizer',crop.potential*.004/c.length),fertile=clamp(.85+fert/Math.max(.01,crop.potential*.004/c.length)*.2,.8,1.1);crop.quality+=moist*fertile*weather*Math.max(0,Math.max(f,manual*.65));crop.months++;crop.remaining--;if(crop.remaining<=0){const qty=crop.potential*clamp(crop.quality/Math.max(1,crop.months),.08,1.15)*r.soilCondition;prod(k,qty,false,c.building);delete r.crops[k];r.soilCondition=clamp(r.soilCondition-.004*(1-(fert>0 ? .7 : 0)),.4,1);if(qty<crop.potential*.28)note(s,'crop-risk',r.name+': низкий урожай '+k,r.name+': poor '+k+' harvest');}}else if((r.center[1]>=0?c.seasonN:c.seasonS).includes(month)){const suitability=k==='rice'?clamp(1-Math.abs(r.center[1])/65,.1,1):1,potential=Math.min(r.area*28,n*c.yield)*r.soil*suitability,seed=use(k,Math.min(potential*c.seed,r.stock[k])*Math.min(1,manual));if(seed>0)r.crops[k]={remaining:c.length,potential:Math.min(potential,seed/c.seed),quality:0,months:0};}}
for(const [g,c] of Object.entries(CROPS))if(!cropsOut.has(g))collectRaw(s,r,roads,c.building,g,0);
r.soilCondition=clamp(r.soilCondition+.001+(r.laws.environment?.progress||0)*.001,0.4,1);
for(const [building,k,rate] of [['forestry','timber',100],['mine','ore',180],['coalMine','coal',130],['oilfield','oil',140],['quarry','stone',400],['copperMine','copper',100]]){const q=Math.min(r.deposits[k],r.buildings[building]*rate*utilization[building]*(building==='forestry'?Math.max(f,manual*.28):f));r.deposits[k]-=q;prod(k,q,false,building);}
r.deposits.timber=Math.min(r.area*r.forest*900,r.deposits.timber+r.area*r.forest*.8);if(r.coastal&&r.buildings.fishery){const q=Math.min(r.buildings.fishery*42*staff('fishery'),r.stock.fuel/.06);use('fuel',q*.06);prod('fish',q,false,'fishery');}
for(const [k,b] of recipeEntries){if(!r.buildings[k])continue;const skillFactor=b.skill?Math.min(1,skilled/b.skill):1;const local=processSites(s,r,k,b,b.recipe.rate*f*skillFactor*utilization[k],g=>CROPS[g]?(r.buildings[CROPS[g].building]||0)*CROPS[g].yield*CROPS[g].seed*.85:0,roads,grid);
 output+=local.made;industry+=local.made;inputValue+=local.used;
 let n=b.recipe.rate*Math.max(0,r.buildings[k]-local.count)*f*skillFactor*utilization[k];const out=Object.keys(b.recipe.out)[0],baseTarget=out==='bread'?r.people*.018*4:out==='flour'?Math.max(r.people*.025,r.buildings.bakery*50):Math.max(r.people*.006,b.recipe.rate*r.buildings[k]*3);const target=Math.max(baseTarget,r.productionTargets?.[out]||0);n=Math.min(n,Math.max(0,target-r.stock[out])/b.recipe.out[out]);for(const [g,q] of Object.entries(b.recipe.in)){const reserve=CROPS[g]?(r.buildings[CROPS[g].building]||0)*CROPS[g].yield*CROPS[g].seed*.85:0;n=Math.min(n,Math.max(0,r.stock[g]-reserve)/q);}if(n<b.recipe.rate*r.buildings[k]*f*utilization[k]*.6)r.last.reasons.push(k+': input/skill');for(const [g,q] of Object.entries(b.recipe.in))use(g,n*q);for(const [g,q] of Object.entries(b.recipe.out))prod(g,n*q,true);}
const demand=r.people*.018*r.ration,needFood=Math.max(.001,r.people*.018);let eaten=0,foodSales=0;for(const [g,ratio] of Object.entries(FOOD)){const seedReserve=CROPS[g]?Math.min(r.stock[g],(r.buildings[CROPS[g].building]||0)*CROPS[g].yield*CROPS[g].seed*.85):0;const q=Math.min(Math.max(0,r.stock[g]-seedReserve),Math.max(0,demand-eaten)/ratio);const unit=r.price[g]*.7;const affordable=Math.min(q,r.households/Math.max(.01,unit));const purchased=use(g,affordable,false);eaten+=purchased*ratio;foodSales+=pay(r,r,purchased*unit,'households','cash');}
r.food=clamp(eaten/needFood,0,1);r.last.foodCoverage=r.food;r.last.foodSales=foodSales;r.housingCoverage=clamp(m.housing/Math.max(1,r.people),0,1);if(r.food<.78)r.last.reasons.push('food');if(r.housingCoverage<.95)r.last.reasons.push('housing');
// Household purchases recirculate wages, without treating stocks or savings as newly minted GDP.
 let retail=0;for(const [g,rate] of [['boards',.001],['medicine',.00005],['electronics',.00004],['fuel',.002],['water',.0]]){
 const q=Math.min(r.stock[g],r.people*rate,r.households*.018/Math.max(1,r.price[g]));if(q>0){const sold=use(g,q,false);retail+=pay(r,r,sold*r.price[g],'households','cash');}}
 // Domestic infrastructure and everyday services have real customers; wages are not a one-way transfer.
 // Service capacity includes staffed commerce, transport and administration, and occupied housing.
 const waterBill=pay(r,r,householdWater*GOODS.water.price,'households','cash');
 const dwellingUnits=Math.min(r.people,m.housing),housingService=dwellingUnits*15*r.condition;
 // Reserve the same paid office hours for domestic clients OR exports.
 const quality=(.35+.65*r.food)*(.45+.55*util)
 const officeHours=r.buildings.office*BUILDINGS.office.jobs*nonEssentialFactor
 const generalWork=Math.max(0,work-officeHours-r.buildings.hotel*BUILDINGS.hotel.jobs*nonEssentialFactor)
 const baseServices=Math.min(generalWork,r.people*.42)*wage*.65*quality+housingService
 const localCapacity=officeHours*skilled*650*quality

 const discretionary=Math.max(0,r.households-r.people*12);
 // Households budget out of disposable earnings. Avoid treating a third
 // of all inherited savings as repeatable monthly demand.
 const recurring=wages-tax+(r.lastHouseholdTransfers||0)
 const disposable=Math.max(0,recurring-foodSales-retail-waterBill)
 // Spread inherited wealth over the same adult lifetime used in cohort ageing.
 const drawdown=Math.max(0,openingSavings-r.people*12)/(47*12)
 // Export-oriented firms fill confirmed foreign orders first. Unused shifts return locally.
 const orders=r.policy.autoTrade?serviceExports(s,r,util,skilled,nonEssentialFactor,0):null
 const foreignShare=orders?.capacity?clamp(orders.value/orders.capacity,0,1):0
 const serviceCap=baseServices+localCapacity*(1-foreignShare)
 const domestic=pay(r,r,Math.min(discretionary,disposable+drawdown,serviceCap),'households','cash')
 const localShare=localCapacity>0?clamp((domestic-baseServices)/localCapacity,0,1):0
 const exports=orders||serviceExports(s,r,util,skilled,nonEssentialFactor,localShare)
 r.last.officeHours={total:officeHours,domestic:officeHours*localShare,exported:exports.capacity?officeHours*(orders?1:1-localShare)*exports.value/exports.capacity:0}
 r.last.serviceExports=exports.value
 r.last.services=domestic+exports.value;r.last.industry=industry;r.last.sales=foodSales+retail+domestic+exports.value+waterBill;
 // Cash-basis business tax: paid imports and payroll offset both local
 // and foreign sales. Carry unused costs across shipment boundaries.
 const receipts=r.exportInvoices||0,purchases=r.importInvoices||0
 r.exportInvoices=0;r.importInvoices=0
 const upkeep=buildingEntries.reduce((n,[k,b])=>n+(r.buildings[k]||0)*b.upkeep*.45,0),done=pay(r,r,upkeep,'cash','households');
 r.last.upkeepPaid=done
 const margin=r.last.sales+receipts-wages-purchases-done-(r.unrecoveredCosts||0)
 r.unrecoveredCosts=Math.max(0,-margin)
 r.last.goodsExports=receipts;r.last.goodsImports=purchases
 r.last.taxableSurplus=Math.max(0,margin)
 const revenueTax=pay(r,s,r.last.taxableSurplus*.06,'cash','treasury');r.last.income+=revenueTax;r.last.budget.businessTax=revenueTax;
 // Investor dividends are actual cash remittances, limited to operating surplus and liquidity.
 const surplus=Math.max(0,margin-revenueTax);for(const [id,investment] of Object.entries(r.investors)){const c=s.countries[id];if(!c)continue;const q=pay(r,c,Math.min(surplus*.06,investment*.005,Math.max(0,r.cash-wages*3)));r.last.dividends=(r.last.dividends||0)+q;}
 if(r.householdDebt>0&&surplus>0){const available=Math.max(0,r.cash-wages*2),interest=r.householdDebt*.003;
 const paid=pay(r,r,Math.min(available,surplus*.10,interest+r.householdDebt*.008),'cash','households');r.householdDebt=Math.max(0,r.householdDebt-Math.max(0,paid-interest));}
 if(r.businessDebt>0){const interest=r.businessDebt*.004,available=Math.max(0,r.cash-wages*2);const repayment=Math.min(available,interest+r.businessDebt*.005);const paid=pay(r,s.bank,repayment);r.businessDebt=Math.max(0,r.businessDebt-Math.max(0,paid-interest));r.businessArrears=Math.max(0,interest-paid);}
 
const repairNeed=Math.max(0,(1-r.condition)*Math.min(3,work*.00008)),repair=done>=upkeep*.98?use('equipment',repairNeed):0;
 r.condition=clamp(r.condition+(done>=upkeep*.98 ? .003 : -.015)-.003+(repairNeed>0?repair/repairNeed*.006:0)-(s.war ? .003 : 0),.22,1);
const publicCost=r.people*5,publicPaid=pay(s,r,publicCost,'treasury','households');r.last.expenses+=publicPaid;r.last.budget.administration=publicPaid;r.lastHouseholdTransfers=publicPaid+done;r.last.unpaid+=publicCost-publicPaid;
for(const [k,l] of Object.entries(r.laws)){const def=LAW[k];if(!def||s.month<l.start)continue;const infra=def.infra?clamp((r.buildings[def.infra]||0)*(def.infra==='housing'?650:def.infra==='clinic'?3500:900)/Math.max(1,r.people),0,1):1;const expense=Math.max(100,r.people*(k==='pension'?3:1.8)),paid=l.repealed?0:pay(s,r,expense,'treasury','households'),cover=infra*paid/expense;r.last.expenses+=paid;r.last.budget[k]=paid;l.coverage=clamp(l.coverage+(cover-l.coverage)/24,0,1);l.progress=clamp(l.progress+(l.coverage-l.progress)/(def.years*12),0,1);if(l.repealed&&l.coverage<.001&&l.progress<.001)delete r.laws[k];}
const edu=r.laws.education?.progress||0,health=r.laws.health?.progress||0,migration=r.laws.migration?.progress||0;const schooling=Math.min(1,m.school/Math.max(1,d.child)),universities=r.buildings.university*65*factor,training=Math.min(d.adult*.003*edu*schooling+.12*universities,r.people-r.educated);r.educated=clamp(r.educated*(1-.0007)+training,0,r.people);const res=r.buildings.research*90*factor*skilled*util,materials=use('equipment',Math.min(r.stock.equipment,res*.0015));r.researchProgress+=Math.min(res,materials/.0015)*.00008;r.techLevel=clamp(r.techLevel+r.researchProgress*.0002,.05,1.5);r.researchProgress*=.995;
const homes=r.sites.filter(x=>x.type==='housing');
 const served=k=>homes.reduce((v,x)=>v+serviceCoverage(r,k,x.point,grid),0);
 const householdCount=Math.max(1,r.buildings.housing);
 const residential=k=>(served(k)+Math.max(0,householdCount-homes.length)*serviceCoverage(r,k,r.center,grid))/householdCount;
 r.last.sanitation=(residential('sewer')+residential('waste'))/2;
 r.last.access=Math.min(residential('water'),residential('power'));
 const living=clamp(Math.min(r.food,r.waterCoverage,r.housingCoverage,.85+.15*r.last.access),0,1);
 const births=Math.min(d.adult*.0022,r.people*.0011)*clamp(living,.2,1);
 const naturalDeaths=d.child*.00013+d.adult*.00024+d.elder*.00225;
 const deaths=Math.min(r.people,Math.max(0,naturalDeaths*(1-health*.18-.10*r.last.sanitation)+r.people*((1-r.food)*.0026+(1-r.waterCoverage)*.0008+(s.war ? .0008 : 0))));
 let immigration=0,emigration=0;
 // Only funded vacancies can support migration. Compare payroll against active
 // demand, not nameplate capacity of idle and seasonal businesses.
 const funded=Math.min(desired,openingCash/wage);
 const vacancies=Math.max(0,funded-m.workers),housingFree=Math.max(0,m.housing-r.people);
 const costIndex=clamp(Object.keys(FOOD).reduce((n,k)=>n+r.price[k]/GOODS[k].price,0)/Object.keys(FOOD).length,.55,2.8);
 const source=s.countries[r.policy.source]||s.countries[r.owner],annual=source?.gdp/Math.max(1,source?.pop||1)||1500;
 const netWage=wage*(1-s.tax)/costIndex,sourceWage=Math.max(70,annual*.48/12);
 const access=r.coastal?Math.min(1,.55+r.buildings.port*.2):Math.min(1,.5+r.buildings.road*.18);
 const attractiveness=clamp(netWage/sourceWage,.06,2.5)*r.stability*access*(.7+.3*Math.min(1,m.school/Math.max(1,d.child)))*(.75+.25*Math.min(1,m.health/Math.max(1,r.people)));
 r.last.migrationFactors={vacancies,housingFree,netWage,sourceWage,attractiveness,food:r.food,water:r.waterCoverage,stability:r.stability,access};
 if(migration>.04&&living>.85&&r.condition>.45&&housingFree>0&&!s.war){
  const labor=Math.min(housingFree,vacancies*.45,(r.people*.009+24)*migration*attractiveness);
  const family=Math.min(Math.max(0,housingFree-labor),d.residents*.0015*migration);
  const student=Math.min(Math.max(0,housingFree-labor-family),r.buildings.university*2*migration*attractiveness);
  immigration=sourceMigrant(s,r,m,labor+family+student);
  if(immigration>0){const key=source.id,flow=r.migrationFlows[key]??={labour:0,family:0,student:0,departed:0};const combined=labor+family+student;flow.labour+=immigration*labor/combined;flow.family+=immigration*family/combined;flow.student+=immigration*student/combined;}
 }
 const payrollGap=1-work/Math.max(.001,Math.min(desired,m.workers));
 const coverage=desired>0?payrollGap:1;
 r.payrollHistory??=[];r.payrollHistory.push(coverage);
 if(r.payrollHistory.length>6)r.payrollHistory.shift();
 const unpaidShare=sum(r.payrollHistory)/r.payrollHistory.length;
 const unmetNeeds=1-living;
 r.last.migrationFactors={...r.last.migrationFactors,unpaidShare,unmetNeeds,workers:m.workers,desired,funded};
 if(living<.75||unpaidShare>.55){const origin=s.countries[r.owner];emigration=Math.min(d.adult*.006,r.people*Math.max(unmetNeeds,unpaidShare)*.003);const ratio=emigration/Math.max(1,r.people);origin.pop+=emigration;pay(r,origin,r.households*ratio,'households','households');r.educated*=1-ratio;const flow=r.migrationFlows[origin.id]??={labour:0,family:0,student:0,departed:0};flow.departed+=emigration;}
 r.last.populationChange={births,deaths,immigration,emigration};adjustPopulation(s,r,births,deaths,immigration,emigration);const natural=r.laws.citizenship?.progress||0;const nat=Math.min(r.demography.residents,r.demography.residents*natural/60);r.demography.citizens+=nat;r.demography.residents-=nat;r.last.migration=immigration-emigration;r.stability=clamp(r.stability+(.65*r.food+.2*r.housingCoverage+.15*r.waterCoverage-.82)*.009-(s.war ? .009 : 0),.05,1);
if(r.army){const armyCost=r.army*(s.war?125:55),paid=pay(s,r,armyCost,'treasury','households');r.last.expenses+=paid;r.last.budget.defense=paid;r.last.unpaid+=armyCost-paid;const fuel=use('fuel',r.army*(s.war ? .035 : .007)),food=use('bread',r.army*.012,false),ammo=use('ammo',r.army*(s.war ? .009 : .001)),med=use('medicine',r.army*(s.war ? .0008 : .0001));if(paid<armyCost*.8||s.war&&(fuel<r.army*.02||food<r.army*.01||ammo<r.army*.005||med<r.army*.0004))r.army=Math.max(0,Math.floor(r.army*(s.war ? .96 : .99)));}
for(const k of goods){take(s,r.stock,k,r.stock[k]*GOODS[k].spoil*.35);const reference=(r.last.used[k]||0)+(FOOD[k]?r.people*.005:k==='water'?r.people*2:r.people*.0005);r.price[k]=GOODS[k].price*clamp(1+(reference*4-r.stock[k])/Math.max(1,reference*4)*.7,.55,2.8);}
const stockTotal=goods.filter(k=>k!=='water').reduce((n,k)=>n+r.stock[k],0);if(stockTotal>m.storage)for(const k of goods)if(k!=='water')take(s,r.stock,k,r.stock[k]*(stockTotal-m.storage)/stockTotal*.25);const tank=Math.max(2000,r.buildings.water*18000);if(r.stock.water>tank)take(s,r.stock,'water',r.stock.water-tank);
r.queue=r.queue.filter(q=>{if(q.until>s.month)return true;for(const [k,n] of Object.entries(q.cargo||{}))take(s,q.cargo,k,n);r.buildings[q.building]++;if(q.private)r.privateBuildings[q.building]=(r.privateBuildings[q.building]||0)+1;r.sites.push({type:q.building,private:!!q.private,...(q.route?{route:q.route,length:q.length,rot:q.rot}:{}),built:s.month,point:q.point||r.center});note(s,'construction',r.name+': '+BUILDINGS[q.building].ru+' построен',r.name+': '+BUILDINGS[q.building].en+' completed');return false;});
r.last.gdp=Math.max(0,output-inputValue)+domestic+exports.value;r.gdpWindow.push(r.last.gdp);if(r.gdpWindow.length>12)r.gdpWindow.shift();r.gdp=sum(r.gdpWindow)/r.gdpWindow.length;r.last.foodReserve=foodMass(r)/Math.max(1,needFood);r.lastPortThroughput=r.portUsed||0;r.lastCashFlow={openingCash,closingCash:r.cash,openingSavings,closingSavings:r.households,wages,taxes:tax+revenueTax,sales:r.last.sales,dividends:r.last.dividends||0,net:r.cash-openingCash};return r;}

export function populationForecast(r){const net=(r.last.migration||0)+r.people*(.0011*Math.min(r.food,r.waterCoverage,r.housingCoverage)-.00062);const rate=clamp(net/Math.max(1,r.people),-.02,.012);return [5,10,25].map(years=>({years,central:Math.max(0,r.people*Math.pow(1+rate,years*12)),low:Math.max(0,r.people*Math.pow(1+rate-.0015,years*12)),high:r.people*Math.pow(1+rate+.0015,years*12)}));}
