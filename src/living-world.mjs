import {GOODS} from './scenario.mjs';
import {GEO,WORLD,km} from './geography.mjs';
export const goods=Object.keys(GOODS);
export const zeros=()=>Object.fromEntries(goods.map(k=>[k,0]));
const clip=(x,a,b)=>Math.max(a,Math.min(b,x));
export function random(s){s.rng=(Math.imul(s.rng,1664525)+1013904223)>>>0;return s.rng/4294967296;}
export function add(s,o,k,q){if(q>0&&Number.isFinite(q)){o[k]+=q;s.ledger.source[k]+=q;}return q;}
export function take(s,o,k,q){const n=Math.min(o[k],Math.max(0,q));if(!Number.isFinite(n))throw Error('Invalid material');o[k]-=n;s.ledger.sink[k]+=n;return n;}
export function pay(a,b,q,field='cash',to='cash'){const n=Math.max(0,Math.min(a[field],q));if(!Number.isFinite(n))throw Error('Invalid money');a[field]-=n;b[to]+=n;return n;}
export function note(s,type,ru,en=ru){s.events.push({month:s.month,type,ru,en});if(s.events.length>350)s.events.shift();}
const consumption={wheat:.005,flour:.002,bread:.011,timber:.001,boards:.003,ore:.0001,coal:.002,steel:.001,equipment:.0004,oil:.0001,fuel:.009};
const grossDemand={...consumption};grossDemand.flour+=grossDemand.bread/1.15;grossDemand.wheat+=grossDemand.flour/.78;grossDemand.timber+=grossDemand.boards/.65;grossDemand.steel+=grossDemand.equipment*1.2/.8;grossDemand.ore+=grossDemand.steel*1.6;grossDemand.coal+=grossDemand.steel*.7;grossDemand.oil+=grossDemand.fuel/.86;function finalNeed(c,k){return Math.max(.001,c.pop*consumption[k]*(.6+.4*c.productivity));}export function need(c,k){return Math.max(.001,c.pop*grossDemand[k]*(.6+.4*c.productivity));}
const sources={wheat:.068,timber:.012,ore:.012,coal:.012,oil:.032};
const processing={flour:['wheat',1,.78],bread:['flour',1,1.15],boards:['timber',1,.65],steel:['ore',1.6,1,'coal',.7],equipment:['steel',1.2,.8],fuel:['oil',1,.86]};
export function makeWorld(){const out={};for(const g of WORLD.countries){const pop=Math.max(0,g.pop),gdp=Math.max(1,g.gdp*1e6),prod=clip(Math.sqrt(gdp/Math.max(1,pop)/14500),.22,2.4),code=[...g.id].reduce((a,c)=>a+c.charCodeAt(0),0);
const c={id:g.id,sovereign:g.sovereign,status:g.status,pop,area:g.area,gdp,cash:gdp*.15,households:gdp*.24,treasury:gdp*.06,debt:gdp*.24,productivity:prod,servicePerPerson:gdp/Math.max(1,pop)/12*.88,capacity:1,policy:code%3,stock:zeros(),deposits:zeros(),price:zeros(),trade:0,tradeValue:0,investment:0,food:1,stability:.65+code%30/100,army:Math.max(0,Math.floor(pop*.003)),allies:[],relation:45+code%20,recognized:false,war:null,tax:.15+code%9/100,port:Math.max(50,pop*.10),lastIncome:0,lastExpense:0};
for(const k of goods){c.stock[k]=need(c,k)*5;c.deposits[k]=sources[k]?Math.max(1,need(c,k)*9000*(.4+code%13/10)):0;c.price[k]=GOODS[k].price;}out[g.id]=c;}return out;}
export function foreignTick(s){const cs=Object.values(s.countries);const remaining=[];for(const sh of s.foreignShipments){if(sh.eta>s.month){remaining.push(sh);continue;}const c=s.countries[sh.to],seller=s.countries[sh.from];const loss=sh.qty*.008;c.stock[sh.good]+=sh.qty-loss;s.ledger.sink[sh.good]+=loss;c.tradeValue+=sh.value;seller.tradeValue+=sh.value;}s.foreignShipments=remaining;
const offers=Object.fromEntries(goods.map(k=>[k,[]]));
for(const c of cs){if(c.pop<=0)continue;const season=(s.month-1)%12+1,code=c.id.charCodeAt(0)+c.id.charCodeAt(1),labour=Math.max(0,1-c.army/Math.max(1,c.pop*.48)),factor=c.capacity*labour*(c.war ? .85 : 1);let gross=0,inputs=0;
for(const [k,rate] of Object.entries(sources)){const goal=need(c,k)*(k==='wheat'?18:12);const specialization=.22+(code*7+k.charCodeAt(0)*5)%29/10;const seasonal=k==='wheat'?((GEO[c.id].label[1]>=0?[7,10]:[1,4]).includes(season)?6:0):1;const renewable=k==='wheat'||k==='timber';let q=Math.min(Math.max(0,goal-c.stock[k]),c.pop*rate*specialization*factor*seasonal);if(!renewable){q=Math.min(q,c.deposits[k]);c.deposits[k]-=q;}add(s,c.stock,k,q);gross+=q*GOODS[k].price;}
for(const [k,[raw,ratio,yieldRate,other,otherRatio]] of Object.entries(processing)){let n=Math.min(Math.max(0,need(c,k)*9-c.stock[k])/yieldRate,c.stock[raw]/ratio,need(c,k)*(.65+(code*3+k.charCodeAt(0))%12/10)*factor);if(other)n=Math.min(n,c.stock[other]/otherRatio);inputs+=take(s,c.stock,raw,n*ratio)*GOODS[raw].price;if(other)inputs+=take(s,c.stock,other,n*otherRatio)*GOODS[other].price;add(s,c.stock,k,n*yieldRate);gross+=n*yieldRate*GOODS[k].price;}
let food=0;for(const k of goods){const want=finalNeed(c,k),actual=take(s,c.stock,k,want);if(k==='bread'||k==='wheat'||k==='flour')food+=actual/want/3;const spoil=GOODS[k].spoil*.3;take(s,c.stock,k,c.stock[k]*spoil);c.price[k]=GOODS[k].price*clip(1+(want*4-c.stock[k])/Math.max(.001,want*4)*.65,.65,2.5);if(c.stock[k]>need(c,k)*3.6)offers[k].push(c);}
c.food=food;c.pop=Math.max(0,c.pop*(1+clip(.00045+(food-.9)*.0018,-.003,.0014)));const service=c.servicePerPerson*c.pop*Math.min(1.5,c.capacity)*(.8+.2*food);const value=Math.max(0,gross-inputs)+service;c.gdp=c.gdp*.985+value*12*.015; // slower calibrated service/base and physical value-added
const wage=pay(c,c,value*.57,'cash','households'),sales=pay(c,c,Math.min(c.households,value*.62)*food,'households','cash');c.lastIncome=pay(c,c,wage*c.tax,'households','treasury')+pay(c,c,sales*.06,'cash','treasury');
c.lastExpense=pay(c,c,value*.085+ c.army*85,'treasury','households')+pay(c,s.bank,c.debt*.0025,'treasury','cash');
if(c.treasury<c.gdp*.012&&s.bank.cash>0&&c.debt<c.gdp*.95){c.debt+=pay(s.bank,c,c.gdp*.008,'cash','treasury');}
if(c.treasury>c.gdp*.08&&c.debt>0){const q=pay(c,s.bank,Math.min(c.debt,c.treasury-c.gdp*.08),'treasury','cash');c.debt-=q;}
c.stability=clip(c.stability+(food-.91)*.003,.1,1);c.tradeValue*=.975;
if(s.month%12===code%12&&c.cash>c.gdp*.05){const q=pay(c,c,c.gdp*.005,'cash','households');c.capacity=clip(c.capacity*(1+.003+c.policy*.002)-.002,.5,2.8);c.productivity=clip(c.productivity*(1+.001*(q>0)),.2,3);c.investment+=q;}
if(s.month%24===code%24)c.policy=c.food<.85?0:c.debt>c.gdp*.75?2:1;
}
for(const k of goods)offers[k].sort((a,b)=>a.price[k]-b.price[k]||b.stock[k]-a.stock[k]);
for(const c of cs){if(c.pop<=0)continue;let k=null,ratio=2.2,seller=null;for(const g of goods){const r=c.stock[g]/need(c,g);if(r<ratio){const candidate=offers[g].find(x=>x!==c&&x.stock[g]>need(x,g)*3.3&&c.war?.other!==x.id);if(candidate){k=g;ratio=r;seller=candidate;}}}if(!k||!seller)continue;
const unit=seller.price[k],qty=Math.min(need(c,k)*(3-ratio),seller.stock[k]-need(seller,k)*3.3,c.cash/(unit*1.08),c.port);if(qty<=.001)continue;const value=pay(c,seller,qty*unit);pay(c,s.bank,qty*unit*.08);seller.stock[k]-=qty;const eta=s.month+Math.max(1,Math.ceil(km(GEO[c.id].label,GEO[seller.id].label)/10000));s.foreignShipments.push({from:seller.id,to:c.id,good:k,qty,eta,value});c.trade+=qty;seller.trade+=qty;
if(s.month%24===0&&seller.sovereign===seller.id&&c.sovereign===c.id&&!c.allies.includes(seller.id)&&c.allies.length<4){c.allies.push(seller.id);if(seller.allies.length<4&&!seller.allies.includes(c.id))seller.allies.push(c.id);}
}
if(s.month%12===0){const c=cs[Math.floor(random(s)*cs.length)];if(c?.war&&s.month>=c.war.until)c.war=null;const d=cs[Math.floor(random(s)*cs.length)];if(c&&d&&c!==d&&c.sovereign===c.id&&d.sovereign===d.id&&!c.war&&!d.war&&c.stability<.42&&!c.allies.includes(d.id)&&random(s)<.12){c.war={other:d.id,until:s.month+18};d.war={other:c.id,until:s.month+18};note(s,'world-conflict',GEO[c.id].ru+' и '+GEO[d.id].ru+': конфликт',GEO[c.id].name+' and '+GEO[d.id].name+': conflict');}for(const x of cs)if(x.war&&x.war.until<=s.month)x.war=null;}
}
