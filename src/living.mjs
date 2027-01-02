import {delegatedPlot,supplyRequest,develop,zone,unload,dray,quay} from './municipal.mjs';
import {spatialise} from "./freight.mjs";
import {plan,footprint,distance} from './district.mjs';
import {GOODS,BUILDINGS,START_YEAR,FINITE,GOVERNMENTS,FOOD} from './foundation-data.mjs';
import {GEO,canonicalParcel,overlaps,route,landlocked,portPoint,regionAt,inside,ownerAt} from './geography.mjs';
import {goods,zeros,random,add,take,pay,note,makeWorld,foreignTick,need} from './living-world.mjs';
import {LAW,regionMetrics,regionTick,initState,initRegional,landFor} from './regional-economy.mjs';
export {goods,LAW,regionMetrics};
export const VERSION=4;
const sum=xs=>xs.reduce((a,b)=>a+b,0), clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export const SHIPS={feeder:{cap:500,speed:450,cost:180000,upkeep:1700,crew:14,fuel:.0003},freighter:{cap:2200,speed:500,cost:680000,upkeep:4500,crew:28,fuel:.00065}};
const modes={purchase:1,lease:.32,autonomy:.45,independence:.8,sandbox:0};
export function date(s){return {year:START_YEAR+Math.floor(s.month/12),month:s.month%12+1};}
export function offerParcel(s,p,mode='purchase',amount=p?.cost,years=30){if(!p||!GEO[p.owner]||!Object.hasOwn(modes,mode)||!Number.isFinite(amount)||amount<0||!Number.isInteger(years)||years<5||years>99)return {result:'invalid'};
if(mode==='sandbox')return {result:'accepted',amount:0,mode,years};const c=s?.countries[p.sovereign],g=GEO[p.owner];if(p.area>g.area*.18||p.people>g.pop*.18||g.status==='Indeterminate')return {result:'refused',reason:'Strategic share exceeds 18%'};const relation=c?.relation??55;const floor=Math.ceil(p.cost*modes[mode]*(1+p.risk*.5+(50-relation)/160));if(relation<18)return {result:'refused',reason:'Relations too low'};return amount>=floor?{result:'accepted',amount,mode,years}:{result:'counter',amount:floor,mode,years};}
function newRegion(s,p,part,i,initial=false){const raw=s.countries[p.owner],area=part.area,ratio=clamp(area/Math.max(.001,raw.area),0,1),people=raw.pop*ratio;
const r={id:'R'+s.next++,name:GEO[p.owner].name+' / '+(i+1),center:part.center,portPoint:part.portPoint||null,area,people,child:people*.22,educated:people*.14,coastal:part.coastal,soil:p.soil,water:p.water,forest:p.forest,ore:p.ore,coal:p.coal,oil:p.oil,climate:p.climate,owner:p.owner,geometry:part.geometry,stock:zeros(),deposits:{ore:area*p.ore*3200,coal:area*p.coal*3200,oil:area*p.oil*3000,timber:area*p.forest*900,stone:area*3000,copper:area*p.ore*900},buildings:Object.fromEntries(Object.keys(BUILDINGS).map(k=>[k,0])),cash:0,households:0,condition:1,queue:[],laws:{},food:1,employment:0,army:0,last:{production:zeros(),used:zeros(),income:0,expenses:0,gdp:0},gdp:0,portUsed:0};
raw.pop-=people;raw.area-=area;for(const k of goods){const q=raw.stock[k]*ratio;raw.stock[k]-=q;r.stock[k]=q;}for(const k of FINITE){const q=Math.min(raw.deposits[k],r.deposits[k]);raw.deposits[k]-=q;r.deposits[k]=q;}for(const k of ['cash','households'])pay(raw,r,raw[k]*ratio,k,k);raw.gdp*=1-ratio;raw.army=Math.max(0,Math.floor(raw.army*(1-ratio)));raw.port=Math.max(1,raw.port*(1-ratio));
const scale=people>0?Math.max(1,Math.ceil(people/2200)):0;for(const k of ['farm','mill','bakery','power','water','housing','warehouse'])r.buildings[k]=scale;r.buildings.housing=Math.max(initial?1:0,Math.ceil(people/650));r.buildings.port=r.coastal?scale:0;r.buildings.forestry=scale?1:0;r.buildings.sawmill=scale?1:0;r.buildings.clinic=Math.floor(scale/3);
if(initial){ // Explicit founding endowment transferred from founding fund, goods booked as an initial source.
const start={wheat:people*.12,flour:people*.035,bread:people*.045,timber:people*.012,boards:people*.025,ore:people*.005,coal:people*.008,steel:people*.015,equipment:people*.006,oil:people*.005,fuel:people*.14,rice:people*.028,vegetables:people*.018,fish:people*.005,water:people*3,stone:Math.max(120,people*.03),cement:Math.max(50,people*.02),fertilizer:Math.max(3,people*.005),electronics:people*.001,medicine:people*.001,arms:people*.001,ammo:people*.003};for(const k of goods)add(s,r.stock,k,start[k]||0);pay(s.bank,r,Math.max(70000,people*500));pay(s.bank,r,Math.max(15000,people*140),'cash','households');}
initRegional(r);spatialise(r,true);if(!initial){const primary=s.regions[0];if(primary){r.policy={...primary.policy,source:p.owner};r.name=GEO[p.owner].name+' / '+(s.regions.length+i+1);}}if(initial&&r.buildings.farm)r.crops.wheat={remaining:2,potential:Math.min(r.area*24,r.buildings.farm*900)*r.soil,quality:.8,months:2};return r;}
function acquire(s,p,decision,initial=false){const seller=s.countries[p.sovereign];if(!seller||!s.countries[p.owner]||s.countries[p.owner].area+1e-5<p.area||s.treasury<decision.amount||s.parcels.some(x=>overlaps(x,p))||s.regions.length+p.parts.length>80)return false;if(decision.mode!=='sandbox'&&seller.pop<0)return false;
pay(s,seller,decision.amount,'treasury','treasury');const regions=p.parts.map((part,i)=>newRegion(s,p,part,i,initial));for(const r of regions)s.regions.push(r);s.parcels.push({...p,mode:decision.mode,until:decision.mode==='lease'?s.month+decision.years*12:null,regions:regions.map(r=>r.id)});note(s,'territory','Договор: '+GEO[p.owner].ru+' · '+p.area.toFixed(1)+' км²','Territory '+GEO[p.owner].name+' · '+p.area.toFixed(1)+' km²');return true;}
export function createGame({parcel,mode='sandbox',name='New Sovereign',flag='#d4af64',seed=1,amount,years=30,capital,settlers=0,difficulty='standard',government='parliamentary',language='ru',currency='SD',short,flagSymbol='★',constitution='Basic charter',crises=1,wars=true}={}){parcel=canonicalParcel(parcel);if(!parcel)throw Error('Select land');const s={version:VERSION,month:0,rng:seed>>>0,next:1,nation:{name:String(name).slice(0,60)||'New Sovereign',short:String(short||name).slice(0,15),flag:/^#[0-9a-f]{6}$/i.test(flag)?flag:'#d4af64',flagSymbol:String(flagSymbol).slice(0,4),government:Object.hasOwn(GOVERNMENTS,government)?government:'parliamentary',language:['ru','en'].includes(language)?language:'ru',currency:String(currency).slice(0,8),constitution:String(constitution).slice(0,120),status:['purchase','independence'].includes(mode)?'independent':mode==='sandbox'?'disputed':mode},treasury:0,debt:0,bank:{cash:1e13},countries:makeWorld(),regions:[],parcels:[],ships:[],shipyards:[],shipments:[],foreignShipments:[],contracts:[],treaties:[],events:[],history:[],ledger:{source:zeros(),sink:zeros(),initial:zeros(),money:0},tax:.15,war:null,blockade:0,default:false,everDefault:false,last:{income:0,expenses:0,trade:0},tradeValue:0,tradeDelivered:0,tech:.1,recognitions:0};s.difficulty=['easy','standard','hard','realistic'].includes(difficulty)?difficulty:'standard';s.settings={crises:clamp(Number(crises)||0,0,2),wars:!!wars};initState(s);const d=offerParcel(s,parcel,mode,amount??parcel.cost*1.5,years);if(d.result!=='accepted')throw Error('Territorial offer not accepted: '+d.result);
s.ledger.initial=material(s);s.ledger.money=moneyTotal(s);const base=Math.max(d.amount+1e6,parcel.people*1100+450000),factor=({easy:1.7,standard:1,hard:.78,realistic:.65})[s.difficulty];const seedCapital=mode==='sandbox'&&Number.isFinite(capital)?clamp(capital,10000,5e9):Math.max(d.amount+200000,base*factor);pay(s.bank,s,seedCapital,'cash','treasury');if(!acquire(s,parcel,d,true))throw Error('Cannot establish');if(s.regions.some(r=>r.coastal)){const r=s.regions.find(r=>r.coastal);s.ships.push(makeShip(s,'feeder',r.id,false));}s.recognitions=['purchase','independence'].includes(mode)?1:0;s.nation.capital=s.regions[0]?.id;s.nation.recognition=s.recognitions?'treaty':'unrecognized';if(mode==='sandbox'&&Number.isFinite(settlers)&&settlers>0){const r=s.regions[0],origin=s.countries[parcel.owner],q=Math.min(Math.floor(settlers),Math.floor(origin.pop),Math.floor(s.treasury/750),100000);if(q>0){const ratio=q/Math.max(1,origin.pop);origin.pop-=q;pay(origin,r,origin.households*ratio,'households','households');pay(s,r,q*750,'treasury','households');r.people+=q;r.demography.adult+=q;r.demography.residents+=q;}}note(s,'found','Основано '+s.nation.name,'Founded '+s.nation.name);return s;}
function makeShip(s,type,home,leased){return {id:'S'+s.next++,type,home,condition:1,busyUntil:0,leased,until:leased?s.month+12:null};}
import {stores} from './freight.mjs';
export function material(s){const z=zeros();for(const r of s.regions)for(const bin of stores(r))for(const [k,v] of Object.entries(bin))z[k]+=v;for(const o of [...Object.values(s.countries),...s.regions])for(const k of goods)z[k]+=o.stock[k];for(const r of s.regions)for(const x of r.queue)for(const [k,n] of Object.entries(x.cargo||{}))z[k]+=n;for(const sh of [...s.shipments,...s.foreignShipments])z[sh.good]+=sh.qty;return z;}
export function moneyTotal(s){let t=s.bank.cash+s.treasury;for(const c of Object.values(s.countries))t+=c.cash+c.households+c.treasury;for(const r of s.regions)t+=r.cash+r.households;return t;}
export function audit(s){const z=material(s),errors=Object.fromEntries(goods.map(k=>[k,z[k]-s.ledger.initial[k]-s.ledger.source[k]+s.ledger.sink[k]]));let min=Math.min(s.treasury,s.bank.cash);for(const c of [...Object.values(s.countries),...s.regions])min=Math.min(min,c.cash,c.households,c.treasury??Infinity,...Object.values(c.stock));const totalPop=Object.values(s.countries).reduce((n,c)=>n+c.pop,0)+sum(s.regions.map(r=>r.people)),popError=s.populationLedger?totalPop-s.populationLedger.initial-s.populationLedger.births+s.populationLedger.deaths:0,areaError=sum(Object.values(s.countries).map(c=>c.area))+sum(s.regions.map(r=>r.area))-sum(Object.values(GEO).map(g=>g.area));return {errors,money:moneyTotal(s)-s.ledger.money,min,popError,areaError,relative:Math.max(...goods.map(k=>Math.abs(errors[k])/Math.max(1,s.ledger.initial[k]+s.ledger.source[k]))),moneyRelative:Math.abs(moneyTotal(s)-s.ledger.money)/s.ledger.money};}
const byRegion=(s,id)=>s.regions.find(r=>r.id===id);
function endpoint(s,id,near){const r=byRegion(s,id);if(r)return {obj:r,point:r.center,seaPoint:r.portPoint||null,port:r.coastal?regionMetrics(r).port:0,region:true};const c=s.countries[id],g=GEO[id];if(!c||!g)return null;const pt=landlocked.has(id)?null:portPoint(g,near||g.label);return {obj:c,point:g.label,seaPoint:pt,port:pt?c.port:0,region:false};}
function totalTariff(partner,good,qty,s){const preference=s.treaties.some(t=>t.partner===partner.id&&t.terms.some(x=>x.kind==='trade'));return partner.price[good]*qty*(preference ? .015 :(s.tariff??.045));}
// Plans and execution share one validation path. External carriers are paid and consume their own physical fuel.
export function shipmentPlan(s,a){
 const r=byRegion(s,a.region),from=endpoint(s,a.from,r?.center),to=endpoint(s,a.to,r?.center),good=a.good;
 const fail=(code,msg,en)=>({ok:false,code,msg,en});
 if(!r||!from||!to||a.from===a.to||!GOODS[good]||!Number.isFinite(a.qty)||a.qty<=0||(!from.region&&!to.region)||![a.from,a.to].includes(r.id))return fail('invalid','Некорректные параметры поставки','Invalid shipment parameters');
 const goodsFrom=from.obj,goodsTo=to.obj,international=!from.region||!to.region,partner=from.region?to.obj:from.obj;
 if(international&&(s.war?.partner===partner.id||s.blockade>0))return fail('blocked','Маршрут закрыт блокадой или конфликтом','Route closed by blockade or conflict');
 if(goodsFrom.stock[good]<.01)return fail('stock','У отправителя нет товара','Origin has no cargo stock');
 const home=endpoint(s,r.id),closed=s.closedCanals||[];
 let sea=a.transport!=='land'&&from.port>0&&to.port>0&&!!from.seaPoint&&!!to.seaPoint;
 let lane=sea?route(from.seaPoint,to.seaPoint,true,closed):null, reposition=null,returnLeg=null,ship=null,carrier=null;
 if(lane){
   ship=s.ships.find(v=>v.home===r.id&&v.busyUntil<=s.month&&v.condition>=.15&&(!v.leased||v.until>s.month));
   if(ship){reposition=route(home.seaPoint,from.seaPoint,true,closed);returnLeg=route(to.seaPoint,home.seaPoint,true,closed);if(!reposition||!returnLeg)ship=null;}
   if(!ship&&a.charter!==false){carrier=international?partner:s.countries[r.owner];reposition={km:0,points:[from.seaPoint]};returnLeg={km:lane.km,points:[to.seaPoint,from.seaPoint]};}
   if(!ship&&!carrier)return fail('ship','Нет свободного судна; включите чартер','No available vessel; enable charter');
 }else{
   if(a.transport==='sea')return fail('port','Нет доступного морского маршрута или порта','No available sea route or port');
   sea=false;lane=route(from.point,to.point,false);
   // Foreign stocks are national aggregates. Deliver via a modelled local depot on the host's same landmass,
   // not from a country's remote centroid. Require a real land segment and charge distance/fuel.
   if(!lane&&international&&partner.id===r.owner){
    let depot=null;for(const radius of [.08,.18,.32,.55]){for(let j=0;j<8;j++){const q=[r.center[0]+Math.cos(j*Math.PI/4)*radius/Math.max(.25,Math.cos(r.center[1]*Math.PI/180)),r.center[1]+Math.sin(j*Math.PI/4)*radius];if(ownerAt(q)?.id===partner.id&&!regionAt(s,q)){const path=from.region?route(r.center,q,false):route(q,r.center,false);if(path){depot=q;lane=path;break;}}}if(depot)break;}
    if(depot){if(from.region)to.point=depot;else from.point=depot;}
   }
   if(!lane)return fail('route','Нет непрерывного сухопутного маршрута; используйте порт и перегрузку','No continuous land route; use a port and transshipment');
   const sameHost=(from.region?from.obj.owner:from.obj.id)===(to.region?to.obj.owner:to.obj.id);
   const hubs=(from.region?from.obj.buildings.road:0)+(to.region?to.obj.buildings.road:0);
   if(!sameHost&&!hubs&&lane.km>120)return fail('road','Нет транспортного узла для дальнего сухопутного маршрута','No transport hub for long-distance land route');
   reposition={km:0,points:[from.point]};returnLeg={km:0,points:[to.point]};
   carrier=r.stock.fuel>.1?r:international?partner:s.countries[r.owner];
   if(!carrier)return fail('fuel','Нет перевозчика с доступом к топливу','No carrier with fuel');
 }
 const spec=ship?SHIPS[ship.type]:null,portRoom=sea?Math.min(from.port-(from.obj.portUsed||0),to.port):Infinity;
 const limit=sea?Math.min(ship?spec.cap*ship.condition:Math.max(100,Math.min(1000,(carrier.port||500)*.05)),portRoom):Math.max(25,Math.min(500+r.buildings.road*600,r.people*.12+100));
 const used=sea&&!ship?(carrier.charterUsed||0):!sea?(r.roadUsed||0):0,cap=Math.max(0,limit-used);
 if(cap<.01)return fail('capacity','Пропускная способность исчерпана в этом месяце','Transport capacity exhausted this month');
 const feeder=sea&&from.region?quay(from.obj):null;
 if(sea&&from.region&&!feeder)return fail('road','Дорога к порту закрыта','Port road closed');
 const availableTrucks=feeder?feeder.limit-(from.obj.dispatchUsed||0):Infinity;
 if(availableTrucks<.01)return fail('capacity','Все грузовики заняты','Port trucks busy');
 const marketLimit=international&&from.region?Math.max(0,need(partner,good)*9-partner.stock[good]):Infinity;
 let quantity=Math.min(a.qty,cap,availableTrucks,goodsFrom.stock[good],marketLimit);
 if(quantity<=.01)return fail('demand','У покупателя нет дополнительного спроса','Buyer has no additional demand');
 let fuel=sea?(reposition.km+lane.km+returnLeg.km)*(spec?.fuel??.00045):lane.km*.0005*quantity;
 let fuelOwner=ship?r:carrier;
 const fuelAvailable=()=>fuelOwner.stock.fuel-(goodsFrom===fuelOwner&&good==='fuel'?quantity:0);
 if(fuelAvailable()+1e-8<fuel){
   // An empty local bunker is not a deadlock: a charter can transport fuel using its own reserves.
   if(sea&&ship&&a.charter!==false){carrier=international?partner:s.countries[r.owner];if(carrier){ship=null;fuelOwner=carrier;reposition={km:0,points:[from.seaPoint]};returnLeg={km:lane.km,points:[to.seaPoint,from.seaPoint]};quantity=Math.min(quantity,Math.max(0,Math.min(1000,(carrier.port||500)*.05)-(carrier.charterUsed||0)));fuel=lane.km*2*.00045;}}
   else if(!sea&&fuelOwner===r){fuelOwner=carrier=international?partner:s.countries[r.owner];}
 }
 if(quantity<=.01||!fuelOwner||fuelAvailable()+1e-8<fuel)return fail('fuel','Перевозчику не хватает топлива','Carrier does not have enough fuel');
 const preferential=international&&s.treaties.some(t=>t.partner===partner.id&&t.until>s.month&&t.terms.some(x=>x.kind==='trade'));
 const spread=preferential?.04:.08,unit=international?partner.price[good]*(from.region?1-spread:1+spread):(goodsFrom.price[good]||GOODS[good].price);
 const tariff=international&&!from.region?totalTariff(partner,good,quantity,s):0,total=unit*quantity;
 const freight=quantity*(12+lane.km*.006)*(ship?1:1.23)+lane.transit.length*200+fuel*(fuelOwner.price?.fuel||GOODS.fuel.price);
 const payer=from.region&&to.region?goodsTo:goodsTo,publicFund=!!a.public&&to.region&&payer.cash<total+freight+tariff;
 if(publicFund?s.treasury<total+freight+tariff:payer.cash<total+freight+tariff)return fail('money','Не хватает средств на товар и перевозку','Insufficient funds for cargo and freight');
 const speed=sea?(ship?SHIPS[ship.type].speed*30:12000):4000;
 return {ok:true,quantity,fuel,fuelOwner,payer,publicFund,goodsFrom,goodsTo,r,from,to,ship,carrier,sea,lane,reposition,returnLeg,international,freight,tariff,total,feeder,eta:s.month+(feeder?.months||0)+Math.max(1,Math.ceil((reposition.km+lane.km)/speed)),back:Math.ceil(returnLeg.km/speed)};
}
function dispatch(s,a){const plan=shipmentPlan(s,a);s.lastDispatch=plan.ok?{ok:true,qty:plan.quantity,cost:plan.total+plan.freight+plan.tariff,eta:plan.eta}:{ok:false,code:plan.code,msg:plan.msg,en:plan.en};if(!plan.ok)return false;
 const {quantity,fuel,fuelOwner,payer,publicFund,goodsFrom,goodsTo,r,from,to,ship,carrier,sea,lane,reposition,international,freight,tariff,total,eta,back}=plan;
 if(publicFund){const q=pay(s,payer,total+freight+tariff,'treasury','cash');s.last.expenses+=q;s.last.recovery=(s.last.recovery||0)+q;}
 // Record settled invoices exactly once, including manual orders between ticks.
 if(international){
  if(from.region)goodsFrom.exportInvoices=(goodsFrom.exportInvoices||0)+total
  if(to.region)goodsTo.importInvoices=(goodsTo.importInvoices||0)+total+tariff+freight
 }
 pay(payer,goodsFrom,total);if(carrier&&carrier!==r){pay(payer,carrier,freight);}else{pay(payer,r,freight*.75,'cash','households');pay(payer,s.bank,freight*.25);}
 if(tariff){pay(payer,s,tariff,'cash','treasury');s.last.income+=tariff;s.last.tariff=(s.last.tariff||0)+tariff;}
 take(s,fuelOwner.stock,'fuel',fuel);goodsFrom.stock[a.good]-=quantity;
 if(sea)from.obj.portUsed=(from.obj.portUsed||0)+quantity;
 if(sea&&!ship)carrier.charterUsed=(carrier.charterUsed||0)+quantity;if(!sea)r.roadUsed=(r.roadUsed||0)+quantity;
 const id='C'+s.next++;if(ship){ship.busyUntil=eta+back;ship.condition=Math.max(.1,ship.condition-.012*(1+lane.km/10000));}
 if(plan.feeder)from.obj.dispatchUsed=(from.obj.dispatchUsed||0)+quantity;
 s.shipments.push({id,...(plan.feeder?{landLeg:{path:plan.feeder.path,start:s.month,eta:s.month+plan.feeder.months}}:{}),from:a.from,to:a.to,good:a.good,qty:quantity,original:quantity,eta,depart:s.month+(plan.feeder?.months||0),back,ship:ship?.id??null,carrier:carrier?.id??null,points:[...reposition.points,...lane.points.slice(1)],distance:lane.km,transit:lane.transit,value:total,international,sea,transport:sea?(ship?'sea':'charter'):'road'});return true;
}
function arrivals(s){const pending=[];for(const sh of s.shipments){if(sh.eta>s.month){pending.push(sh);continue;}const dest=endpoint(s,sh.to),ship=s.ships.find(v=>v.id===sh.ship);if(!dest){s.ledger.sink[sh.good]+=sh.qty;continue;}const cap=sh.sea?Math.max(0,dest.port-(dest.obj.portUsed||0)):sh.qty;const blocked=sh.international&&(s.blockade>0||s.war?.partner===sh.from||s.war?.partner===sh.to);
if(blocked||cap<.01){sh.eta++;if(ship)ship.busyUntil=Math.max(ship.busyUntil,sh.eta+sh.back);pending.push(sh);continue;}
const q=Math.min(sh.qty,cap),loss=q*clamp(.002+sh.distance/1800000+GOODS[sh.good].spoil*.15,0,.09);sh.qty-=q;if(sh.sea&&dest.region)unload(s,dest.obj,sh.good,q-loss);else dest.obj.stock[sh.good]+=q-loss;
if(sh.international){const reg=dest.region?dest.obj:byRegion(s,sh.from);if(reg){const k=dest.region?'importsReceived':'exportsReceived';reg[k]=(reg[k]||0)+q-loss}}if(sh.sea)dest.obj.portUsed=(dest.obj.portUsed||0)+q;s.ledger.sink[sh.good]+=loss;if(sh.international){s.tradeDelivered+=q-loss;s.tradeValue+=sh.value*q/sh.original;s.last.trade+=q-loss;}
if(sh.qty>1e-8){sh.eta++;if(ship)ship.busyUntil=Math.max(ship.busyUntil,sh.eta+sh.back);pending.push(sh);}}
s.shipments=pending;}
export function treatyQuote(s,a){
 const c=s.countries[a.partner];if(!c||c.sovereign!==c.id||!Array.isArray(a.terms)||!a.terms.length||a.terms.length>8||!Number.isInteger(a.years)||a.years<1||a.years>99)return {ok:false,code:'invalid',msg:'Invalid treaty'};
 let payment=0,value=0;const kinds=new Set();for(const t of a.terms){if(kinds.has(t.kind))return {ok:false,code:'duplicate',msg:'Duplicate treaty clause'};kinds.add(t.kind);if(t.kind==='payment'){if(!Number.isFinite(t.amount)||t.amount<0)return {ok:false,code:'invalid',msg:'Invalid payment'};payment=t.amount;}else if(['recognition','trade','visa'].includes(t.kind))value+=t.kind==='recognition'?15:t.kind==='visa'?12:8;else return {ok:false,code:'unsupported',msg:'Unsupported clause'};}
 if(s.war?.partner===c.id||c.relation<15)return {ok:false,code:'security',msg:'Security and relations prevent agreement'};
 if(!value)return {ok:false,code:'invalid',msg:'At least one substantive clause required'};
 const yearsFactor=1+Math.max(0,a.years-10)*.002;
 const risk=(kinds.has('visa')?Math.max(0,.75-Math.min(1,s.regions.reduce((n,r)=>n+r.stability*r.people,0)/Math.max(1,sum(s.regions.map(r=>r.people)))))*20:0);
 const economic=Math.min(10,Math.max(0,Math.log10(Math.max(1,c.gdp/1e9))));
 const needed=Math.ceil(Math.max(0,(40+value+risk+economic-c.relation)*1500)*yearsFactor);
 return {ok:true,accepted:payment>=needed,payment,needed,terms:a.terms,partner:a.partner,years:a.years,factors:{relations:c.relation,security:risk,market:economic,duration:yearsFactor}};
}
function result(ok,msg){return {ok,msg};}
function applyAction(s,a){const r=a.region?byRegion(s,a.region):s.regions[0],c=s.countries[a.partner];switch(a.type){
case 'zone':return zone(s,r,a)?result(true,'Участок выделен'):result(false,'Проверьте границы участка');
case 'clearZone':{const i=r?.zones?.findIndex(z=>z.id===a.id);if(!(i>=0))return result(false,'Нет зоны');r.zones.splice(i,1);return result(true,'Зона снята')}
case 'demolish':{
 const x=r?.sites[a.index];
 if(!x||!x.route||!r.buildings[x.type]||x.type==='port'&&s.shipments.some(sh=>sh.to===r.id||sh.from===r.id))return result(false,'Объект недоступен');
 if(x.loads?.length||Object.values(x.bin||{}).some(n=>n>0))return result(false,'Склад или маршрут занят');
 if(['road','bridge'].includes(x.type)&&[...r.queue,...r.sites].some(v=>v!==x&&v.route&&distance(r,v.route[0],x.point)<.00001))return result(false,'Дорога обслуживает объекты');
 r.sites.splice(a.index,1);r.buildings[x.type]--;if(x.private)r.privateBuildings[x.type]--;return result(true,'Снесено')
}
case 'roadStatus':{
 const link=r?.sites[a.index];
 if(!link?.route||!['road','bridge'].includes(link.type))return result(false,'Дорога не найдена');
 if(a.pave===true){
  if(link.paved)return result(false,'Дорога уже улучшена');
  const tons=Math.ceil(distance(r,...link.route)*3)+1;
  if(r.stock.cement<tons||s.treasury<tons*300)return result(false,'Недостаточно цемента или денег');
  take(s,r.stock,'cement',tons);pay(s,r,tons*300,'treasury','households');link.paved=true;
 }else link.closed=!link.closed;
 return result(true,'Статус дороги изменён');
}
case 'stopSite':{
 const x=r?.queue.find(q=>q.siteId===a.id&&q.route);if(!x)return result(false,'Проект не найден');
 for(const [k,n] of Object.entries(x.cargo||{}))take(s,x.cargo,k,n);r.queue.splice(r.queue.indexOf(x),1);return result(true,'Работы остановлены. Расходы списаны');}
case 'build':{const b=BUILDINGS[a.building],fund=a.private?r?.cash:s.treasury;
 if(!b||!r)return result(false,'Неизвестное здание или регион');
 if(['port','fishery'].includes(a.building)&&!r.coastal)return result(false,'Необходим выход к морю');
 if(fund<b.cost)return result(false,'Не хватает денег: $'+Math.ceil(b.cost-fund));
 if(r.queue.length>=100)return result(false,'Очередь строительства заполнена');
 if(regionMetrics(r).landFree<landFor(a.building)+r.queue.reduce((n,q)=>n+landFor(q.building),0))return result(false,'Недостаточно свободной земли');
 const missing=Object.entries(b.materials).filter(([k,n])=>r.stock[k]+1e-9<n);if(missing.length)return result(false,'Не хватает материалов: '+missing.map(([k,n])=>GOODS[k].ru+' '+(n-r.stock[k]).toFixed(1)+' т').join(', '));
 const point=a.point||r.center;if(a.point&&(!Array.isArray(point)||point.length!==2||!point.every(Number.isFinite)||regionAt(s,point)?.id!==r.id))return result(false,'Точка вне региона');const rot=a.rot===1?1:0,site=a.point?plan(r,a.building,point,rot,a.private?a.lot:null):null;
 if(site?.error)return result(false,site.error);
 if(site&&regionMetrics(r).workers<5*(1+r.queue.filter(q=>q.route).length))return result(false,'Нужно 5 строителей');
 const cost=b.cost+(site?.cost||0);if(cost>fund)return result(false,'Не хватает средств на доставку');
 pay(a.private?r:s,r,cost,a.private?'cash':'treasury','households');const cargo={};for(const [k,n] of Object.entries(b.materials)){if(site){cargo[k]=Math.min(n,r.stock[k]);r.stock[k]-=cargo[k]}else take(s,r.stock,k,n)}r.queue.push({cargo,building:a.building,until:s.month+b.months+(site?.delay||0),...(site?{...site,rot,siteId:s.next++,started:s.month}:{}),private:!!a.private,point});return result(true,'Строительство начато');}
case 'economicModel':if(!['market','mixed','state','export','finance','logistics'].includes(a.model))return result(false,'Неизвестная модель');s.nation.economicModel=a.model;return result(true,'Экономическая модель обновлена');
case 'renameRegion':if(!r||typeof a.name!=='string'||!a.name.trim()||a.name.length>60)return result(false,'Некорректное название');r.name=a.name.trim();return result(true,'Регион переименован');
case 'capital':if(!r)return result(false,'Нет региона');s.nation.capital=r.id;return result(true,'Столица перенесена');
case 'invest':if(!r||!Number.isFinite(a.amount)||a.amount<=0||s.treasury<a.amount)return result(false,'Недостаточно средств');pay(s,r,a.amount,'treasury','cash');return result(true,'Инвестиции перечислены');
case 'policy':{if(!r)return result(false,'Нет региона');const p=a.policy;if(!p||typeof p!=='object')return result(false,'Некорректная политика');if(Number.isFinite(p.reserveMonths))r.policy.reserveMonths=clamp(p.reserveMonths,1,12);if(Number.isFinite(p.migrationBudget))r.policy.migrationBudget=clamp(p.migrationBudget,0,1e8);if(s.countries[p.source])r.policy.source=p.source;for(const k of ['autoImport','autoBuild','private','autoTrade'])if(typeof p[k]==='boolean')r.policy[k]=p[k];return result(true,'Делегирование обновлено');}
case 'wage':if(!r||!Number.isFinite(a.value)||a.value<100||a.value>6000)return result(false,'100–6000');r.wage=a.value;return result(true,'Оплата труда обновлена');
case 'ration':if(!r||!Number.isFinite(a.value)||a.value<.65||a.value>1)return result(false,'65–100%');r.ration=a.value;return result(true,'Норма изменена');
case 'tariff':if(!Number.isFinite(a.value)||a.value<0||a.value>.25)return result(false,'0–25%');s.tariff=a.value;return result(true,'Пошлина изменена');
case 'repeal':if(!r?.laws[a.law])return result(false,'Закон отсутствует');r.laws[a.law].repealed=true;return result(true,'Реформа отменена');
case 'restructure':{if(s.debt<=0||!s.default||s.treasury<s.debt*.05)return result(false,'Требуется дефолт и 5% долга');const q=pay(s,s.bank,s.debt*.05,'treasury','cash');s.debt-=q;s.budget.interestRate=Math.max(.012,s.budget.interestRate*.65);s.budget.restructured=s.month;return result(true,'Реструктуризация: частичное погашение и снижение ставки');}

case 'tax':if(!Number.isFinite(a.value)||a.value<.05||a.value>.45)return result(false,'5–45%');s.tax=a.value;return result(true,'Ставка изменена');
case 'law':{const l=LAW[a.law];if(!l||!r||r.laws[a.law]||s.treasury<l.cost)return result(false,'Реформа недоступна');pay(s,r,l.cost,'treasury','households');r.laws[a.law]={passed:s.month,start:s.month+l.delay+(GOVERNMENTS[s.nation.government]?.delay||0),coverage:0,progress:0,cost:l.cost};return result(true,'Реформа принята');}
case 'subsidy':if(!r||!Number.isFinite(a.amount)||a.amount<=0||s.treasury<a.amount)return result(false,'Недостаточно средств');pay(s,r,a.amount,'treasury','cash');return result(true,'Финансирование перечислено');
case 'borrow':{const max=Math.max(0,s.regions.reduce((x,q)=>x+q.people*450+q.gdp*12*.65,0)-s.debt);if(!Number.isFinite(a.amount)||a.amount<=0||a.amount>max||s.bank.cash<a.amount)return result(false,'Кредитный лимит');s.debt+=pay(s.bank,s,a.amount,'cash','treasury');return result(true,'Кредит выдан');}
case 'repay':{if(!Number.isFinite(a.amount)||a.amount<=0)return result(false,'Некорректная сумма');const q=pay(s,s.bank,Math.min(a.amount,s.debt),'treasury','cash');s.debt-=q;return result(q>0,'Погашение '+q.toFixed(0));}
case 'ship':{const spec=SHIPS[a.ship];if(!spec||!r?.coastal||!['buy','lease','build'].includes(a.mode))return result(false,'Нужен берег');const cost=a.mode==='lease'?spec.cost*.06:a.mode==='build'?spec.cost*.55:spec.cost;if(s.treasury<cost||a.mode==='build'&&(r.stock.steel<spec.cap*.09||r.stock.equipment<spec.cap*.015))return result(false,'Недостаточно средств или материалов');pay(s,r,cost,'treasury','households');if(a.mode==='build'){take(s,r.stock,'steel',spec.cap*.09);take(s,r.stock,'equipment',spec.cap*.015);s.shipyards.push({type:a.ship,home:r.id,until:s.month+6});}else s.ships.push(makeShip(s,a.ship,r.id,a.mode==='lease'));return result(true,'Флот обновлён');}
case 'sellShip':{const v=s.ships.find(x=>x.id===a.id);if(!v||v.leased||v.busyUntil>s.month)return result(false,'Судно недоступно');const price=SHIPS[v.type].cost*.42*v.condition;if(s.bank.cash<price)return result(false,'Нет покупателя');pay(s.bank,s,price,'cash','treasury');s.ships=s.ships.filter(x=>x!==v);return result(true,'Судно продано');}
case 'send':{const ok=dispatch(s,a);return {...result(ok,ok?'Груз отправлен: '+s.lastDispatch.qty.toFixed(1)+' т':s.lastDispatch.msg),code:s.lastDispatch.code,en:s.lastDispatch.en};}
case 'contract':if(!r||![a.from,a.to].includes(r.id)||!GOODS[a.good]||!endpoint(s,a.from)||!endpoint(s,a.to)||a.from===a.to||!Number.isFinite(a.target)||a.target<=0||!Number.isFinite(a.limit)||a.limit<=0||s.contracts.length>=80)return result(false,'Некорректный маршрут');s.contracts.push({...a,id:s.next++,region:r.id});return result(true,'Маршрут добавлен');
case 'cancel':s.contracts=s.contracts.filter(x=>x.id!==a.id);return result(true,'Маршрут отменён');
case 'expand':{if(s.war||!a.parcel||a.mode==='sandbox'&&s.nation.status!=='disputed')return result(false,'Нельзя провести сделку');const p=canonicalParcel(a.parcel);if(!p)return result(false,'Недействительная геометрия');const d=offerParcel(s,p,a.mode,a.amount,a.years);if(d.result!=='accepted')return result(false,d.result+' '+(d.amount||''));return result(acquire(s,p,d),'Территориальная сделка');}
case 'proposeTreaty':{const q=treatyQuote(s,a);if(!q.ok)return result(false,q.msg);const terms=a.terms.filter(t=>t.kind!=='payment');terms.push({kind:'payment',amount:Math.max(q.payment,q.needed)});s.negotiations=s.negotiations.filter(n=>n.partner!==a.partner);s.negotiations.push({id:s.next++,partner:a.partner,terms,years:a.years,expires:s.month+3,quote:q});return result(true,q.accepted?'Предложение согласовано, подпишите договор':'Встречное предложение: $'+q.needed);}
case 'signTreaty':{const n=s.negotiations.find(n=>n.id===a.id&&n.expires>=s.month);if(!n)return result(false,'Предложение истекло');const q=applyAction(s,{type:'treaty',partner:n.partner,terms:n.terms,years:n.years});if(q.ok)s.negotiations=s.negotiations.filter(x=>x!==n);return q;}
case 'treaty':{const q=treatyQuote(s,a);if(!q.ok)return result(false,q.msg);if(!q.accepted)return result(false,'Встречное предложение: '+q.needed);const cash=q.payment;if(s.treasury<cash)return result(false,'Нет бюджета');const t={partner:c.id,terms:a.terms,until:s.month+a.years*12};if(s.treaties.some(x=>x.partner===c.id&&x.until>s.month&&x.terms.filter(z=>z.kind!=='payment').every(z=>t.terms.some(y=>y.kind===z.kind))&&t.terms.filter(z=>z.kind!=='payment').every(z=>x.terms.some(y=>y.kind===z.kind))))return result(false,'Сходный договор уже действует');pay(s,c,cash,'treasury','treasury');s.treaties.push(t);if(t.terms.some(x=>x.kind==='recognition')&&!c.recognized){c.recognized=true;s.recognitions++;}c.relation=clamp(c.relation+5,0,100);note(s,'treaty','Договор с '+GEO[c.id].ru,'Treaty with '+GEO[c.id].name);return result(true,'Договор заключён');}
case 'army':if(!r||!Number.isInteger(a.size)||a.size<0||a.size>r.people*.12)return result(false,'Лимит 12%');{const n=Math.max(0,a.size-r.army);if(r.stock.equipment<n*.08||s.treasury<n*400)return result(false,'Нет оснащения');take(s,r.stock,'equipment',n*.08);pay(s,r,n*400,'treasury','households');r.army=a.size;return result(true,'Армия обновлена');}
case 'war':if(!s.settings.wars||!c||s.war||s.nation.status==='lease'||s.nation.status==='autonomy'||sum(s.regions.map(r=>r.army))<20)return result(false,'Требуются войска и мир');s.war={partner:c.id,start:s.month};c.relation=0;s.blockade=8;note(s,'war','Конфликт с '+GEO[c.id].ru,'Conflict with '+GEO[c.id].name);return result(true,'Начат конфликт');
case 'peace':if(!s.war||s.month-s.war.start<3)return result(false,'Минимум три месяца');{const c=s.countries[s.war.partner];const charge=Math.min(s.treasury,50000+15000*(s.month-s.war.start));pay(s,c,charge,'treasury','treasury');s.war=null;s.blockade=0;note(s,'peace','Перемирие','Ceasefire');return result(true,'Мир');}
default:return result(false,'Неизвестное действие');}}
export function act(s,a){if(!a||typeof a.type!=='string')return result(false,'Некорректное действие');if(a.type==='batch'){if(!Array.isArray(a.actions)||!a.actions.length||a.actions.length>10||a.actions.some(x=>!x||x.type==='batch'))return result(false,'Некорректный пакет решений');const draft=structuredClone(s),results=[];for(const x of a.actions){const v=act(draft,x);results.push(v);if(!v.ok)return {...result(false,'Действие '+results.length+': '+v.msg),results};}Object.assign(s,draft);return {...result(true,'Пакет решений исполнен'),results};}const q=applyAction(s,a);if(q.ok&&!['expand','treaty','war','peace'].includes(a.type))note(s,'decision',a.type+' · '+q.msg,'Decision: '+a.type);return q;}
export function tick(s,n=1){for(let i=0;i<n;i++){s.month++;s.last={income:0,expenses:0,trade:0,tariff:0,serviceTrade:0,unpaid:0,recovery:0};s.monthlyForeignService={};for(const c of Object.values(s.countries)){c.portUsed=0;c.charterUsed=0;}for(const r of s.regions){r.portUsed=0;r.roadUsed=0;r.dispatchUsed=0;}const popBefore=Object.values(s.countries).reduce((n,c)=>n+c.pop,0);foreignTick(s);const popDelta=Object.values(s.countries).reduce((n,c)=>n+c.pop,0)-popBefore;if(popDelta>=0)s.populationLedger.births+=popDelta;else s.populationLedger.deaths-=popDelta;arrivals(s);
for(const r of s.regions){const m=regionMetrics(r),payroll=Math.min(m.jobs,m.workers)*r.wage;
 let householdLoan=0;
 // Mobilize genuine household savings only under delegated private investment. A loan has a matching receivable;
 // retain a cash buffer for essential consumption and cap total exposure against the payroll/productive capital.
 if(r.policy.private&&s.nation.economicModel!=='state'&&r.people>0&&m.workers>0&&r.cash<payroll*2){
  const safeSavings=Math.max(0,r.households-r.people*55),creditRoom=Math.max(0,payroll*4-r.householdDebt);
  householdLoan=pay(r,r,Math.min(safeSavings*.18,creditRoom,payroll*2-r.cash),'households','cash');r.householdDebt+=householdLoan;
 }
 if(r.policy.autoBuild||r.policy.autoImport){
  const floor=Math.max(5000,payroll*2),need=Math.max(0,floor-r.cash);
  const reserve=Math.max(30000,sum(s.regions.map(x=>x.people))*45+s.debt*.01);
  if(need>0&&s.treasury>reserve){const q=pay(s,r,Math.min(need,(s.treasury-reserve)*.1),'treasury','cash');s.last.expenses+=q;s.last.recovery=(s.last.recovery||0)+q;}
  // Loans from finite bank liquidity, repaid with interest by local firms.
  if(r.policy.private&&r.cash<floor&&r.businessDebt<Math.max(0,r.gdp*6)&&r.food>.7){const q=pay(s.bank,r,Math.min(floor-r.cash,r.gdp*6-r.businessDebt,s.bank.cash));r.businessDebt+=q;}
 }
 if(s.month%12===0&&r.policy.private&&r.food>.85&&r.waterCoverage>.8&&r.stability>.55&&m.workers>m.jobs*.65){
  const id=r.policy.source||r.owner,c=s.countries[id];const treaty=s.treaties.some(t=>t.partner===id&&t.until>s.month&&t.terms.some(x=>x.kind==='trade'));
  const capacity=Math.max(0,r.gdp*6-(r.investors[id]||0));if(c&&treaty&&c.relation>=45&&capacity>0){const q=pay(c,r,Math.min(c.cash*.00002,capacity,Math.max(0,payroll*4-r.cash)));if(q>0){r.investors[id]=(r.investors[id]||0)+q;note(s,'investment',r.name+' · иностранная инвестиция $'+Math.round(q),r.name+' · foreign investment $'+Math.round(q));}}
 }
 dray(s,r);r.crew=s.ships.filter(v=>v.home===r.id).reduce((n,v)=>n+SHIPS[v.type].crew,0);regionTick(s,r,date(s).month);r.last.householdInvestment=householdLoan;s.last.income+=r.last.income;s.last.expenses+=r.last.expenses;s.last.unpaid+=r.last.unpaid;}
// Voluntary internal transfers from distressed regions to accessible domestic job markets.
for(const from of s.regions){if(from.people<1||from.waterCoverage>.8&&from.food>.8&&from.housingCoverage>.8)continue;
 for(const to of s.regions){if(to===from||to.food<.88||to.waterCoverage<.88)continue;const m=regionMetrics(to),free=Math.max(0,m.housing-to.people),vac=Math.max(0,m.jobs-m.workers);
 const reachable=route(from.center,to.center,false)||(from.coastal&&to.coastal&&route(from.portPoint,to.portPoint,true,s.closedCanals||[]));if(!reachable)continue;
 const n=Math.min(from.demography.adult*.002,free,vac*.3,s.treasury/350);if(n<.01)continue;
 pay(s,to,n*350,'treasury','households');s.last.expenses+=n*350;const ratio=n/from.people;pay(from,to,from.households*ratio,'households','households');const skilled=from.educated*ratio;from.educated-=skilled;to.educated+=skilled;const citizens=Math.min(from.demography.citizens,n*from.demography.citizens/from.people);
 from.people-=n;to.people+=n;from.demography.adult-=n;to.demography.adult+=n;from.demography.citizens-=citizens;to.demography.citizens+=citizens;from.demography.residents=from.people-from.demography.citizens;to.demography.residents=to.people-to.demography.citizens;from.last.internalMigration=(from.last.internalMigration||0)-n;to.last.internalMigration=(to.last.internalMigration||0)+n;break;
 }}
for(const v of s.ships){const r=byRegion(s,v.home);if(!r)continue;const cost=SHIPS[v.type].upkeep*(v.leased?1.7:1);const paid=pay(s,r,cost,'treasury','households');s.last.expenses+=paid;if(v.busyUntil<=s.month&&paid>=cost*.99)v.condition=Math.min(1,v.condition+.035);else if(paid<cost*.99)v.condition=Math.max(.1,v.condition-.025);}
s.ships=s.ships.filter(v=>!v.leased||v.until>s.month||v.busyUntil>s.month);s.shipyards=s.shipyards.filter(q=>{if(q.until>s.month)return true;s.ships.push(makeShip(s,q.type,q.home,false));return false;});
for(const c of s.contracts){const dest=endpoint(s,c.to),source=endpoint(s,c.from);if(!dest||!source)continue;const incoming=sum((dest.obj.dockLoads||[]).map(v=>v.cargo[c.good]||0))+sum(s.shipments.filter(sh=>sh.to===c.to&&sh.good===c.good).map(sh=>sh.qty));const qty=Math.min(c.limit,Math.max(0,c.target-dest.obj.stock[c.good]-incoming),Math.max(0,source.obj.stock[c.good]-(c.reserve??0)));if(qty>.01)dispatch(s,{...c,qty});}
for(const r of s.regions){
 const m=regionMetrics(r),model=s.nation.economicModel,queued=k=>r.queue.filter(q=>q.building===k).length;
 develop(s,r,m,applyAction);
 const incoming=k=>sum((r.dockLoads||[]).map(v=>v.cargo[k]||0))+sum(s.shipments.filter(sh=>sh.to===r.id&&sh.good===k).map(sh=>sh.qty));
 const wants=[];const addWant=(k,target,priority)=>{const qty=Math.max(0,target-r.stock[k]-incoming(k));supplyRequest(wants,k,qty,priority);};
 const reserve=r.policy.reserveMonths;
 // First protect water, fuel and food. Reserve targets reflect bills of materials and actual shortages.
 addWant('fuel',Math.max(4,(r.last.used.fuel||0)*1.2,r.buildings.power*4)*reserve,100*(r.last.powerCoverage<.8?2:1));
 if(r.last.waterCoverage<.95)addWant('water',Math.max(r.people*2,r.last.needed.water||0)*2,180);
 const foodEquivalent=Object.keys(FOOD).reduce((n,k)=>n+(r.stock[k]+incoming(k))*FOOD[k],0);
 if(foodEquivalent<r.people*.018*reserve||r.last.foodCoverage<.95){
 const scarcity=r.last.foodCoverage<.85?245:160;addWant('wheat',r.people*.018*reserve/FOOD.wheat,scarcity);
 if(r.last.foodCoverage<.85){addWant('rice',r.people*.018*2/FOOD.rice,scarcity-2);addWant('flour',r.people*.018*2/FOOD.flour,scarcity-3);}
 }
 if(r.last.foodCoverage<.95)addWant('bread',r.people*.018*3,190);
 const planned=r.waterCoverage<.95||r.last.industrialWaterCoverage<.9?'water':r.last.powerCoverage<.9?'solar':r.food<.88&&r.stock.wheat<r.people*.04?'farm':
 r.policy.private&&r.buildings.office<Math.max(1,Math.floor(r.people/4500))&&r.last.sales<r.last.wages*1.4?'office':m.housing<r.people*1.12?'housing':r.laws.education&&m.school<r.demography.child*1.0?'school':
 m.jobs<m.workers*1.15||r.buildings.office<Math.max(1,Math.floor(r.people/5000))&&r.policy.private&&r.last.sales<r.last.wages?'office':null;
 const candidates=planned&&(r.policy.autoBuild||r.policy.private)?[[planned,BUILDINGS[planned]]]:[];
 for(const [k,b] of candidates)for(const [good,n] of Object.entries(b.materials))addWant(good,n*2,85);
 const pending={}
 for(const lot of r.zones||[])if(lot.wait==='materials')
  for(const [good,n] of Object.entries(BUILDINGS[lot.type].materials))pending[good]=(pending[good]||0)+n
 for(const [good,n] of Object.entries(pending))addWant(good,n,88)
 for(const [k,d] of Object.entries(r.last.needed))if(k!=='water'&&k!=='fuel')addWant(k,Math.min(2000,d*reserve),70);
 for(const k of ['equipment','boards','steel','fertilizer'])addWant(k,Math.max(8,r.people*.003)*Math.min(reserve,3),30);
 if(r.policy.autoImport&&r.people>0){wants.sort((a,b)=>b.priority-a.priority);
  let dispatched=0;
  for(const {k,qty} of wants){if(dispatched>=3)break;
   // Internal surplus first; preserve source reserves and avoid dispatch into already expected incoming cargo.
   const domestic=s.regions.filter(x=>x!==r&&x.stock[k]>(x.last.used[k]||0)*2+qty*.25).sort((a,b)=>b.stock[k]-a.stock[k]);
   const local=domestic.some(x=>dispatch(s,{type:'send',region:r.id,from:x.id,to:r.id,good:k,qty:Math.min(qty,Math.max(0,x.stock[k]-(x.last.used[k]||0)*2)),public:true}));
   if(local){dispatched++;continue;}
   const sources=[r.owner,r.policy.source,...s.treaties.filter(t=>t.terms.some(z=>z.kind==='trade')).map(t=>t.partner)].filter((x,i,a)=>x&&a.indexOf(x)===i);
   for(const id of sources){if(dispatch(s,{type:'send',region:r.id,from:id,to:r.id,good:k,qty:Math.min(1800,qty),public:['fuel','water','bread','wheat','rice','flour'].includes(k)&&s.treasury>Math.max(10000,r.people*10),charter:true})){dispatched++;break;}}
  }
 }
 if(s.month%3===0&&(r.policy.autoBuild||r.policy.private)&&r.queue.length<Math.min(8,2+Math.floor(r.people/10000))){
  const specialization=model==='export'?(r.buildings.factory?'steelworks':'factory'):model==='logistics'?(r.coastal&&r.buildings.port<Math.max(1,r.people/3000)?'port':'road'):model==='finance'?'office':'office';
  const target=planned||((r.policy.private&&model!=='state'&&m.workers>m.jobs*.95&&r.food>.9)?specialization:null);
  if(target&&!queued(target)){
   const b=BUILDINGS[target],vital=['water','solar','housing','farm','school'].includes(target);
   const privateFund=r.policy.private&&model!=='state'&&r.cash>b.cost+Math.max(3000,r.employment*r.wage*3);
   const publicAllowed=r.policy.autoBuild&&s.treasury>b.cost+Math.max(25000,r.people*35);
   if(privateFund||publicAllowed){const slots=Math.min(8,2+Math.floor(r.people/10000))-r.queue.length
   const demand=target==='housing'?Math.ceil((r.people*1.12-m.housing)/650):
     target==='office'?Math.ceil((m.workers*1.15-m.jobs)/b.jobs):1
   const count=Math.min(slots,Math.max(1,demand),1+Math.floor(r.people/12500));for(let i=0;i<count;i++){const reserve=privateFund?Math.max(3000,r.employment*r.wage*3):Math.max(25000,r.people*35);if((privateFund?r.cash:s.treasury)<b.cost+reserve)break;const point=delegatedPlot(r,target)
   if(!point)break
   const order=applyAction(s,{type:'build',region:r.id,building:target,point,private:privateFund});if(!order.ok)break;}}
  }
 }
 // Earn revenue on real surplus, with the same cargo/market checks as manual exports.
 if(r.policy.autoTrade&&r.food>.87&&r.waterCoverage>.85&&s.month%3===0){for(const k of ['electronics','medicine','equipment','steel','cement','boards','timber','wheat','rice']){
 if(incoming(k)>0||wants.some(v=>v.k===k))continue;const stock=r.stock[k],minimum=Math.max(['equipment','boards','steel'].includes(k)?Math.max(8,r.people*.003)*Math.min(reserve,3):0,(r.zones||[]).reduce((v,z)=>v+(BUILDINGS[z.type].materials[k]||0),0),(r.last.used[k]||0)*reserve,k==='wheat'?r.people*.10:20);if(stock<=minimum+10)continue;
 if(dispatch(s,{type:'send',region:r.id,from:r.id,to:r.owner,good:k,qty:Math.min(stock-minimum,500),charter:true}))break;}}
}
for(const t of s.treaties.filter(t=>t.until===s.month))note(s,'expiry','Истёк договор с '+GEO[t.partner].ru,'Treaty expired with '+GEO[t.partner].name);s.treaties=s.treaties.filter(t=>t.until>s.month);
for(const p of s.parcels.filter(p=>p.until!==null&&p.until<=s.month)){const c=s.countries[p.owner];for(const id of p.regions){const r=byRegion(s,id);if(!r)continue;for(const x of r.queue)for(const [k,n] of Object.entries(x.cargo||{}))c.stock[k]+=n;for(const bin of stores(r))for(const [k,v] of Object.entries(bin))c.stock[k]+=v;c.pop+=r.people;c.area+=r.area;c.gdp+=r.gdp*12;for(const k of goods)c.stock[k]+=r.stock[k];for(const k of FINITE)c.deposits[k]+=r.deposits[k];pay(r,c,r.cash);pay(r,c,r.households,'households','households');for(const sh of s.shipments){if(sh.to===id)sh.to=p.owner;if(sh.from===id)sh.from=p.owner;}}
s.regions=s.regions.filter(r=>!p.regions.includes(r.id));s.ships=s.ships.filter(v=>!p.regions.includes(v.home));s.shipyards=s.shipyards.filter(v=>!p.regions.includes(v.home));s.contracts=s.contracts.filter(c=>!p.regions.includes(c.from)&&!p.regions.includes(c.to));note(s,'lease','Аренда завершилась: '+GEO[p.owner].ru,'Lease expired: '+GEO[p.owner].name);}
s.parcels=s.parcels.filter(p=>p.until===null||p.until>s.month);
const annualGDP=Math.max(1,sum(s.regions.map(r=>r.gdp))*12),baseRate=clamp(.025+s.debt/annualGDP*.012,.025,.16);if(!s.budget.restructured)s.budget.interestRate=baseRate;const interest=s.debt*s.budget.interestRate/12;const paid=pay(s,s.bank,interest,'treasury','cash');s.last.expenses+=paid;if(paid+1e-7<interest){if(!s.default)note(s,'default','Дефолт: не уплачены проценты','Default: unpaid interest');s.default=s.everDefault=true;}else if(s.treasury>interest*3&&s.debt>0)s.default=false;
s.budget.unpaid=s.last.unpaid;s.budget.arrears+=s.last.unpaid;s.budget.fiscalCrisis=s.last.unpaid>0.01&&s.treasury<1;if(s.budget.fiscalCrisis&&!s.budget.previousCrisis)note(s,'fiscal-crisis','Бюджет не покрывает обязательства','Budget cannot cover obligations');s.budget.previousCrisis=s.budget.fiscalCrisis;if(s.debt===0)s.default=false;
if(s.blockade>0)s.blockade--;if(s.war&&s.month%3===0){for(const r of s.regions)r.condition=Math.max(.22,r.condition-.012);if(s.month-s.war.start>24){s.war=null;note(s,'peace','Прекращение боевых действий','Hostilities ended');}}
s.tradeValue*=.975;const p=sum(s.regions.map(r=>r.people));s.tech=clamp(sum(s.regions.map(r=>r.techLevel*r.people))/Math.max(1,p),0,1.5);
if(s.month%12===0){const m=metrics(s);s.history.push({month:s.month,pop:m.pop,gdp:m.gdp,treasury:s.treasury,debt:s.debt,food:m.food,influence:m.influence,rank:m.rank,area:m.area,trade:s.tradeDelivered,services:s.serviceExports||0,stability:m.stability});if(s.history.length>300)s.history.shift();}
}return s;}
const weights={economy:.22,population:.08,finance:.12,industry:.13,trade:.12,logistics:.08,military:.09,technology:.08,diplomacy:.05,culture:.03};
export function metrics(s){
 const pop=sum(s.regions.map(r=>r.people)),gdp=sum(s.regions.map(r=>r.gdp))*12,g=Object.values(s.countries);
 const links=new Set(s.treaties.filter(t=>t.until>s.month).map(t=>t.partner)).size;
 const measure=(id,pop,gdp,finance,industry,trade,port,army,tech,links,stability,recognized)=>({id,pop,gdp,perCapita:gdp/Math.max(1,pop),stability,values:{economy:gdp,population:pop,finance,industry,trade,logistics:port,military:army,technology:gdp*tech,diplomacy:gdp*(.5*recognized+.5*Math.min(1,links/Math.max(1,g.length-1))),culture:pop*tech}});
 const ours=measure('PLAYER',pop,gdp,s.treasury+sum(s.regions.map(r=>r.cash+r.households)),sum(s.regions.map(r=>r.last.industry||0))*12,s.tradeValue*12,sum(s.regions.map(r=>regionMetrics(r).port)),sum(s.regions.map(r=>r.army)),s.tech,links,sum(s.regions.map(r=>r.stability*r.people))/Math.max(1,pop),Math.min(1,s.recognitions/Math.max(1,g.filter(c=>c.sovereign===c.id).length)));
 const models=g.map(c=>measure(c.id,c.pop,c.gdp,c.treasury+c.cash+c.households,c.industry||0,c.tradeValue*12,c.port,c.army,Math.min(1.5,c.productivity/2),new Set([...(c.allies||[]),...s.treaties.filter(t=>t.partner===c.id&&t.until>s.month).map(()=> 'PLAYER')]).size,c.stability,c.sovereign===c.id?1:0));
 const participants=[ours,...models],max={},totals={},keys=Object.keys(weights);
 for(const k of keys){max[k]=Math.max(1,...participants.map(x=>x.values[k]));totals[k]=sum(participants.map(x=>x.values[k]));}
 const categories=Object.fromEntries(keys.map(k=>[k,ours.values[k]/max[k]*100])),score=x=>sum(keys.map(k=>x.values[k]/max[k]*100*weights[k]));
 const ranked=participants.map(x=>({id:x.id,score:score(x),gdp:x.gdp,pop:x.pop})).sort((a,b)=>b.score-a.score||a.id.localeCompare(b.id));
 const rank=ranked.findIndex(x=>x.id==='PLAYER')+1,influence=ranked[rank-1].score;
 const shares=Object.fromEntries(keys.map(k=>[k,ours.values[k]/Math.max(1,totals[k])*100])),categoryRanks=Object.fromEntries(keys.map(k=>[k,1+models.filter(x=>x.values[k]>ours.values[k]).length]));
 const recognition=s.recognitions>=20||s.nation.status==='independent'?'independent':s.recognitions>0?'partially recognized':'unrecognized';
 let status=pop<100?'settlement':'state';if(gdp>=1e9&&shares.economy>=.0001)status='regional center';if(gdp>=1e10&&shares.economy>=.001)status='regional power';if(gdp>=1e11&&influence>=5&&rank<=30)status='great power';if(gdp>=5e11&&influence>=25&&rank<=8)status='superpower';if(gdp>=1e12&&influence>=50&&rank===1)status='hegemon';
 const food=sum(s.regions.map(r=>r.food*r.people))/Math.max(1,pop),worstFood=s.regions.length?Math.min(...s.regions.filter(r=>r.people>0).map(r=>r.food),1):0;
 return {pop,gdp,food,worstFood,water:sum(s.regions.map(r=>r.waterCoverage*r.people))/Math.max(1,pop),worstWater:s.regions.length?Math.min(...s.regions.filter(r=>r.people>0).map(r=>r.waterCoverage),1):0,influence,rank,categories,shares,categoryRanks,qualityRank:1+models.filter(x=>x.perCapita>ours.perCapita).length,perCapita:ours.perCapita,neighbors:ranked.slice(Math.max(0,rank-3),rank+2),status,recognition,stability:ours.stability,world:models.length,area:sum(s.regions.map(r=>r.area)),employment:sum(s.regions.map(r=>r.employment)),army:ours.values.military,stock:Object.fromEntries(goods.map(k=>[k,sum(s.regions.map(r=>r.stock[k]))]))};
}
export function forecast(s,r,good,days){const net=(r.last.production[good]||0)-(r.last.used[good]||0)-r.stock[good]*GOODS[good].spoil*.35;let qty=r.stock[good]+net*days/30;
 const end=s.month+days/30
 for(const load of r.dockLoads||[])if(load.path&&load.eta<=end)qty+=load.cargo[good]||0
 for(const sh of s.shipments){
   if(sh.to!==r.id||sh.good!==good)continue
   const feeder=sh.sea?quay(r):null
   const trips=sh.sea?Math.max(0,Math.floor(end-sh.eta-(feeder?.months??Infinity)+1)):0
   if(sh.eta<=end)qty+=.96*(sh.sea?Math.min(sh.qty,trips*(feeder?.limit||0)):sh.qty)
 }
 return Math.max(0,qty);}
export function serialize(s){return JSON.stringify(s);}
export function restore(str){const s=JSON.parse(str);if(![2,3,4].includes(s.version)||!Array.isArray(s.regions)||!s.countries||Object.keys(s.countries).length!==Object.keys(GEO).length||!s.ledger)throw Error('Unsupported or invalid save');if(s.version===2){s.version=3;for(const k of goods){s.ledger.initial[k]??=0;s.ledger.source[k]??=0;s.ledger.sink[k]??=0;}for(const c of Object.values(s.countries)){for(const k of goods){c.stock[k]??=0;c.deposits[k]??=0;c.price[k]??=GOODS[k].price;}c.industry??=c.gdp*.22;c.default??=false;for(const k of FINITE)if(!c.deposits[k])c.deposits[k]=Math.max(0,need(c,k)*3000);}for(const r of s.regions){initRegional(r,{old:true});r.portPoint??=r.coastal?r.center:null;}initState(s);note(s,'migration','Сохранение 0.2 перенесено; новые товары начинаются с нулевых запасов','0.2 save migrated; new goods begin with zero stocks');}else initState(s);if(s.version<4){const primary=s.regions[0];if(primary?.policy.autoImport||primary?.policy.autoBuild){for(const r of s.regions.slice(1))if(!r.policy.autoImport&&!r.policy.autoBuild&&!r.policy.private){r.policy={...primary.policy,source:r.owner};}}s.version=4;note(s,'migration','Сохранение перенесено в 0.4; балансы сохранены','Save migrated to 0.4; balances preserved');}const a=audit(s);if(!Number.isFinite(a.min)||a.min<-.001||!Number.isFinite(a.relative)||a.relative>1e-6||a.moneyRelative>1e-8||!Number.isFinite(a.popError)||Math.abs(a.popError)>Math.max(5,s.populationLedger.initial*1e-7)||Math.abs(a.areaError)>1)throw Error('Corrupt save: balance');return s;}
export function createObserver(seed=1){const s={version:VERSION,month:0,rng:seed>>>0,next:1,nation:{name:'Observer',flag:'#d4af64',status:'observer'},treasury:0,debt:0,bank:{cash:1e13},countries:makeWorld(),regions:[],parcels:[],ships:[],shipyards:[],shipments:[],foreignShipments:[],contracts:[],treaties:[],events:[],history:[],ledger:{source:zeros(),sink:zeros(),initial:zeros(),money:0},tax:.15,war:null,blockade:0,default:false,everDefault:false,last:{income:0,expenses:0,trade:0},tradeValue:0,tradeDelivered:0,tech:.1,recognitions:0,observer:true};initState(s);s.ledger.initial=material(s);s.ledger.money=moneyTotal(s);return s;}
export function budgetForecast(s){const now=s.treasury,net=s.last.income-s.last.expenses;return [12,60,120].map(m=>({years:m/12,central:now+net*m,low:now+(net-Math.abs(s.last.income)*.2-Math.abs(s.last.expenses)*.15)*m,high:now+(net+Math.abs(s.last.income)*.2+Math.abs(s.last.expenses)*.15)*m}));}
