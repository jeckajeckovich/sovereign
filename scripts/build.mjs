import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {build} from 'esbuild';
const read=p=>readFileSync(p,'utf8');
const bundle=await build({entryPoints:['src/ui-living.mjs'],bundle:true,format:'iife',platform:'browser',target:['es2022'],write:false,minify:true,legalComments:'none'});
const worker=await build({entryPoints:['src/sim-worker.mjs'],bundle:true,format:'iife',platform:'browser',target:['es2022'],write:false,minify:true,legalComments:'none'});
const art=readFileSync('assets/menu-harbor.webp').toString('base64'),music=readFileSync('assets/harbor-theme.mp3').toString('base64');
const html=read('src/index.html').replace('/*__CSS__*/',()=>read('src/style.css')+'\n'+read('src/overhaul.css').replace('__MENU_ART__',art)).replace('/*__DATA__*/',()=>"window.__MENU_AUDIO__="+JSON.stringify("data:audio/mpeg;base64,"+music)+";window.__SIM_SOURCE__="+JSON.stringify(worker.outputFiles[0].text).replace(/<\/script/gi,'<\\/script')+';').replace('/*__JS__*/',()=>bundle.outputFiles[0].text.replace(/<\/script/gi,'<\\/script'));
mkdirSync('dist',{recursive:true});writeFileSync('dist/index.html',html+'\n<!-- '+read('node_modules/three/LICENSE')+' -->');console.log('Built offline dist/index.html',html.length,'characters');
