import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {build} from 'esbuild';
const read=p=>readFileSync(p,'utf8');
const bundle=await build({entryPoints:['src/ui-living.mjs'],bundle:true,format:'iife',platform:'browser',target:['es2022'],write:false,minify:true,legalComments:'none'});
const worker=await build({entryPoints:['src/sim-worker.mjs'],bundle:true,format:'iife',platform:'browser',target:['es2022'],write:false,minify:true,legalComments:'none'});
const html=read('src/index.html').replace('/*__CSS__*/',()=>read('src/style.css')).replace('/*__DATA__*/',()=>"window.__SIM_SOURCE__="+JSON.stringify(worker.outputFiles[0].text).replace(/<\/script/gi,'<\\/script')+';').replace('/*__JS__*/',()=>bundle.outputFiles[0].text.replace(/<\/script/gi,'<\\/script'));
mkdirSync('dist',{recursive:true});writeFileSync('dist/index.html',html);console.log('Built offline dist/index.html',html.length,'characters');
