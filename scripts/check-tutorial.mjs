// Run after npm run build with Playwright and Chromium installed.
import { chromium } from 'playwright'
const browser=await chromium.launch({headless:true})
const page=await browser.newPage({viewport:{width:1280,height:720},acceptDownloads:true});
page.on('pageerror',e=>console.log('PAGEERROR',e.message));page.on('console',m=>{if(m.type()==='error')console.log('CONSOLE',m.text().slice(0,240))});
await page.goto(new URL('../dist/index.html',import.meta.url).href)
await page.waitForTimeout(500);
const shot=async n=>page.screenshot({path:'dist/'+n+'.png',animations:'disabled'})

const id=process.argv[2]||'1';const click=async q=>page.locator(q).evaluate(el=>{if(el.disabled||el.hidden)throw Error(el.id);el.click()})
await click('#tutorialGame');await click('[data-module=foundation]');await click('#wizardNext');await click('[data-rec="'+id+'"]');
for(let i=0;i<5;i++)await click('#wizardNext')
await click('#negotiate');await page.waitForTimeout(1200);await shot(id+'-start')
const begin=Date.now(),wait=ms=>page.waitForTimeout(ms)
const read=q=>page.locator(q).first().innerText()
const step=async()=>{await click('#step3');await wait(80)}
async function build(k){
 if(k==='office')await page.selectOption('#zones','office')
 else await click('[data-kind='+k+']')
 await click('#findLot')
 console.log(k,await read('#town3 section p'))
 if(await page.isDisabled('#confirm3')){await click('#cancel3');return false}
 await click('#confirm3')
 console.log(await read('#town3 section p'))
 return true
}
async function trade(dir,g,n){
 await click('#orders');await page.locator('dialog[open] select').nth(1).selectOption(g)
 await page.fill('dialog[open] input',String(n));await click('#order-'+dir)
 console.log(g,await read('dialog[open] p'));await click('#order-close')
}
try{
await page.selectOption('#quality3',{index:0})
await page.keyboard.press('w')
const kinds=['road','housing','water','farm','warehouse','sawmill','solar','office','port']
for(const k of kinds){
 const hint=await read('#hint');console.log(hint)
 if(!await build(k)){
 for(const g of ['boards','steel','cement','equipment'])await trade('import',g,50)
 for(let i=0;i<4;i++)await step()
 await build(k)
 }
 if(k==='housing'||k==='port')await shot('qa'+k)
 for(let i=0;i<18&&await read('#hint').then(t=>t.split(' ')[0]===hint.split(' ')[0]);i++)await step()
 if(k==='solar')for(let i=0;i<3&&(await read('#hint')).startsWith('9/');i++)await step()
}
for(const key of ['water','power','sewer','waste','']){await page.selectOption('#services',key);await wait(1000)}
await trade('import','equipment',25)
for(let i=0;i<4;i++)await step()
console.log(await read('#hint'));await trade('export','boards',5)
for(let i=0;i<4;i++)await step()
console.log(await read('#hint'))
await click('#diplomacy3');await click('#offerTrade');await shot('offer');await click('#signTrade');await click('#dismissSheet')
console.log('signed',await read('#hint'),await page.isHidden('#townCoach'))
await step()
console.log('completed',await page.isHidden('#townCoach'))
await shot('after-sign')
await click('#market')
await page.waitForTimeout(450);await page.reload()
await page.waitForTimeout(900)
await click('#continueGame')
await page.waitForTimeout(800)
if(!await page.locator('#town3').count())await click('#open3')
await page.waitForTimeout(1000)
console.log('restored',await read('#town3 .hud b'))
await shot('restored')

const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('sov-save-'+JSON.parse(localStorage.getItem('sov-campaigns'))[0].id)))
console.log(saved.month,saved.treaties.length,saved.regions[0].lessonIndex,saved.regions[0].privateBuildings)
if(!saved.treaties.length||saved.regions[0].lessonIndex!==14)throw Error('Incomplete lesson')
}finally{await browser.close()}
