import {act,serialize,restore,goods} from './living.mjs';
import {GOODS} from './foundation-data.mjs';
import {GEO} from './geography.mjs';
const number=(s)=>Number(s.replace(',','.'));
export function parseDecision(text,s,region){
 const v=String(text).trim(),lower=v.toLowerCase(),parts=v.match(/\b[A-Z]{3}\b/g)||[],partner=parts.find(x=>GEO[x]);let a;
 if(/^(tax|налог)/i.test(v)){const m=v.match(/(\d+(?:[.,]\d+)?)\s*%/);if(m)a={type:'tax',value:number(m[1])/100};}
 else if(/^(import|импорт)/i.test(v)){const m=v.match(/(\d+(?:[.,]\d+)?)/),g=goods.find(k=>[k,GOODS[k].en.toLowerCase(),GOODS[k].ru.toLowerCase()].some(w=>lower.includes(w)));if(m&&g&&partner&&region)a={type:'send',from:partner,to:region,good:g,qty:number(m[1])};}
 else if(/^(trade agreement|торговое соглашение)/i.test(v)&&partner){const m=v.match(/(\d+)\s*(?:years|лет|года)/i);if(m)a={type:'treaty',partner,years:+m[1],terms:[{kind:'trade'}]};}
 else if(/^(recognition|признание)/i.test(v)&&partner){const m=v.match(/(\d+)\s*(?:years|лет|года)/i);if(m)a={type:'treaty',partner,years:+m[1],terms:[{kind:'recognition'}]};}
 return a?{action:{...a,region}}:{error:'Unsupported or ambiguous request. Use structured trade, diplomacy or finance controls.'};
}
export function previewDecision(s,action){const copy=restore(serialize(s));return act(copy,action);}
