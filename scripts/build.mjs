import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
const read=p=>readFileSync(p,'utf8');
const clean=s=>s.replace(/^import .*?;\s*$/gm,'').replace(/^export /gm,'');
// All project modules are concatenated in dependency order into one offline document.
// Namespace collision checks happen when Chromium/Node parses the emitted script.
const source=['scenario','engine','map','ui'].map(k=>clean(read('src/'+k+'.mjs'))).join('\n');
const data='const WORLD_DATA='+read('data/world.json')+';';
const html=read('src/index.html').replace('/*__CSS__*/',()=>read('src/style.css')).replace('/*__DATA__*/',()=>data.replace(/<\/script/gi,'<\\/script')).replace('/*__JS__*/',()=>'(()=>{\n'+source.replace(/<\/script/gi,'<\\/script')+'\n})();');
mkdirSync('dist',{recursive:true});writeFileSync('dist/index.html',html);console.log('Built offline dist/index.html',html.length,'characters');
