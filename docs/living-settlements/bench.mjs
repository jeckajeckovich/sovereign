import {chromium} from 'playwright';
import fs from 'node:fs'
for(const n of [100,1000]){
const shapes=[],rect=(x,y,w,h,c)=>shapes.push([x,y,w,h,c])
rect(0,0,960,540,'#77965c');rect(0,0,960,45,'#357890')
for(let i=0;i<80;i++){rect(i*12,38,12,12+9*Math.sin(i/6),'#438ea2');rect(i*12,65,12,15+13*Math.sin(i/9),'#567d52');rect(i*12,84,6,10,'#234927')}
for(let j=0;j<20;j++)rect(0,110+j*21,960,4,'#dbc395')
for(let i=0;i<n;i++){let x=8+i%50*19,y=98+Math.floor(i/50)*21;rect(x+3,y+3,12,10,'#495d49');rect(x,y,12,10,'#f2dcab');rect(x,y,12,5,'#a65339');rect(x+8,y+5,4,5,'#ac986d')}
fs.writeFileSync(n+'.json',JSON.stringify(shapes))
for(const k of ['canvas','pixi','three']){
const b=await chromium.launch({args:['--enable-unsafe-swiftshader']})
try{const p=await b.newPage();if(k!='canvas')await p.addScriptTag({path:k+'.js'})
console.log(n,k,await p.evaluate(async({shapes,k})=>{
let draw;const canvas=document.createElement('canvas');canvas.width=960;canvas.height=540;document.body.append(canvas)
if(k==='canvas'){let c=canvas.getContext('2d');draw=i=>{c.setTransform(1,0,0,1,-i%8,0);for(let [x,y,w,h,f] of shapes){c.fillStyle=f;c.fillRect(x,y,w,h)}c.fillStyle='red';c.fillRect(i*5%900,110,10,4)}}
if(k==='pixi'){let r=new PIXI.Renderer({view:canvas,width:960,height:540}),s=new PIXI.Container();for(let [x,y,w,h,f] of [...shapes,[0,110,10,4,'#ff0000']]){let a=new PIXI.Sprite(PIXI.Texture.WHITE);Object.assign(a,{x,y,width:w,height:h,tint:parseInt(f.slice(1),16)});s.addChild(a)}draw=i=>{s.x=-i%8;s.children.at(-1).x=i*5%900;r.render(s)}}
if(k==='three'){let r=new THREE.WebGLRenderer({canvas}),s=new THREE.Scene(),cam=new THREE.OrthographicCamera(0,960,540,0,.1,10);cam.position.z=5;let m=new THREE.InstancedMesh(new THREE.PlaneGeometry(),new THREE.MeshBasicMaterial({depthTest:false}),shapes.length+1);s.add(m);[...shapes,[0,110,10,4,'#ff0000']].forEach(([x,y,w,h,f],i)=>{m.setMatrixAt(i,new THREE.Matrix4().makeScale(w,h,1).setPosition(x+w/2,540-y-h/2,0));m.setColorAt(i,new THREE.Color(f))});draw=i=>{m.position.x=-i%8;m.setMatrixAt(shapes.length,new THREE.Matrix4().makeScale(10,4,1).setPosition(i*5%900,428,0));m.instanceMatrix.needsUpdate=true;r.render(s,cam)}}
let start;for(let i=0;i<=70;i++){await new Promise(requestAnimationFrame);if(i===10)start=performance.now();draw(i)}return 60000/(performance.now()-start)
},{shapes,k}));const session=await b.newBrowserCDPSession();const {processInfo}=await session.send('SystemInfo.getProcessInfo');console.log('RSS KiB',processInfo.reduce((n,v)=>n+Number(fs.readFileSync('/proc/'+v.id+'/status','utf8').match(/VmRSS:\s+(\d+)/)?.[1]||0),0))
}catch(e){console.log(e.message.slice(0,180))}await b.close()
}}
