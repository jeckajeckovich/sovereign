import {act,serialize,restore,goods} from './living.mjs';
import {GOODS,BUILDINGS} from './foundation-data.mjs';
import {GEO} from './geography.mjs';
const number=x=>Number(x.replace(',','.'));
function single(text,s,region){
 const v=String(text).trim(),lower=v.toLowerCase(),partner=(v.match(/\b[A-Z]{3}\b/g)||[]).find(x=>GEO[x]);let a;
 if(/(?:^tax|налог)/i.test(v)){const m=v.match(/(\d+(?:[.,]\d+)?)\s*%/);if(m)a={type:'tax',value:number(m[1])/100};}
 if(!a&&/^(?:build|construct|постро|строит)/i.test(v)){const k=Object.keys(BUILDINGS).find(k=>[k,BUILDINGS[k].en,BUILDINGS[k].ru].some(x=>lower.includes(x.toLowerCase())))||(/школ|school/i.test(v)?'school':/порт|port/i.test(v)?'port':/жиль|housing/i.test(v)?'housing':/ферм|farm/i.test(v)?'farm':null);if(k)a={type:'build',building:k};}
 if(!a&&/^(import|импорт)/i.test(v)){const m=v.match(/(\d+(?:[.,]\d+)?)/),g=goods.find(k=>[k,GOODS[k].en.toLowerCase(),GOODS[k].ru.toLowerCase()].some(w=>lower.includes(w)));if(m&&g&&partner&&region)a={type:'send',from:partner,to:region,good:g,qty:number(m[1])};}
 if(!a&&/^(trade agreement|торговое соглашение|recognition|признание)/i.test(v)&&partner){const m=v.match(/(\d+)\s*(?:years|лет|года)/i),payment=v.match(/(?:\$|payment\s+|выплат[аы]?\s+)(\d+(?:[.,]\d+)?)/i);if(m)a={type:'proposeTreaty',partner,years:+m[1],terms:[{kind:/recognition|признание/i.test(v)?'recognition':'trade'},{kind:'payment',amount:payment?number(payment[1]):0}]};}
 if(!a&&/^(?:invest|subsidize|инвестир|субсид)/i.test(v)){const m=v.match(/(\d+(?:[.,]\d+)?)/);if(m)a={type:'invest',amount:number(m[1])};}
 return a?{...a,region}:null;
}
export function parseDecision(text,s,region){
 const v=String(text).trim(),parts=v.split(/\s*;\s*|\s*\n\s*|,\s+(?=(?:направ|постро|предостав|повыс|сниз|build|invest|raise|lower|import))|\s+(?:и|and)\s+(?=(?:постро|предостав|повыс|сниз|импорт|build|invest|raise|lower|import))/i).filter(Boolean);
 if(parts.length>10)return {error:'Maximum 10 actions / Не более 10 действий'};
 const actions=parts.map(p=>single(p,s,region));const unknown=parts.filter((_,i)=>!actions[i]);if(unknown.length)return {error:'Уточните / Clarify: '+unknown.join('; ')};
 if(actions.filter(x=>x.type==='tax').length>1)return {error:'Противоречивые налоговые решения / Conflicting tax changes'};
 return actions.length===1?{action:actions[0]}:actions.length?{action:{type:'batch',actions}}:{error:'Введите решение / Enter a decision'};
}
export function previewDecision(s,action){const copy=restore(serialize(s)),q=act(copy,action);return {...q,treasuryChange:copy.treasury-s.treasury};}
