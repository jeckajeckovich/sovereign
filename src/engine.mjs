import {START_YEAR, GOODS, SITES, PARTNERS, BUILDINGS, METHODS, LAWS, distance} from './scenario.mjs';
export const VERSION=1;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const sum=v=>Object.values(v).reduce((a,b)=>a+b,0);
const keys=Object.keys(GOODS);
const empty=()=>Object.fromEntries(keys.map(k=>[k,0]));
const nums=o=>Object.values(o).every(v=>Number.isFinite(v)&&v>=-1e-6);
const clone=o=>JSON.parse(JSON.stringify(o));
const siteOf=id=>SITES.find(x=>x.id===id);
const partnerOf=id=>PARTNERS.find(x=>x.id===id);
export function random(s){s.rng=(Math.imul(1664525,s.rng)+1013904223)>>>0;return s.rng/4294967296;}
export function date(s){return {year:START_YEAR+Math.floor(s.month/12),month:s.month%12+1};}
function event(s,code,ru,en){s.events.push({month:s.month,code,ru,en});if(s.events.length>300)s.events.shift();}
function src(s,stock,k,n){if(n<=0)return;stock[k]+=n;s.ledger.source[k]+=n;}
function sink(s,stock,k,n){const v=clamp(n,0,stock[k]);stock[k]-=v;s.ledger.sink[k]+=v;return v;}
function move(a,b,k,n){const v=clamp(n,0,a[k]);a[k]-=v;b[k]+=v;return v;}
function money(s,from,to,n){const v=clamp(n,0,s.accounts[from]);s.accounts[from]-=v;s.accounts[to]+=v;return v;}
function totalStock(s){const all=empty();for(const k of keys){all[k]=s.stock[k]+s.partners.reduce((a,p)=>a+p.stock[k],0)+[...s.shipments,...(s.foreignShipments||[])].filter(x=>x.good===k).reduce((a,x)=>a+x.qty,0);}return all;}
function initialBuildings(){return Object.fromEntries(Object.keys(BUILDINGS).map(k=>[k,({farm:3,mill:1,bakery:1,forestry:1,sawmill:1,port:1,warehouse:1,housing:1,school:0,power:1,water:1})[k]||0]));}
function reserves(site){return {forest:site.forest*site.area*1800,ore:site.ore*site.area*3600,coal:site.coal*site.area*3600,oil:site.oil*site.area*3600};}
function addTerritory(s,site,status){s.territories.push({id:site.id,status,owner:site.owner,control:'player',claim:status==='disputed',leaseUntil:status==='lease'?s.month+360:null,people:site.people});for(const [k,v] of Object.entries(reserves(site)))s.deposits[k]+=v;}
export function newGame(opts={}){
 const site=siteOf(opts.site)||SITES[1],method=METHODS[opts.method]||METHODS.treaty;
 const seed=Number.isFinite(+opts.seed)?(+opts.seed>>>0):42;
 const s={version:VERSION,scenario:'modern-2027',rng:seed,month:0,nation:{name:String(opts.name||'Nova').slice(0,45),capital:String(opts.capital||'Port Nova').slice(0,45),government:opts.government==='republic'?'republic':'parliamentary',language:String(opts.language||'English').slice(0,40),currency:String(opts.currency||'SOL').slice(0,8),flag:/^#[0-9a-f]{6}$/i.test(opts.flag)?opts.flag:'#e4b46b',status:method.status,recognized:method.recognized},territories:[],deposits:{forest:0,ore:0,coal:0,oil:0},population:site.people,children:Math.round(site.people*.22),elders:Math.round(site.people*.12),educated:Math.round(site.people*.12),stability:72,food:1,unemployment:0,accounts:{treasury:8500000,enterprise:1250000,household:420000,bank:18000000,external:100000000},debt:0,defaulted:false,tax:.2,army:0,war:null,blockade:0,drought:0,buildings:initialBuildings(),queue:[],laws:{},contracts:[],shipments:[],foreignShipments:[],foreignDeals:[],nextId:1,stock:{wheat:1400,flour:150,bread:160,timber:100,boards:440,ore:40,coal:100,steel:170,equipment:95,oil:100,fuel:490},partners:[],ledger:{initial:empty(),source:empty(),sink:empty(),money:0},history:[],events:[],last:{income:0,expenses:0,gdp:0,employment:0,produced:empty(),used:empty(),reasons:{},imports:0,exports:0,loss:0,power:0,water:0,births:0,deaths:0,migration:0,food:1},influence:{score:0,economy:0,trade:0,diplomacy:0,technology:0,military:0},tradeVolume:0};
 addTerritory(s,site,method.status);
 for(const p of PARTNERS){const stock=Object.fromEntries(keys.map(k=>[k,Math.round((k==='bread'?10000:16000)*p.scale)]));s.accounts[p.id]=15000000*p.scale;s.partners.push({id:p.id,stock,price:Object.fromEntries(keys.map(k=>[k,GOODS[k].price])),relation:method.recognized?32:12,recognized:method.recognized&&p.id===site.hub,treatyUntil:0,capacity:1,investment:0,strategy:p.strategy,traded:0});}
 money(s,'treasury','external',site.cost*method.factor);
 s.ledger.initial=totalStock(s);s.ledger.money=sum(s.accounts);
 // By default the state delegates emergency food/fuel purchases, not exports.
 for(const [good,target] of [['wheat',480],['fuel',160]]) s.contracts.push({id:s.nextId++,direction:'import',good,partner:site.hub,target,limit:350,active:true});
 for(const [good,target,limit] of [['boards',180,75],['flour',120,45],['bread',Math.ceil(site.people*.035),35]])s.contracts.push({id:s.nextId++,direction:'export',good,partner:site.hub,target,limit,active:true});
 event(s,'found','Основано государство '+s.nation.name,'State founded: '+s.nation.name);
 influence(s);snapshot(s);return s;
}
export function metrics(s){
 const sites=s.territories.map(x=>siteOf(x.id)),area=sites.reduce((a,x)=>a+x.area,0);
 const avg=k=>sites.reduce((a,x)=>a+x[k]*x.area,0)/area;
 const port=s.buildings.port*650*avg('port')*(s.war&&s.blockade? .2:1);
 const housing=s.territories.reduce((a,x)=>a+siteOf(x.id).people*1.05,0)+s.buildings.housing*600;
 return {area,soil:avg('soil'),water:avg('water'),forest:avg('forest'),risk:avg('risk'),port,housing,storage:1800+s.buildings.warehouse*1500,workers:Math.max(0,s.population-s.children-s.elders-s.army),recognition:s.partners.filter(p=>p.recognized).length};
}
function fail(ru,en){return {ok:false,ru,en};}
const ok=(ru='Решение принято',en='Decision accepted')=>({ok:true,ru,en});
export function dispatch(s,a){
 if(!a||typeof a.type!=='string')return fail('Некорректная команда','Invalid action');
 const p=s.partners.find(x=>x.id===a.partner),m=metrics(s);
 switch(a.type){
 case 'build':{const b=BUILDINGS[a.id];if(!b)return fail('Неизвестный объект','Unknown project');
 if(s.defaulted)return fail('Реструктурируйте долг','Restructure the debt');
 if(s.queue.length>=12)return fail('Очередь заполнена','Queue limit reached');
 if(sum(s.buildings)+s.queue.length>=m.area*3)return fail('Нет свободной земли','Land capacity reached');
 if(s.accounts.treasury<b.cost)return fail('Недостаточно средств','Insufficient treasury');
 if(Object.entries(b.materials).some(([k,n])=>s.stock[k]<n))return fail('Не хватает стройматериалов','Insufficient construction materials');
 money(s,'treasury','enterprise',b.cost*.60);money(s,'treasury','household',b.cost*.40);
 for(const [k,n] of Object.entries(b.materials))sink(s,s.stock,k,n);
 s.queue.push({id:s.nextId++,building:a.id,left:b.months,total:b.months});return ok();}
 case 'tax':{if(!Number.isFinite(a.rate)||a.rate<.05||a.rate>.55)return fail('Налог 5–55%','Tax range 5–55%');s.tax=a.rate;return ok();}
 case 'loan':{let n=+a.amount;if(!Number.isFinite(n)||n<10000||s.defaulted||n>creditLimit(s)||n>s.accounts.bank)return fail('Кредитный лимит превышен','Credit limit exceeded');money(s,'bank','treasury',n);s.debt+=n;event(s,'loan','Выпуск облигаций: '+Math.round(n),'Bonds issued: '+Math.round(n));return ok();}
 case 'repay':{let n=+a.amount;if(!Number.isFinite(n)||n<=0)return fail('Некорректная сумма','Invalid amount');n=money(s,'treasury','bank',Math.min(n,s.debt));s.debt-=n;if(s.debt<Math.max(250000,s.population*1000)&&s.accounts.treasury>10000)s.defaulted=false;return ok();}
 case 'subsidy':{let n=+a.amount;if(!Number.isFinite(n)||n<1000||n>s.accounts.treasury||s.defaulted)return fail('Недостаточно средств','Insufficient funds');money(s,'treasury','enterprise',n);return ok();}
 case 'dividend':{let n=+a.amount;if(!Number.isFinite(n)||n<=0||n>s.accounts.enterprise*.5)return fail('Недостаточно прибыли / резервов','Insufficient profit / reserves');money(s,'enterprise','treasury',n);return ok();}
 case 'law':{const l=LAWS[a.id];if(!l||s.laws[a.id])return fail('Реформа уже существует или неизвестна','Reform exists or unknown');s.laws[a.id]={stage:'debate',left:l.debate+(s.nation.government==='parliamentary'?1:0),funding:0,coverage:0,cohorts:[],graduates:0};event(s,'law','Начато обсуждение: '+l.ru,'Debate began: '+l.en);return ok();}
 case 'trade':{if(!p||!GOODS[a.good]||!['import','export'].includes(a.direction)||!Number.isFinite(a.qty)||a.qty<=0||a.qty>50000)return fail('Некорректный контракт','Invalid contract');return send(s,p,a.good,a.direction,a.qty);}
 case 'contract':{if(!p||!GOODS[a.good]||!['import','export'].includes(a.direction)||!Number.isFinite(a.target)||a.target<0||!Number.isFinite(a.limit)||a.limit<=0||a.limit>50000||s.contracts.length>=30)return fail('Некорректный контракт или лимит','Invalid contract / limit');s.contracts.push({id:s.nextId++,partner:p.id,good:a.good,direction:a.direction,target:a.target,limit:a.limit,active:true});return ok();}
 case 'cancel':{const found=s.contracts.find(x=>x.id===a.id);if(!found)return fail('Не найдено','Not found');s.contracts=s.contracts.filter(x=>x.id!==a.id);return ok();}
 case 'mission':{if(!p||s.war?.partner===p.id||s.accounts.treasury<35000)return fail('Недоступно','Unavailable');if(p.lastMission===s.month)return fail('Миссия уже проведена в этом месяце','Mission already sent this month');money(s,'treasury',p.id,35000);p.relation=clamp(p.relation+9,0,100);p.lastMission=s.month;return ok();}
 case 'treaty':{if(!p||p.relation<(p.strategy==='security'?50:45)||s.war?.partner===p.id||p.treatyUntil>s.month)return fail('Нужны отношения ≥45 и отсутствие договора/войны','Requires relations ≥45, no existing treaty or war');if(s.accounts.treasury<60000)return fail('Недостаточно средств','Insufficient funds');money(s,'treasury',p.id,60000);p.treatyUntil=s.month+60;event(s,'treaty','Торговый договор: '+partnerOf(p.id).ru,'Trade treaty: '+partnerOf(p.id).name);return ok();}
 case 'recognize':{if(!p||p.recognized||!['sovereign','disputed'].includes(s.nation.status)||p.relation<(p.strategy==='security'?63:58)||s.stability<48||s.war)return fail('Нужны независимость/претензия, отношения ≥58, стабильность ≥48, мир','Requires sovereignty/claim, relations ≥58, stability ≥48, peace');p.recognized=true;s.nation.recognized=metrics(s).recognition>=4;event(s,'recognition','Признание: '+partnerOf(p.id).ru,'Recognition: '+partnerOf(p.id).name);return ok();}
 case 'independence':{if(s.nation.status==='sovereign')return fail('Уже независимы','Already sovereign');const site=siteOf(s.territories[0].id),host=s.partners.find(x=>x.id===site.hub),fee=site.cost*.7;if(s.stability<60||host.relation<55||s.accounts.treasury<fee||s.war)return fail('Нужны стабильность ≥60, отношения с гарантом ≥55 и выкуп','Requires stability ≥60, sponsor relations ≥55 and settlement');money(s,'treasury','external',fee);s.nation.status='sovereign';s.territories[0].status='sovereign';s.territories[0].claim=false;s.territories[0].leaseUntil=null;event(s,'independence','Договор о независимости вступил в силу','Independence treaty entered into force');return ok();}
 case 'expand':{const t=siteOf(a.id),sponsor=t&&s.partners.find(x=>x.id===t.hub);if(!t||s.territories.some(x=>x.id===t.id)||!sponsor||sponsor.relation<55||s.stability<50||s.war||s.nation.status!=='sovereign')return fail('Нужны суверенитет, стабильность ≥50, отношения с гарантом ≥55, мир','Requires sovereignty, stability ≥50, sponsor relations ≥55, peace');if(s.accounts.treasury<t.cost*1.25)return fail('Недостаточно средств для договора','Insufficient settlement funds');money(s,'treasury','external',t.cost*1.25);addTerritory(s,t,'autonomy');const residents=t.people;s.population+=residents;s.children+=Math.round(residents*.22);s.elders+=Math.round(residents*.12);s.educated+=Math.round(residents*.12);s.stability=Math.max(0,s.stability-7);event(s,'expand','Согласована автономная территория: '+t.ru,'Autonomous territory agreed: '+t.name);return ok();}
 case 'army':{const n=+a.size;if(!Number.isInteger(n)||n<0||n>Math.floor(s.population*.15))return fail('Лимит мобилизации — 15% населения','Mobilization limit — 15% of population');if(n>s.army){const d=n-s.army;if(s.stock.equipment<d*.08||s.accounts.treasury<d*900)return fail('Не хватает оснащения или средств','Insufficient equipment or treasury');sink(s,s.stock,'equipment',d*.08);money(s,'treasury','household',d*900);}s.army=n;return ok();}
 case 'war':{if(!p||s.war||s.army<40||s.nation.status!=='sovereign')return fail('Нужны суверенитет и ≥40 военнослужащих','Requires sovereignty and ≥40 service members');s.war={partner:p.id,months:0};p.relation=0;p.treatyUntil=0;s.blockade=6;for(const q of s.partners){q.relation=Math.max(0,q.relation-18);if(q.strategy==='security'&&q.relation<25)q.recognized=false;}s.nation.recognized=metrics(s).recognition>=4;event(s,'war','Начался вооружённый конфликт: '+partnerOf(p.id).ru,'Armed conflict began: '+partnerOf(p.id).name);return ok();}
 case 'peace':{if(!s.war)return fail('Нет войны','Not at war');const other=s.partners.find(x=>x.id===s.war.partner);if(s.war.months<3)return fail('Перемирие доступно через 3 месяца','Ceasefire available after 3 months');const fee=Math.min(s.accounts.treasury,80000+s.war.months*12000);money(s,'treasury',other.id,fee);s.war=null;s.blockade=0;event(s,'peace','Заключено перемирие','Ceasefire signed');return ok();}
 default:return fail('Неизвестная команда','Unknown action');
 }
}
export function creditLimit(s){return Math.max(0,Math.min(s.accounts.bank,Math.max(250000,s.population*1400+Math.max(0,s.last.income)*14)-s.debt));}
function send(s,p,good,direction,qty){
 const host=siteOf(s.territories[0].id),partner=partnerOf(p.id),km=distance(host,partner);
 if(s.blockade>0||s.war?.partner===p.id||p.relation<5)return fail('Маршрут закрыт','Route closed');
 const capacity=Math.max(0,metrics(s).port-s.shipments.filter(x=>x.depart===s.month).reduce((a,x)=>a+x.qty,0));
 const freight=20+km*.008,tariff=p.treatyUntil>s.month?.03:.10;
 const unit=p.price[good],cost=direction==='import'?unit*(1+tariff)+freight:unit*(1-tariff)-freight;
 if(cost<=0)return fail('Фрахт превышает цену товара','Freight exceeds commodity value');
 const source=direction==='import'?p.stock:s.stock, payer=direction==='import'?'enterprise':p.id;
 qty=Math.min(qty,source[good],capacity,s.accounts[payer]/(direction==='import'?cost:unit));
 if(!Number.isFinite(qty)||qty<.01)return fail('Нет товара, денег или мощности порта','No stock, funds or port capacity');
 let total=qty*(direction==='import'?cost:unit);
 if(direction==='import'){money(s,'enterprise',p.id,qty*unit);money(s,'enterprise','treasury',qty*unit*tariff);money(s,'enterprise','external',qty*freight);}
 else {money(s,p.id,'enterprise',qty*cost);money(s,p.id,'treasury',Math.min(qty*unit*tariff,qty*(unit-cost)));money(s,p.id,'external',Math.max(0,total-qty*cost-Math.min(qty*unit*tariff,qty*(unit-cost))));}
 source[good]-=qty;
 const eta=s.month+Math.max(1,Math.ceil(km/6500)+1);
 s.shipments.push({id:s.nextId++,good,qty,original:qty,direction,partner:p.id,depart:s.month,eta,km,total});
 p.traded+=qty;s.tradeVolume+=qty;return ok('Отправлено '+qty.toFixed(1)+' т; прибытие через '+(eta-s.month)+' мес.','Dispatched '+qty.toFixed(1)+' t; ETA '+(eta-s.month)+' months');
}
function foreign(s){
 for(const p of s.partners){const def=partnerOf(p.id),cycle=1+Math.sin((s.month+p.id.charCodeAt(0))*.29)*.09;
 for(const k of keys){const sector=['wheat','flour','bread','timber','boards'].includes(k)?def.food:['oil','coal','fuel'].includes(k)?def.energy:def.industry;
 const base=1000*def.scale,desired=base*cycle,stockGoal=base*11;
 const response=clamp((stockGoal-p.stock[k])/stockGoal,-.5,.8);
 const output=base*sector*p.capacity*(1+response);
 src(s,p.stock,k,output);sink(s,p.stock,k,desired);
 if(p.stock[k]>stockGoal*2.5)sink(s,p.stock,k,(p.stock[k]-stockGoal*2.5)*.4); // foreign consumption / storage disposal
 p.price[k]=GOODS[k].price*clamp(1+(stockGoal-p.stock[k])/stockGoal*.8,.6,2.2);
 }
 if(s.month%6===0&&s.accounts[p.id]>900000&&p.capacity<2.1){const scarcity=keys.reduce((a,k)=>a+p.price[k]/GOODS[k].price,0)/keys.length;if(scarcity>1.04){money(s,p.id,'external',70000*def.scale);p.capacity+=(p.strategy==='industry'?.045:p.strategy==='security'?.025:.035);p.investment++;if(s.month%12===0)event(s,'foreign',def.ru+': инвестиции в производство',def.name+': production investment');}}
 if(p.traded>0&&s.month%3===0&&s.war?.partner!==p.id)p.relation=clamp(p.relation+Math.min(3,p.traded/300),0,100);
 p.traded*=.75;
 }
}
function foreignTrade(s){
 // Aggregate foreign markets make their own inter-country purchases, independently of player actions.
 const keep=[];
 for(const sh of s.foreignShipments){
   if(sh.eta>s.month){keep.push(sh);continue;}
   const buyer=s.partners.find(p=>p.id===sh.buyer),loss=sh.qty*clamp(sh.km/1600000+GOODS[sh.good].spoil*.18,0,.07);
   buyer.stock[sh.good]+=sh.qty-loss;s.ledger.sink[sh.good]+=loss;
 }
 s.foreignShipments=keep;
 for(const buyer of s.partners){
   const def=partnerOf(buyer.id),goal=11000*def.scale;
   const shortages=keys.filter(k=>buyer.stock[k]<goal*.72).sort((a,b)=>buyer.stock[a]-buyer.stock[b]);
   if(!shortages.length)continue;
   const good=shortages[0],incoming=s.foreignShipments.filter(x=>x.buyer===buyer.id&&x.good===good).reduce((a,x)=>a+x.qty,0);
   const candidates=s.partners.filter(p=>p.id!==buyer.id&&p.stock[good]>11000*partnerOf(p.id).scale*1.12).sort((a,b)=>a.price[good]-b.price[good]||a.id.localeCompare(b.id));
   const seller=candidates[0];if(!seller)continue;
   const km=distance(def,partnerOf(seller.id)),freight=18+km*.007,unit=seller.price[good];
   const qty=Math.min(550*def.scale,goal*.85-buyer.stock[good]-incoming,seller.stock[good]-11000*partnerOf(seller.id).scale,s.accounts[buyer.id]/(unit+freight));
   if(qty<1)continue;
   const id=[buyer.id,seller.id].sort().join('-');let deal=s.foreignDeals.find(x=>x.id===id);
   if(!deal){deal={id,volume:0,until:0};s.foreignDeals.push(deal);}
   deal.volume+=qty;const discounted=deal.until>s.month?unit*.96:unit;
   money(s,buyer.id,seller.id,qty*discounted);money(s,buyer.id,'external',qty*freight);seller.stock[good]-=qty;
   s.foreignShipments.push({id:s.nextId++,buyer:buyer.id,seller:seller.id,good,qty,depart:s.month,eta:s.month+Math.max(1,Math.ceil(km/6500)+1),km});
   if(deal.volume>1500&&deal.until<=s.month){
     deal.until=s.month+36;event(s,'foreign-treaty',partnerOf(buyer.id).ru+' и '+partnerOf(seller.id).ru+': торговое соглашение',partnerOf(buyer.id).name+' and '+partnerOf(seller.id).name+': trade agreement');
   }
 }
 for(const d of s.foreignDeals)d.volume*=.94;
}
function arrivals(s){
 const keep=[];let left=metrics(s).port;
 for(const sh of s.shipments){if(sh.eta>s.month){keep.push(sh);continue;}if(s.blockade>0||s.war?.partner===sh.partner||left<.01){sh.eta++;keep.push(sh);continue;}
 const q=Math.min(sh.qty,left);left-=q;sh.qty-=q;
 const loss=q*clamp(sh.km/1500000+GOODS[sh.good].spoil*.25+metrics(s).risk*.012,0,.08),delivered=q-loss;
 s.ledger.sink[sh.good]+=loss;s.last.loss+=loss;
 const p=s.partners.find(x=>x.id===sh.partner);
 (sh.direction==='import'?s.stock:p.stock)[sh.good]+=delivered;
 s.last[sh.direction==='import'?'imports':'exports']+=delivered;
 if(sh.qty>.000001){sh.eta++;keep.push(sh);}else if(sh.qty>0)s.ledger.sink[sh.good]+=sh.qty;
 }s.shipments=keep;
}
function contracts(s){
 for(const c of s.contracts){if(!c.active)continue;const p=s.partners.find(x=>x.id===c.partner);const inbound=s.shipments.filter(x=>x.good===c.good&&x.direction==='import').reduce((a,x)=>a+x.qty,0);
 const qty=c.direction==='import'?Math.min(c.limit,Math.max(0,c.target-s.stock[c.good]-inbound)):Math.min(c.limit,Math.max(0,s.stock[c.good]-c.target));
 if(qty>.01)send(s,p,c.good,c.direction,qty);
 }
}
function production(s){
 const m=metrics(s),wage=205,labour=m.workers;
 const jobs=sum(Object.fromEntries(Object.entries(s.buildings).map(([k,n])=>[k,n*BUILDINGS[k].jobs])));
 const wageBudget=s.accounts.enterprise/wage;
 const factor=jobs?Math.min(1,labour/jobs,wageBudget/jobs):0;
 s.last.employment=Math.min(jobs,labour,wageBudget);s.unemployment=labour?1-s.last.employment/labour:0;
 const pay=money(s,'enterprise','household',s.last.employment*wage);const tax=money(s,'household','treasury',pay*s.tax);s.last.income+=tax;
 const nPower=s.buildings.power,nWater=s.buildings.water;
 const fuel=sink(s,s.stock,'fuel',Math.min(nPower*20*factor,s.stock.fuel));s.last.used.fuel+=fuel;
 s.last.power=fuel*9; // MWh/month in this game's simplified utility model
 s.last.water=nWater*9000*factor*m.water; // m³/month
 s.last.utilityCoverage=clamp(Math.min(s.last.power/Math.max(1,s.population*.025),s.last.water/Math.max(1,s.population*2.6)),0,1);
 const prodJobs=Math.max(1,jobs-nPower*BUILDINGS.power.jobs-nWater*BUILDINGS.water.jobs);
 const util=Math.min(1,s.last.power/(prodJobs*.27+s.population*.025),s.last.water/(prodJobs*5+s.population*2.6));
 const f=factor*util;
 const skill=1+Math.min(.25,s.educated/Math.max(1,s.population)*.35),industrial=1+(s.laws.industry?.coverage||0)*.18;
 const add=(k,n)=>{src(s,s.stock,k,n);s.last.produced[k]+=n;s.last.gdp+=n*GOODS[k].price;};
 const take=(k,n)=>{const q=sink(s,s.stock,k,n);s.last.used[k]+=q;return q;};
 const season=date(s).month;
 const crop=s.territories.map(t=>siteOf(t.id));
 const harvest=crop.reduce((a,t)=>a+((t.lat>=0?[7,10]:[1,4]).includes(season)?t.area*m.soil/crop.reduce((z,y)=>z+y.area,0):0),0);
 if(harvest>0){const q=s.buildings.farm*350*harvest*f*(s.drought>0?.10:.85+random(s)*.3);add('wheat',q);if(s.drought>0)event(s,'drought','Неурожай: низкий сбор пшеницы','Crop failure: low wheat harvest');}
 const regrow=Math.min(Math.max(0,crop.reduce((a,t)=>a+reserves(t).forest,0)-s.deposits.forest),crop.reduce((a,t)=>a+t.forest*t.area*2,0));s.deposits.forest+=regrow;
 const extracts=[['forestry','forest','timber',85],['mine','ore','ore',100],['coalMine','coal','coal',105],['oilfield','oil','oil',110]];
 for(const [b,d,k,r] of extracts){const want=s.buildings[b]*r*f,need=want*.035;const amount=Math.min(want,s.deposits[d],s.stock.fuel/.035);take('fuel',amount*.035);s.deposits[d]-=amount;add(k,amount);if(want>amount+.01)s.last.reasons[b]=s.deposits[d]<=.01?'deposit':'fuel';}
 for(const b of ['mill','bakery','sawmill','steelworks','factory','refinery']){
 const def=BUILDINGS[b],r=def.recipe,want=s.buildings[b]*r.rate*f*(b==='steelworks'||b==='factory'||b==='refinery'?skill*industrial:1);let actual=want,reason=util<.99?'utilities':factor<.99?'workers':'none';
 for(const [k,n] of Object.entries(r.in)){if(s.stock[k]/n<actual){actual=s.stock[k]/n;reason=k;}}
 for(const [k,n] of Object.entries(r.in))take(k,actual*n);
 for(const [k,n] of Object.entries(r.out))add(k,actual*n);
 if(s.buildings[b]>0&&actual+1e-6<s.buildings[b]*r.rate)s.last.reasons[b]=reason;
 }
 if(factor<.98)s.last.reasons.workforce=wageBudget<labour?'cash':'workers';
 if(util<.98)s.last.reasons.utilities=s.last.power/(prodJobs*.27+s.population*.025)<s.last.water/(prodJobs*5+s.population*2.6)?'power':'water';
}
function consume(s){
 const need=s.population*.028,available=s.stock.bread;
 const price=GOODS.bread.price*(1+clamp(1-available/Math.max(1,need*2),0,1)*.65);
 const bought=Math.min(need,available,s.accounts.household/price);
 money(s,'household','enterprise',bought*price);sink(s,s.stock,'bread',bought);s.last.used.bread+=bought;
 // During shortages households can consume grain directly, less efficient.
 const grain=Math.min((need-bought)*1.45,s.stock.wheat,s.accounts.household/GOODS.wheat.price);
 money(s,'household','enterprise',grain*GOODS.wheat.price);sink(s,s.stock,'wheat',grain);s.last.used.wheat+=grain;
 s.food=clamp((bought+grain/1.45)/Math.max(1,need),0,1);s.last.food=s.food;
 // Utility and housing fees purchase services actually available this month; no money issuance.
 const housed=Math.min(1,metrics(s).housing/s.population),service=s.population*(5*housed+8*(s.last.utilityCoverage||0));
 s.last.serviceRevenue=money(s,'household','enterprise',service);
 for(const k of keys){const delta=sink(s,s.stock,k,s.stock[k]*GOODS[k].spoil);s.last.loss+=delta;}
 const excess=Math.max(0,sum(s.stock)-metrics(s).storage);if(excess>0){const all=sum(s.stock);for(const k of keys)s.last.loss+=sink(s,s.stock,k,excess*s.stock[k]/all);}
}
function reforms(s){
 for(const [id,l] of Object.entries(s.laws)){const def=LAWS[id];
 if(l.stage==='debate'){l.left--;if(l.left<=0){l.stage='implementation';l.left=def.implement;event(s,'law','Принят закон: '+def.ru,'Law passed: '+def.en);}continue;}
 if(l.stage==='implementation'){if(s.accounts.treasury>=def.cost&&s.stability>25){s.last.expenses+=money(s,'treasury','household',def.cost);l.left--;l.funding+=def.cost;if(l.left<=0){l.stage='active';event(s,'law','Внедрён закон: '+def.ru,'Law implemented: '+def.en);}}continue;}
 const upkeep=def.cost*.35;if(s.accounts.treasury>=upkeep){s.last.expenses+=money(s,'treasury','household',upkeep);l.coverage=clamp(l.coverage+.08,0,1);}else l.coverage=Math.max(0,l.coverage-.05);
 if(id==='education'){const cohort=Math.min(s.children*.05,s.buildings.school*22)*l.coverage;if(cohort>0)l.cohorts.push({count:cohort,graduate:s.month+36});const grads=l.cohorts.filter(x=>x.graduate<=s.month).reduce((a,x)=>a+x.count,0);s.educated=Math.min(s.population-s.children,s.educated+grads);l.graduates+=grads;l.cohorts=l.cohorts.filter(x=>x.graduate>s.month);}
 }
}
function demographic(s){
 const m=metrics(s),welfare=s.laws.welfare?.coverage||0,mig=s.laws.migration?.coverage||0;
 const births=s.population*(.00085+.00035*s.food),deaths=s.population*(.0006+(1-s.food)*.009+(s.war? .0008:0))*(1-welfare*.15);
 const appeal=(s.food-.85)*2+(s.stability-55)/70-s.unemployment*.9+mig*.5-(s.war?.partner?1:0);
 const migration=clamp(s.population*appeal*.008,-s.population*.025,Math.max(0,m.housing-s.population)*.08);
 const prev=s.population;const change=births-deaths+migration;
 s.population=Math.max(1,prev+change);s.children=clamp(s.children+births-s.children/216+(migration-deaths)*.2,0,s.population*.45);
 s.elders=clamp(s.elders+(prev-s.children-s.elders)/530-s.elders/230+(migration-deaths)*.12,0,s.population*.4);
 s.educated=clamp(s.educated+(migration-deaths)*.15,0,s.population-s.children);
 s.army=Math.min(s.army,Math.floor(s.population*.15));
 s.last.births=births;s.last.deaths=deaths;s.last.migration=migration;
 const housingPenalty=Math.max(0,s.population/m.housing-1);
 s.stability=clamp(s.stability+(s.food-.9)*5+(1-s.unemployment)*1.4-s.unemployment*.7-(1-(s.last.utilityCoverage||0))*.9-(s.tax-.18)*3-housingPenalty*2-(s.war?2.2:0)-(s.defaulted?2:0),0,100);
}
function finance(s){
 const b=s.buildings,maintenance=Object.entries(b).reduce((a,[k,n])=>a+n*BUILDINGS[k].upkeep,0);
 const lease=s.territories.filter(x=>x.status==='lease').reduce((a,x)=>a+siteOf(x.id).cost*.003,0);
 const publicCost=maintenance+s.population*4+s.army*(s.war?2300:420)+lease+(s.war?45000:0);
 const interest=s.debt*(s.defaulted?.013:.006),total=publicCost+interest;
 if(s.accounts.treasury<total&&!s.defaulted){const need=total-s.accounts.treasury+20000,n=Math.min(need,creditLimit(s));if(n>0){money(s,'bank','treasury',n);s.debt+=n;event(s,'loan','Автоматический заём','Emergency bond issue');}}
 if(s.accounts.treasury<total){if(!s.defaulted)event(s,'default','Дефолт: бюджет не покрывает обязательства','Default: obligations exceed liquid funds');s.defaulted=true;}
 s.last.expenses+=money(s,'treasury','bank',interest);
 s.last.expenses+=money(s,'treasury','enterprise',Math.min(publicCost*.45,s.accounts.treasury));
 s.last.expenses+=money(s,'treasury','household',Math.min(publicCost*.45,s.accounts.treasury));
 s.last.expenses+=money(s,'treasury','external',publicCost*.10);
 // public enterprise dividend, beyond working capital; explicit transfer, not minting.
 const profit=Math.max(0,s.accounts.enterprise-850000);
 s.last.income+=money(s,'enterprise','treasury',profit*.025);
 // Transaction tax budget income is derived from treasury delta in step.
 if(s.war){s.war.months++;const supply=Math.min(s.stock.fuel,s.army*.08);sink(s,s.stock,'fuel',supply);sink(s,s.stock,'equipment',s.army*.012);
 if(supply<s.army*.08*.5)s.army=Math.floor(s.army*.94);if(s.war.months%4===0)s.blockade=Math.max(s.blockade,2);if(s.war.months>36||s.army<15){s.war=null;s.blockade=0;event(s,'ceasefire','Конфликт прекратился из-за истощения','Conflict ended through exhaustion');}}
}
function influence(s){
 const m=metrics(s);
 const economy=clamp(Math.log1p(s.population*Math.max(0,1-s.unemployment)/500)*9+Math.log1p(s.last.gdp/30000)*7,0,100);
 const trade=clamp(Math.log1p(s.tradeVolume/600)*15+s.partners.filter(p=>p.treatyUntil>s.month).length*5,0,100);
 const diplomacy=clamp(m.recognition*6+s.partners.reduce((a,p)=>a+p.relation,0)/s.partners.length*.38,0,100);
 const technology=clamp(s.educated/Math.max(1,s.population)*60+s.buildings.factory*4+s.buildings.steelworks*3,0,100);
 const military=clamp(Math.log1p(s.army/30)*18,0,100);
 s.influence={economy,trade,diplomacy,technology,military,score:economy*.28+trade*.25+diplomacy*.24+technology*.17+military*.06};
}
export function partnerInfluence(s){return s.partners.map(p=>{const d=partnerOf(p.id);return {id:p.id,score:clamp(40+Math.log(d.scale)*15+(p.capacity-1)*9+(d.industry-1)*7+(d.strategy==='security'?4:0),0,100)};}).sort((a,b)=>b.score-a.score);}
function snapshot(s){s.history.push({month:s.month,cash:s.accounts.treasury,pop:s.population,gdp:s.last.gdp,food:s.food,debt:s.debt,influence:s.influence.score});if(s.history.length>1200)s.history.shift();}
export function tick(s){
 const oldMoney=s.accounts.treasury,oldDebt=s.debt;s.last={income:0,expenses:0,gdp:0,employment:0,produced:empty(),used:empty(),reasons:{},imports:0,exports:0,loss:0,power:0,water:0,births:0,deaths:0,migration:0,food:1};
 s.month++;s.tradeVolume*=.975;if(s.blockade>0)s.blockade--;if(s.drought>0)s.drought--;if(s.month%12===0&&random(s)<.15){s.drought=4;event(s,'weather','Засуха: снижена урожайность','Drought: reduced crop yield');}
 foreign(s);foreignTrade(s);arrivals(s);
 for(const q of s.queue){if(metrics(s).workers>20)q.left--;if(q.left<=0){s.buildings[q.building]++;const def=BUILDINGS[q.building];event(s,'build','Построено: '+def.ru,'Completed: '+def.en);}}
 s.queue=s.queue.filter(x=>x.left>0);
 production(s);consume(s);reforms(s);demographic(s);finance(s);contracts(s);
 if(s.food<.65 && (s.month===1||s.history.at(-1)?.food>=.65||s.month%6===0))event(s,'hunger','Продовольственный кризис','Food crisis');
 if(s.territories[0].leaseUntil!==null&&s.month===s.territories[0].leaseUntil){s.territories[0].status='disputed';s.territories[0].claim=true;s.nation.status='disputed';s.stability=Math.max(0,s.stability-20);event(s,'lease','Срок аренды истёк; статус спорный','Lease expired; status disputed');}
 s.last.income=s.accounts.treasury-oldMoney-(s.debt-oldDebt)+s.last.expenses;
 influence(s);snapshot(s);return s;
}
export function audit(s){
 const st=totalStock(s),error=Object.fromEntries(keys.map(k=>[k,st[k]-(s.ledger.initial[k]+s.ledger.source[k]-s.ledger.sink[k])]));
 const moneyError=sum(s.accounts)-s.ledger.money;
 return {ok:Math.abs(moneyError)<.01&&Object.values(error).every(v=>Math.abs(v)<.01)&&nums(s.stock)&&nums(s.accounts)&&nums(s.deposits)&&s.partners.every(p=>nums(p.stock))&&s.shipments.every(p=>Number.isFinite(p.qty)&&p.qty>=0&&keys.includes(p.good)&&partnerOf(p.partner))&&s.foreignShipments.every(p=>Number.isFinite(p.qty)&&p.qty>=0&&keys.includes(p.good)&&partnerOf(p.buyer)&&partnerOf(p.seller))&&Number.isFinite(s.population)&&s.population>0&&s.children+s.elders<=s.population+1e-5&&s.debt>=-1e-5,moneyError,resourceError:error};
}
export function encode(s){return JSON.stringify(s);}
export function decode(raw){
 let s;try{s=JSON.parse(raw);}catch{throw Error('Invalid JSON');}
 const finite=v=>typeof v==='number'&&Number.isFinite(v),integer=v=>Number.isInteger(v)&&v>=0;
 const validBag=(o,ks)=>o&&Object.keys(o).length===ks.length&&ks.every(k=>finite(o[k])&&o[k]>=-1e-6);
 const array=(x,n=100000)=>Array.isArray(x)&&x.length<=n;
 const status=['sovereign','lease','autonomy','disputed'];
 try{
 if(s?.version!==VERSION||s.scenario!=='modern-2027'||!integer(s.month)||!integer(s.rng)||s.rng>0xffffffff||!integer(s.nextId)||
 !s.nation||typeof s.nation.name!=='string'||typeof s.nation.capital!=='string'||typeof s.nation.currency!=='string'||!status.includes(s.nation.status)||!/^#[0-9a-f]{6}$/i.test(s.nation.flag)||
 !array(s.territories,SITES.length)||!s.territories.length||new Set(s.territories.map(t=>t.id)).size!==s.territories.length||s.territories.some(t=>!siteOf(t.id)||!status.includes(t.status))||
 !finite(s.population)||s.population<=0||!['children','elders','educated','stability','food','tax','debt','unemployment','tradeVolume'].every(k=>finite(s[k])&&s[k]>=0)||s.food>1||s.stability>100||s.tax>.55||s.tax<.05||s.unemployment>1||!integer(s.army)||
 !validBag(s.stock,keys)||!validBag(s.deposits,['forest','ore','coal','oil'])||!validBag(s.accounts,['treasury','enterprise','household','bank','external',...PARTNERS.map(p=>p.id)])||
 !validBag(s.buildings,Object.keys(BUILDINGS))||!Object.values(s.buildings).every(integer)||
 !array(s.partners,PARTNERS.length)||s.partners.length!==PARTNERS.length||new Set(s.partners.map(p=>p.id)).size!==PARTNERS.length||s.partners.some(p=>!partnerOf(p.id)||!validBag(p.stock,keys)||!validBag(p.price,keys)||!finite(p.relation)||p.relation<0||p.relation>100||!finite(p.capacity)||p.capacity<=0||!finite(p.traded))||
 !array(s.queue,12)||s.queue.some(q=>!BUILDINGS[q.building]||!integer(q.left)||!integer(q.total))||
 !array(s.contracts,30)||s.contracts.some(c=>!partnerOf(c.partner)||!keys.includes(c.good)||!['import','export'].includes(c.direction)||!finite(c.target)||c.target<0||!finite(c.limit)||c.limit<=0)||
 !array(s.shipments)||s.shipments.some(x=>!partnerOf(x.partner)||!keys.includes(x.good)||!finite(x.qty)||x.qty<0||!integer(x.eta)||!integer(x.depart)||!['import','export'].includes(x.direction))||
 !array(s.foreignShipments)||s.foreignShipments.some(x=>!partnerOf(x.buyer)||!partnerOf(x.seller)||!keys.includes(x.good)||!finite(x.qty)||x.qty<0||!integer(x.eta))||
 !array(s.foreignDeals,45)||!array(s.history,1200)||!array(s.events,300)||!s.laws||Object.entries(s.laws).some(([k,v])=>!LAWS[k]||!['debate','implementation','active'].includes(v.stage)||!finite(v.coverage)||!array(v.cohorts))||
 !s.ledger||!validBag(s.ledger.source,keys)||!validBag(s.ledger.sink,keys)||!validBag(s.ledger.initial,keys)||!finite(s.ledger.money)||!s.last||!s.influence||!audit(s).ok)throw Error();
 }catch{throw Error('Invalid or incompatible save');}
 return clone(s);
}
