'use strict';
const {app,BrowserWindow,ipcMain,screen}=require('electron');
const fs=require('node:fs'),path=require('node:path'),storage=require('./storage.cjs');
const qa=process.argv.includes('--qa');let win,store,root,write=Promise.resolve();
function log(msg){try{fs.appendFileSync(path.join(root,'errors.log'),new Date().toISOString()+' '+String(msg).slice(0,3000)+'\n');}catch{}}
app.setName('SOVEREIGN');
if(qa)app.setPath('userData',fs.mkdtempSync(path.join(app.getPath('temp'),'sovereign-qa-')));
app.whenReady().then(async()=>{
 root=app.getPath('userData');fs.mkdirSync(root,{recursive:true});store=storage(root);
 win=new BrowserWindow({width:1440,height:900,minWidth:1024,minHeight:700,show:false,backgroundColor:'#102124',autoHideMenuBar:true,title:'SOVEREIGN 0.5.0 Alpha',webPreferences:{preload:path.join(__dirname,'preload.cjs'),contextIsolation:true,sandbox:true,nodeIntegration:false,webSecurity:true}});
 const contents=win.webContents;contents.setWindowOpenHandler(()=>({action:'deny'}));contents.on('will-navigate',e=>e.preventDefault());contents.session.webRequest.onBeforeRequest((d,cb)=>cb({cancel:/^https?:/i.test(d.url)}));
 contents.on('render-process-gone',(_,d)=>log(JSON.stringify(d)));contents.on('did-fail-load',(_,c,d)=>log(c+' '+d));
 ipcMain.handle('campaign:list',()=>store.list());ipcMain.handle('campaign:load',(_,id)=>store.load(id));ipcMain.handle('campaign:save',(_,id,text)=>{const p=write.then(()=>store.save(id,text));write=p.catch(e=>log(e));return p;});
 ipcMain.handle('desktop:settings',(_,x)=>{if(!x||!['window','fullscreen','borderless'].includes(x.mode))throw Error('Invalid window mode');win.setFullScreen(false);win.setResizable(true);if(x.mode==='fullscreen')win.setFullScreen(true);else if(x.mode==='borderless'){win.setFullScreen(true);}else{const sizes={'1280x720':[1280,720],'1920x1080':[1920,1080],'2560x1440':[2560,1440],'1440x900':[1440,900]},a=sizes[x.resolution]||sizes['1440x900'],b=screen.getDisplayMatching(win.getBounds()).workAreaSize;win.setSize(Math.min(a[0],b.width),Math.min(a[1],b.height));win.center();}win.webContents.setZoomFactor(Math.max(.8,Math.min(1.5,Number(x.scale)||1)));return true;});
 ipcMain.handle('desktop:exit',async()=>{await write;app.quit();});ipcMain.handle('desktop:log',(_,x)=>log(x));
 win.once('ready-to-show',()=>{win.show();if(qa)setTimeout(async()=>{try{
 const result=await contents.executeJavaScript(`(async()=>{
   const sleep=ms=>new Promise(r=>setTimeout(r,ms));
   const until=async(fn)=>{for(let i=0;i<150;i++){if(await fn())return true;await sleep(100);}throw Error('QA condition timed out');};
   await until(()=>document.querySelector('#sandboxGame')&&window.sovereignDesktop);
   document.querySelector('#sandboxGame').click();
   for(let i=0;i<6;i++){await until(()=>document.querySelector('#wizardNext'));if(i===4&&document.querySelector('#nation')){document.querySelector('#nation').value='Windows QA';document.querySelector('#nation').dispatchEvent(new Event('input',{bubbles:true}));}document.querySelector('#wizardNext').click();}
   await until(()=>document.querySelector('#negotiate'));
   document.querySelector('#negotiate').click();
   await until(()=>document.querySelector('#yearStep')&&!document.querySelector('#metrics').classList.contains('hidden'));
   const initial=document.querySelector('.time').textContent;
   document.querySelector('#yearStep').click();
   await until(()=>document.querySelector('.time')?.textContent!==initial&&!document.body.classList.contains('busy'));
   await until(async()=> (await window.sovereignDesktop.list()).some(c=>c.month>=12&&c.version===4));
   const campaigns=await window.sovereignDesktop.list();
   return {date:document.querySelector('.time').textContent,id:campaigns.find(c=>c.month>=12&&c.version===4).id};
 })()`);
 if(!result?.id)throw Error('Native campaign not saved');
 await new Promise((resolve,reject)=>{contents.once('did-finish-load',resolve);contents.once('did-fail-load',reject);contents.reload();});
 const loaded=await contents.executeJavaScript(`(async()=>{for(let i=0;i<150;i++){if(document.querySelector('#continueGame'))break;await new Promise(r=>setTimeout(r,100));}document.querySelector('#continueGame').click();for(let i=0;i<150;i++){if(document.querySelector('.time')?.textContent===${JSON.stringify(result.date)})return true;await new Promise(r=>setTimeout(r,100));}return false})()`);
 if(!loaded)throw Error('Native campaign could not reload');await write;app.exit(0);
 }catch(e){log(e.stack||e.message);console.error(e);app.exit(1);}},1200);});
 await win.loadFile(path.join(__dirname,'index.html'));
}).catch(e=>{log(e.stack);app.exit(1);});
app.on('window-all-closed',()=>app.quit());process.on('uncaughtException',e=>{log(e.stack);app.exit(1);});
