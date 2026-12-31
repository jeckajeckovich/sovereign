'use strict';
const {app,BrowserWindow,ipcMain,screen}=require('electron');
const fs=require('node:fs'),path=require('node:path'),storage=require('./storage.cjs');
const qa=process.argv.includes('--qa');let win,store,root,write=Promise.resolve();
function log(msg){try{fs.appendFileSync(path.join(root,'errors.log'),new Date().toISOString()+' '+String(msg).slice(0,3000)+'\n');}catch{}}
app.setName('SOVEREIGN');
app.whenReady().then(async()=>{
 root=app.getPath('userData');fs.mkdirSync(root,{recursive:true});store=storage(root);
 win=new BrowserWindow({width:1440,height:900,minWidth:1024,minHeight:700,show:false,backgroundColor:'#102124',autoHideMenuBar:true,title:'SOVEREIGN 0.3.0 Alpha',webPreferences:{preload:path.join(__dirname,'preload.cjs'),contextIsolation:true,sandbox:true,nodeIntegration:false,webSecurity:true}});
 const contents=win.webContents;contents.setWindowOpenHandler(()=>({action:'deny'}));contents.on('will-navigate',e=>e.preventDefault());contents.session.webRequest.onBeforeRequest((d,cb)=>cb({cancel:/^https?:/i.test(d.url)}));
 contents.on('render-process-gone',(_,d)=>log(JSON.stringify(d)));contents.on('did-fail-load',(_,c,d)=>log(c+' '+d));
 ipcMain.handle('campaign:list',()=>store.list());ipcMain.handle('campaign:load',(_,id)=>store.load(id));ipcMain.handle('campaign:save',(_,id,text)=>{const p=write.then(()=>store.save(id,text));write=p.catch(e=>log(e));return p;});
 ipcMain.handle('desktop:settings',(_,x)=>{if(!x||!['window','fullscreen','borderless'].includes(x.mode))throw Error('Invalid window mode');win.setFullScreen(false);win.setResizable(true);if(x.mode==='fullscreen')win.setFullScreen(true);else if(x.mode==='borderless'){win.setFullScreen(true);}else{const sizes={'1280x720':[1280,720],'1920x1080':[1920,1080],'2560x1440':[2560,1440],'1440x900':[1440,900]},a=sizes[x.resolution]||sizes['1440x900'],b=screen.getDisplayMatching(win.getBounds()).workAreaSize;win.setSize(Math.min(a[0],b.width),Math.min(a[1],b.height));win.center();}win.webContents.setZoomFactor(Math.max(.8,Math.min(1.5,Number(x.scale)||1)));return true;});
 ipcMain.handle('desktop:exit',async()=>{await write;app.quit();});ipcMain.handle('desktop:log',(_,x)=>log(x));
 win.once('ready-to-show',()=>{win.show();if(qa)setTimeout(async()=>{try{const ok=await contents.executeJavaScript("document.querySelector('#sandboxGame')!==null && document.querySelector('#world')!==null");app.exit(ok?0:1);}catch{app.exit(1);}},1500);});
 await win.loadFile(path.join(__dirname,'index.html'));
}).catch(e=>{log(e.stack);app.exit(1);});
app.on('window-all-closed',()=>app.quit());process.on('uncaughtException',e=>{log(e.stack);app.exit(1);});
