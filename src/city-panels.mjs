// Small overlays delegate all mutations to the normal campaign actions.
import {GEO} from './geography.mjs'
function element(tag,label){
 const el=document.createElement(tag)
 if(label!=null)el.textContent=label
 return el
}
function button(text,fn,id){
 const el=element('button',text);el.id=id;el.onclick=fn;return el
}
function open(root,t,title){
 const d=element('dialog');root.append(d);d.className='citySheet'
 d.append(element('h3',title));d.onclose=()=>d.remove()
 d.append(button(t('Закрыть','Close'),()=>d.close(),'dismissSheet'))
 d.showModal();return d
}
const cash=n=>'$'+Math.round(n).toLocaleString()
export function budgetSheet(root,s,t,act){
 const d=open(root,t,t('Казна · последний месяц','Treasury · last month'))
 const total=k=>s.regions.reduce((a,r)=>a+(r.last.budget?.[k]||0),0)
 const rows=[[t('Налог с зарплат','Income tax'),total('incomeTax')],[t('Налог с бизнеса','Business tax'),total('businessTax')],[t('Другие доходы','Other income'),s.last.income-total('businessTax')-total('incomeTax')],[t('Управление','Administration'),-total('administration')],[t('Прочие расходы','Other expenses'),total('administration')-s.last.expenses],[t('Итого','Balance'),s.last.income-s.last.expenses]]
 for(const [name,n] of rows){
  const row=element('div',name);row.append(element('output',(n<0?'−':'+')+cash(Math.abs(n))));d.append(row)
 }
 const goods=k=>s.regions.reduce((n,r)=>n+(r.last[k]||0),0)
 const trade=element('details')
 trade.append(element('summary',t('Из чего рассчитан налог на бизнес','Business tax breakdown')))
 for(const [key,label] of [['goodsExports',t('Экспорт товаров','Goods sold abroad')],['goodsImports',t('Импорт с доставкой','Delivered import costs')],['wages',t('Выплаты работникам','Payroll')],['taxableSurplus',t('Облагаемый остаток','Taxable surplus')]]){
  const row=element('div',label);row.append(element('output',cash(goods(key))));trade.append(row)
 }
 trade.append(element('p',t('Учитываются также продажи внутри страны, экспорт услуг и непокрытые расходы прошлых месяцев. Счета проводятся при оплате.','Includes domestic sales, service exports and prior uncovered costs. Invoices count on payment.')))
 d.append(trade)
 const rate=element('input');rate.type='number';rate.min=5;rate.max=45;rate.step=.1;rate.required=true;rate.value=(100*s.tax).toFixed(1);rate.id='cityRate'
 const info=element('p')
 rate.oninput=()=>{
  const delta=s.regions.reduce((v,r)=>{
   const f=.86+(r.laws.tax?.progress||0)*.14
   return v+(r.last.wages||0)*(Math.max(.05,rate.valueAsNumber*.01*f)-Math.max(.05,s.tax*f))
  },0)
  info.textContent=rate.checkValidity()?t('При тех же зарплатах изменение налога за месяц ≈ ','With unchanged wages, monthly tax change ≈ ')+cash(delta)+t('. Выше ставка — меньше средств у жителей на покупки.','. Higher rates leave less household spending money.'):t('Допустимо 5–45%','Enter 5–45%')
 }
 rate.oninput();d.append(element('label',t('Подоходный налог, %','Income tax, %')),rate,info,button(t('Применить','Apply'),()=>{if(rate.reportValidity()&&act({type:'tax',value:rate.valueAsNumber/100}).ok)d.close()},'applyRate'))
}
export function negotiationSheet(root,s,r,t,act,back,refresh){
 const d=open(root,t,t('Торговое соглашение','Trade agreement'))
 const partner=element('select'),status=element('p'),terms=element('p',t('10 лет · взаимные торговые льготы. Надбавка при импорте и скидка при экспорте уменьшаются с 8% до 4%.','10 years · mutual preferences. Import markup and export discount fall from 8% to 4%.'))
 for(const c of Object.values(s.countries).filter(c=>c.id===c.sovereign)){
  const g=GEO[c.id];partner.add(new Option(t(g?.ru,g?.name)||c.id,c.id))
 }
 partner.value=s.countries[r.owner]?.sovereign||r.owner
 const current=()=>s.negotiations.find(v=>v.partner===partner.value&&v.expires>=s.month&&v.terms.length===2&&v.terms.some(x=>x.kind==='trade')&&v.terms.some(x=>x.kind==='payment'))
 const propose=button(t('Предложить без выплаты','Offer without payment'),()=>{
  if(s.negotiations.some(v=>v.partner===partner.value&&v.expires>=s.month))return
  const result=act({type:'proposeTreaty',partner:partner.value,years:10,terms:[{kind:'trade'},{kind:'payment',amount:0}]})
  update();if(!result.ok)status.textContent=t('Отказ · конфликт или отношения ниже 15','Refused · conflict or relations below 15')
 },'offerTrade')
 const sign=button(t('Подписать','Sign'),()=>{
  const n=current();if(!n)return
  const result=act({type:'signTreaty',id:n.id})
  update();refresh();if(!result.ok)status.textContent=t('Проверьте бюджет и действующие договоры','Check funds and active treaties')
 },'signTrade')
 function update(){
  const id=partner.value,n=current(),active=s.treaties.find(v=>v.partner===id&&v.until>s.month&&v.terms.some(x=>x.kind==='trade'))
  const other=s.negotiations.some(v=>v.partner===id&&v.expires>=s.month)
  const cost=n?.terms.find(x=>x.kind==='payment').amount||0
  propose.disabled=!!active||other;sign.hidden=!n||!!active;sign.disabled=s.treasury<cost
  status.textContent=t('Отношения ','Relations ')+Math.round(s.countries[id]?.relation||0)+' · '+(active?t('Действует ещё ','Active for ')+(active.until-s.month)+t(' мес.',' mo.'):n?t('Разовая выплата ','One-time payment ')+cash(cost)+' · '+n.years+t(' лет',' years')+(sign.disabled?t(' · не хватает средств',' · insufficient funds'):''):other?t('Есть другое предложение. Откройте дипломатию.','Another negotiation is pending. Open diplomacy.'):t('Ожидается предложение','Awaiting offer'))
 }
 partner.onchange=update;d.append(partner,terms,status,propose,sign,button(t('Все переговоры','All negotiations'),()=>{d.close();back()},'allTreaties'));update()
}
