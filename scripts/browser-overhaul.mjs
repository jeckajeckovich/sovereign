// Optional UI test. npm install --no-save playwright; npx playwright install chromium
import {chromium} from 'playwright';
import {mkdirSync} from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
const out=resolve(process.env.QA_OUT||'release/ui-overhaul');
mkdirSync(out+'/screens',{recursive:true});
const browser=await chromium.launch({headless:true,...(process.env.PLAYWRIGHT_EXECUTABLE?{executablePath:process.env.PLAYWRIGHT_EXECUTABLE}:{}),args:['--disable-gpu']});
const page=await browser.newPage({viewport:{width:1920,height:1080},acceptDownloads:true});
page.on('pageerror',e=>console.log('PAGEERROR',e.message));page.on('console',m=>{if(m.type()==='error')console.log('CONSOLE',m.text().slice(0,240))});
await page.goto(pathToFileURL(resolve('dist/index.html')).href);
await page.waitForTimeout(500);
const shot=async n=>page.screenshot({path:out+'/screens/'+n+'.png',animations:'disabled'});
await shot('01-menu');await page.locator('#tutorialGame').click();await shot('02-tutorial-menu');await page.locator('[data-module=foundation]').click();await shot('03-scenario');
await page.locator('#wizardNext').click();await page.locator('[data-rec="0"]').click();await shot('04-territory');
for(let i=0;i<5;i++){console.log('step',i,await page.locator('.wizardHead h2').innerText());await page.locator('#wizardNext').click();}
await shot('05-ready');await page.locator('#negotiate').click();
console.log('founded',await page.locator('#metrics').innerText(),await page.locator('#toast').innerText());await shot('06-first-settlement');
await page.locator('#coachOpen').click();await page.locator('#coachNext').click();await shot('07-food');await page.locator('#coachOpen').click();await page.locator('#coachNext').click();
await shot('08-build-palette'); console.log('build',await page.locator('.projectDetail').innerText());

const assert=(v,m)=>{if(!v)throw Error(m)};
const save=async()=>page.evaluate(()=>{const list=JSON.parse(localStorage.getItem('sov-campaigns'));return JSON.parse(localStorage.getItem('sov-save-'+list[0].id))});
const advance=async(n=1)=>{for(let i=0;i<n;i++){await page.locator('#step').click();await page.waitForFunction(()=>!document.body.classList.contains('busy'));await page.keyboard.press('F5');}};
const place=async(key,stamp)=>{
 if(!await page.locator('[data-build='+key+']').isVisible()){await page.locator('#moreBuild').click();}
 await page.locator('[data-build='+key+']').click();
 const box=await page.locator('#regionMap').boundingBox();
 if(key==='port'){
 const state=await save(),r=state.regions[0],pts=r.geometry.flat(),xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]),minX=Math.min(...xs),maxX=Math.max(...xs),minY=Math.min(...ys),maxY=Math.max(...ys),sc=Math.min((box.width-180)/(maxX-minX),(box.height-132)/(maxY-minY)),ox=(box.width-(maxX-minX)*sc)/2,oy=(box.height-(maxY-minY)*sc)/2;
 await page.mouse.click(box.x+box.width*.56,box.y+box.height*.42);assert(!(await page.locator('#build').isEnabled()),'Inland port incorrectly accepted');
 await page.mouse.click(box.x+ox+(r.portPoint[0]-minX)*sc,box.y+oy+(maxY-r.portPoint[1])*sc);await shot('port-zone');
 }
 for(const [x,y] of [[.56,.42],[.58,.49],[.55,.35],[.65,.45],[.5,.4],[.55,.6],[.6,.55],[.35,.45],[.35,.3]]){if(await page.locator('#build').isEnabled())break;await page.mouse.click(box.x+box.width*x,box.y+box.height*y);}
 assert(await page.locator('#build').isEnabled(),'Construction unavailable for '+key+' '+await page.locator('.projectDetail').innerText());
 if(stamp)await shot(stamp);
 await page.locator('#build').click();let s=await save();assert(s.regions[0].queue.some(x=>x.building===key),'Queue missing '+key);console.log('queued',key,s.month);
 if(key==='farm')await shot('10-construction');
 const project=s.regions[0].queue.find(x=>x.building===key),end=project.until;let count=s.regions[0].buildings[key]||0;
 await advance(end-s.month);assert((await save()).regions[0].buildings[key]>count,'Construction not completed '+key+' at '+(await save()).month);
 console.log('completed',key,(await save()).month);
};
await place('farm','09-placement');await shot('11-farm-complete');assert(await page.locator('#coachNext').isVisible(),'Farm objective not complete');await page.locator('#coachNext').click();
await place('housing');await page.locator('#coachNext').click();
await place('water');await page.locator('#coachNext').click();
await place('port');await page.locator('#coachNext').click();
await shot('12-developing-settlement');
assert(await page.locator('#quickSend').isVisible(),'Not on trade objective');
await page.locator('#quickGood').selectOption('boards');await page.locator('#quickQty').fill('15');await page.locator('#quickSend').click();
let s=await save();assert(s.shipments.some(x=>x.good==='boards'),'Shipment not dispatched');await shot('13-shipment');const eta=s.shipments.find(x=>x.good==='boards').eta;
await advance(Math.max(1,eta-s.month));s=await save();assert(s.tradeDelivered>0,'Delivery not recorded');assert(await page.locator('#coachNext').isVisible(),'Shipment objective not complete');await page.locator('#coachNext').click();
if(await page.locator('#coachWait').isVisible())await page.locator('#coachWait').click();
if(await page.locator('#coachNext').isVisible())await page.locator('#coachNext').click();
if(await page.locator('[data-law=migration]:visible').count())await page.locator('[data-law=migration]:visible').first().click();
if(await page.locator('#coachNext').isVisible())await page.locator('#coachNext').click();
if(await page.locator('#coachWait').isVisible())await page.locator('#coachWait').click();
if(await page.locator('#coachNext').isVisible())await page.locator('#coachNext').click();
await shot('14-first-steps-complete');
if(await page.locator('#coachGoals').isVisible())await page.locator('#coachGoals').click();else if(await page.locator('#coachClose').isVisible())await page.locator('#coachClose').click();
await page.locator('[data-ui=expert]').click();await page.locator('[data-tab=diplomacy]').click();
await page.locator('#partner').selectOption('GBR');await page.locator('#term-trade').check();await page.locator('#payment').fill('300000');await page.locator('#treaty').click();await shot('15-negotiation');s=await save();assert(s.negotiations.length>0,'No proposal');await page.locator('[data-sign]').first().click();s=await save();assert(s.treaties.length>0,'Treaty not signed');
await page.locator('#viewWorld').click();await shot('16-world');await page.locator('[data-tab=region]').click();await page.locator('#viewLocal').click();await shot('17-region');
await page.locator('#yearStep').click();await page.waitForFunction(()=>!document.body.classList.contains('busy'));await page.keyboard.press('F5');s=await save();console.log('final',s.month,s.nation.name,s.regions[0].people,s.treaties.length,s.tradeDelivered);await shot('18-year-later');
const {writeFileSync}=await import('node:fs');writeFileSync(out+'/tutorial-save.json',JSON.stringify(s));const dl=page.waitForEvent('download');await page.locator('#save').click();await (await dl).saveAs(out+'/exported-save.json');
const month=s.month;await page.reload();await page.locator('#continueGame').click();await page.waitForFunction(()=>document.querySelector('#metrics')&&!document.querySelector('#metrics').classList.contains('hidden'));assert((await save()).month===month,'Reload month mismatch');
await page.locator('#lang').click();await page.setViewportSize({width:2560,height:1440});await shot('19-English-1440p');await page.setViewportSize({width:1280,height:720});await shot('20-1280');
console.log('DONE all functional checkpoints');await browser.close();
