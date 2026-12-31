/* Optional QA: npm install --no-save playwright && npx playwright install chromium
 * BROWSER_EXECUTABLE=/path/to/chromium node scripts/browser-smoke.mjs
 * PLAYWRIGHT_MODULE may point to an installed module in a test environment.
 * Run after npm run build. No browser package is required to play/build/test engine.
 */
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {mkdtempSync,readFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
const require=createRequire(import.meta.url);
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const args=process.env.BROWSER_ARGS_JSON?JSON.parse(process.env.BROWSER_ARGS_JSON):[];
const browser=await chromium.launch({headless:true,executablePath:process.env.BROWSER_EXECUTABLE||undefined,args});
const url=pathToFileURL(resolve('dist/index.html')).href;
const errors=[];const tmp=mkdtempSync(resolve(tmpdir(),'sovereign-test-'));
const state=async p=>JSON.parse(await p.evaluate(()=>localStorage.getItem('sovereign-v1')));
try{
 const page=await browser.newPage({viewport:{width:1440,height:900},acceptDownloads:true});
 page.on('pageerror',e=>errors.push(e.message));await page.goto(url);
 await page.locator('#configure').waitFor();
 await page.locator('[data-site=tasmania]').click();
 assert.match(await page.locator('.siteTitle').innerText(),/Тасмания/);
 await page.locator('#zoomIn').click();await page.locator('#resetMap').click();
 await page.locator('#layer').selectOption('resource');
 assert.match(await page.locator('#mapLegend').innerText(),/потенциал/);
 await page.locator('#configure').click();await page.locator('[data-form=name]').fill('QA Republic');await page.locator('#found').click();
 let before=await state(page);assert.equal(before.nation.name,'QA Republic');assert.equal(before.territories[0].id,'tasmania');
 await page.locator('#next').click();assert.equal((await state(page)).month,1);
 await page.locator('[data-tab=construction]').click();
 await page.locator('button[data-action]').filter({hasText:'+'}).first().click();assert.equal((await state(page)).queue.length,1);
 await page.locator('[data-tab=economy]').click();await page.locator('#tax').fill('27');await page.locator('[data-special=tax]').click();assert.equal((await state(page)).tax,.27);
 await page.locator('[data-tab=trade]').click();await page.locator('[data-trade=good]').selectOption('equipment');await page.locator('[data-trade=qty]').fill('12');
 const oldShips=(await state(page)).shipments.length;await page.locator('[data-special=trade]').click();assert.equal((await state(page)).shipments.length,oldShips+1);
 await page.locator('[data-tab=government]').click();await page.locator('button[data-action]').first().click();assert.ok((await state(page)).laws.education);
 for(const k of ['foreign','defense','history','overview']){await page.locator('[data-tab="'+k+'"]').click();assert.ok((await page.locator('#side').innerText()).trim().length>20);}
 await page.locator('#lang').click();assert.match(await page.locator('#mapEyebrow').innerText(),/WORLD ATLAS/);
 await page.locator('#layer').selectOption('diplomatic');
 const [download]=await Promise.all([page.waitForEvent('download'),page.locator('#save').click()]);const savePath=resolve(tmp,'save.json');await download.saveAs(savePath);assert.equal(JSON.parse(readFileSync(savePath,'utf8')).nation.name,'QA Republic');
 const saved=await state(page);await page.locator('#next').click();assert.equal((await state(page)).month,saved.month+1);
 await page.locator('#file').setInputFiles(savePath);await page.waitForFunction(month=>JSON.parse(localStorage.getItem('sovereign-v1')).month===month,saved.month);
 assert.deepEqual(await state(page),saved);
 await page.screenshot({path:resolve(tmp,'desktop.png')});
 const mobile=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:2});
 mobile.on('pageerror',e=>errors.push(e.message));await mobile.goto(url);await mobile.locator('#configure').waitFor();
 const rect=await mobile.locator('#world').boundingBox();const base=Math.min((rect.width-24)/360,(rect.height-20)/182);
 const x=rect.x+rect.width/2+63.43*base,y=rect.y+rect.height/2-(-19.71-4)*base;
 await mobile.mouse.click(x,y);assert.match(await mobile.locator('.siteTitle').innerText(),/Родригес/);
 await mobile.locator('#configure').click();await mobile.locator('#found').click();await mobile.locator('#next').click();
 assert.equal((await state(mobile)).territories[0].id,'rodrigues');
 assert.equal(await mobile.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
 await mobile.screenshot({path:resolve(tmp,'mobile.png'),fullPage:true});
 assert.deepEqual(errors,[]);
 console.log('PASS: desktop + mobile, map selection/zoom/layers, founding, tick, construction, tax, shipment, law, ministries, localization, JSON export/import, no page errors or horizontal overflow. Screenshots: '+tmp);
}finally{await browser.close();}
