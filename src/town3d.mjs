const modelIcons={}
import {budgetSheet,negotiationSheet} from './city-panels.mjs'
import {regionMetrics} from './regional-economy.mjs'
import {network} from './district.mjs'
import {civic,frontage} from './architecture.mjs'
import {serviceGrid,service,coverage,utilities,quay} from './municipal.mjs'
import * as T from 'three';
import {GEO,rings} from './geography.mjs';
import {plan,onLand,distance} from './district.mjs';
import {BUILDINGS as B,GOODS} from './foundation-data.mjs';

const V=T.Vector3,pi=Math.PI;
export function town3d(r,s,t,act,step,exit,checkpoint=()=>{}){
 const root=document.createElement('div');root.id='town3';document.body.append(root);
 root.innerHTML='<div class="hud"><b></b><button id="home3">⌂</button><button id="run3">▶</button><button id="step3">+1</button><select id="quality3">'+['Low','Medium','High'].map((x,i)=>'<option '+(i===1?'selected':'')+'>'+t(['Низкое','Среднее','Высокое'][i],x)+'</option>').join('')+'</select><span id="fps3">FPS</span><button id="map3">'+t('Мир','World')+'</button><button id="back3">2D · Esc</button></div><canvas id="mini3" width="160" height="130"></canvas><section><strong></strong><p></p><button id="rotate3">R ↻</button><button id="confirm3">'+t('Строить','Build')+'</button><button id="cancel3">×</button></section><div class="dock"></div><small></small>';
 const $=id=>root.querySelector(id),canvas=document.createElement('canvas');root.prepend(canvas);
 let gl;try{gl=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'})}catch{root.remove();throw Error(t('WebGL 2 недоступен','WebGL 2 unavailable'))}
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(42,1,.2,700),ray=new T.Raycaster(),sun=new T.DirectionalLight(0xffe4ab,2.45);
 scene.background=new T.Color(0xb4dcdf);scene.fog=new T.FogExp2(0xc2e0d8,.0045);scene.add(new T.HemisphereLight(0xfff4dc,0x819797,1.65),sun);sun.position.set(-60,90,38);sun.castShadow=true;Object.assign(sun.shadow.camera,{left:-70,right:70,top:70,bottom:-70,far:240});sun.shadow.mapSize.set(1024,1024);sun.shadow.normalBias=.12;
 gl.shadowMap.type=T.PCFShadowMap;gl.shadowMap.autoUpdate=false;const quality=()=>{gl.shadowMap.needsUpdate=true;gl.setPixelRatio([.55,.85,Math.min(1.5,devicePixelRatio)][$('#quality3').selectedIndex]);gl.shadowMap.enabled=$('#quality3').selectedIndex>0;gl.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()};quality();$('#quality3').onchange=quality;window.addEventListener('resize',quality);
 const coords=r.geometry.flat(),span=Math.max(...[0,1].map(i=>Math.max(...coords.map(p=>p[i]))-Math.min(...coords.map(p=>p[i])))),scale=108/span,xy=p=>[(p[0]-r.center[0])*scale,(r.center[1]-p[1])*scale],geo=(x,z)=>[r.center[0]+x/scale,r.center[1]-z/scale];
 let seed=12345+Math.floor(Math.abs(r.center[0]*1345)),rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const mask=document.createElement('canvas');mask.width=mask.height=512;const ctx=mask.getContext('2d');ctx.fillStyle="#668557";ctx.setTransform(2,0,0,2,256,256);
 for(const poly of rings(GEO[r.owner])){ctx.beginPath();for(const ring of poly){ring.forEach((p,i)=>ctx[i?'lineTo':'moveTo'](...xy(p)));ctx.closePath()}ctx.fill('evenodd')}
 const pixels=ctx.getImageData(0,0,512,512).data,land=(x,z)=>pixels[4*(Math.floor(256+z*2)*512+Math.floor(256+x*2))+3]>120;
 const lat=Math.abs(r.center[1]),dry=r.water<.32&&lat<39&&lat>16,north=lat>=52,tropical=lat<24&&!dry;
 const grass=dry?0xd3ad6c:north?0x779f84:tropical?0x78af57:r.owner==='AUS'?0xb3bc66:0x91ae62;
 const relief=.75+(r.ore||0)*.75,phase=r.center[0]*.6;
 const H=(x,z)=>{if(!land(x,z))return -1.1;let a=Math.sin(.104*x+.07*z+phase)+Math.cos(.131*z-.03*x)+.38*Math.sin(.31*x)*Math.sin(.26*z);const coast=(!land(x+2,z)||!land(x-2,z)||!land(x,z+2)||!land(x,z-2))?.32:1;return .36+coast*(.35+.65*Math.min(1,Math.hypot(x,z)/60))*Math.pow(Math.max(0,a+.85),2)*relief};
 const mesh=(g,m)=>{let o=new T.Mesh(g,m);scene.add(o);o.receiveShadow=true;return o},ground=new T.PlaneGeometry(246,246,188,188);ground.rotateX(-pi/2);let pos=ground.attributes.position,colors=[];
 for(let i=0;i<pos.count;i++){let x=pos.getX(i),z=pos.getZ(i),h=H(x,z);pos.setY(i,h);let beach=!land(x+2,z)||!land(x-2,z)||!land(x,z+2)||!land(x,z-2);let c=new T.Color(h<0?0x72bfc0:beach?0xeacc91:h>8?0x938d78:h>4?north?0x497566:dry?0xa58956:0x64824a:grass);c.multiplyScalar(.94+.1*rand()+.065*Math.sin(.48*x+.29*z)*Math.cos(.37*z));colors.push(c.r,c.g,c.b)}
 ground.setAttribute('color',new T.Float32BufferAttribute(colors,3));ground.computeVertexNormals();const terrain=mesh(ground,new T.MeshStandardMaterial({vertexColors:true,flatShading:true}));
 const waterTile=document.createElement('canvas');waterTile.width=waterTile.height=256;
 const waves=waterTile.getContext('2d');waves.fillStyle='#fafafa';waves.fillRect(0,0,256,256);
 for(let j=0;j<200;j++){
 const x=rand()*256,y=rand()*256;waves.strokeStyle='rgba(77,161,184,.23)';waves.lineWidth=rand()*1.8;
 waves.beginPath();waves.moveTo(x,y);waves.quadraticCurveTo(x+4,y+1.8,x+8+rand()*8,y);waves.stroke()}
 const tile=new T.CanvasTexture(waterTile);tile.wrapS=tile.wrapT=T.RepeatWrapping;tile.repeat.set(31,31);
 // Depth bands sample the same coastline mask as the terrain. No
 // external raster or runtime fetch is needed.
 const ocean=new T.PlaneGeometry(800,800).rotateX(-pi/2)
 const depthSize=384,depthPixels=new Uint8Array(depthSize*depthSize*4)
 const deep=new T.Color(tropical?0x116681:north?0x285373:0x155675)
 const shelf=new T.Color(tropical?0x41c5b4:north?0x61a6a0:0x36afa6),foam=new T.Color(0xd5ede0),sample=new T.Color()
 for(let i=0;i<depthPixels.length;i+=4){
  const x=((i/4%depthSize+.5)/depthSize-.5)*800,z=(.5-(Math.floor(i/4/depthSize)+.5)/depthSize)*800
  let depth=1
  if(Math.max(Math.abs(x),Math.abs(z))<118){
   for(const d of [0,3,6,10,16])if(land(x+d,z)||land(x-d,z)||land(x,z+d)||land(x,z-d)){depth=d/20;break}
  }
  sample.copy(deep).lerp(shelf,1-depth).lerp(foam,Math.max(0,.6-2*depth))
  depthPixels[i]=sample.r*255;depthPixels[i+1]=sample.g*255;depthPixels[i+2]=sample.b*255;depthPixels[i+3]=255
 }
 const shelfMap=new T.DataTexture(depthPixels,depthSize,depthSize)
 shelfMap.minFilter=shelfMap.magFilter=T.LinearFilter;shelfMap.needsUpdate=true
 const waterMaterial=new T.MeshStandardMaterial({map:tile,roughness:.42})
 waterMaterial.onBeforeCompile=shader=>{
  shader.uniforms.shelfMap={value:shelfMap}
  shader.vertexShader='varying vec2 shoreUv;\n'+shader.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\nshoreUv=uv;')
  shader.fragmentShader='uniform sampler2D shelfMap; varying vec2 shoreUv;\n'+shader.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\ndiffuseColor.rgb*=texture2D(shelfMap,shoreUv).rgb;')
 }
 const sea=mesh(ocean,waterMaterial)
 const shapes=[new T.BoxGeometry(),new T.CylinderGeometry(.5,.5,1,10),new T.ConeGeometry(.5,1,7),new T.DodecahedronGeometry(.5),new T.ConeGeometry(.707,1,4).rotateY(pi/4)];
 const material=new T.MeshStandardMaterial({flatShading:true}),dummy=new T.Object3D(),vertical=new V(0,1,0);
 let batch=[],base=new V(),angle=0;
 function part(i,c,x,y,z,w,h,d,rz=0){dummy.position.set(x,y,z).applyAxisAngle(vertical,angle).add(base);dummy.rotation.set(0,angle,rz);dummy.scale.set(w,h,d);dummy.updateMatrix();batch.push([i,c,dummy.matrix.clone()])}
 // Order meshes by projected importance. At long zoom only draw
 // the prefix with silhouettes, keeping the same geometry and GPU buffers.
 const instanceTint=new T.Color()
 function flush(parent,mat=material,lod=false){
  const lists=shapes.map(()=>[[],[],[]])
  for(const entry of batch){
   const e=entry[2].elements
   const w=Math.hypot(e[0],e[1],e[2]),h=Math.hypot(e[4],e[5],e[6]),d=Math.hypot(e[8],e[9],e[10])
   const tiny=lod&&(Math.max(w,h,d)<1.06||Math.max(w*h,h*d,w*d)<.4)
   // Preserve the largest roof and wall masses at metropolitan zoom.
   const core=w*h*d>=2.4||w*d>=8&&h>=.28
   lists[entry[0]][tiny?2:core?0:1].push(entry)
  }
  for(const [i,[core,main,detail]] of lists.entries()){
   if(!core.length&&!main.length&&!detail.length)continue
   const o=new T.InstancedMesh(shapes[i],mat,core.length+main.length+detail.length)
   let j=0
   for(const list of [core,main,detail])for(const v of list){
    o.setMatrixAt(j,v[2]);o.setColorAt(j++,instanceTint.setHex(v[1]))
   }
   o.userData.skyline=core.length;o.userData.far=core.length+main.length;o.userData.near=j
   o.castShadow=o.receiveShadow=true;parent.add(o)
  }
  batch=[]
 }
 function detailLevel(group,distance){
  const far=distance>[63,97,132][$('#quality3').selectedIndex]
  for(const child of group.children){
   const size=distance>[115,153,185][$("#quality3").selectedIndex]?child.userData.skyline:far?child.userData.far:child.userData.near
   if(child.count!==size){child.count=size;child.boundingSphere=null;gl.shadowMap.needsUpdate=true}
  }
 }
 const forest=new T.Group();scene.add(forest);
 for(let i=0;i<3400;i++){let x=rand()*190-95,z=rand()*190-95,h=H(x,z);if(h<0||Math.hypot(x,z)<23)continue;base.set(x,h,z);let a=.7+rand()*1.9;
 if(h<.75&&(!land(x+2,z)||!land(x-2,z)||!land(x,z+2)||!land(x,z-2))){
   if(Math.sin(x*.35+phase)*Math.cos(z*.21)>.1){
    part(3,0x948c76,0,.12,0,a*.77,a*.55,a)
    part(3,0xb4a487,.52,.12,.36,a*.62,a*.41,a*.64)
   }
   continue
  }
 if(h>7||rand()<.1){part(3,0x858676,0,.25,0,a,a*.86,a);continue}
 if(dry&&rand()<.84)continue;if(Math.sin(x*.18)+Math.cos(z*.23)<.6-r.forest)continue;
 part(1,0x77523a,0,.6,0,.23,1.2,.23);if(tropical){for(let j=0;j<5;j++){angle=j*pi*.4;part(3,0x347846,.53,1.35,0,1.55,.38,.6,.22)}angle=0;continue}
 if(!north&&rand()<.56){part(3,rand()<.5?0x659344:0x467544,0,1.2,0,a,a*.94,a);
 part(3,0x87a94c,-a*.21,1.2+a*.32,a*.12,a*.68,a*.63,a*.69);
 part(3,0x386842,a*.34,1.08,-a*.1,a*.71,a*.76,a*.72);continue}
 part(2,rand()<.5?0x255c45:0x467544,0,a*.67,0,a,a*1.2,a);part(2,0x54874a,0,a,0,.73*a,a,.73*a)}
 flush(forest);
 const cream=0xffe3ae,wood=0x865134,blue=0x345666,red=0xc05b3f,stone=0xabb6b0;
 function model(k,x,z,rot=0,stage=1,index=0){
 base.set(x,Math.max(.28,H(x,z)),z);angle=k==='port'?Math.atan2(x,z):rot*pi/2;
 const box=(...a)=>part(0,...a),tube=(...a)=>part(1,...a);
 function hut(a,b,w,d,h,c){box(cream,a,h/2,b,w,h,d);part(4,c,a,h+.48,b,w+.46,1.05,d+.46);box(wood,a,.52,b+d/2+.02,.48,1,.09);for(let j of [-1,1]){box(blue,a+j*w*.31,h*.61,b+d/2+.04,.43,.56,.08);box(blue,a+w/2+.01,h*.6,b+j*d*.21,.07,.55,.44)}for(let side of [-1,1]){
 box(wood,a+side*w*.47,h*.49,b+d*.5,.086,h,.09)
 box(cream,a+side*w*.31,h*.61-.31,b+d*.5+.08,.57,.07,.17)
 box(wood,a+side*w*.31,h*.61,b+d*.5+.09,.036,.57,.029)}
 box(c,a,1.09,b+d*.5+.24,.87,.11,.57)
 box(stone,a,0.11,b+d*.5+.23,.76,.19,.52)
 box(stone,a+w*.26,h+.51,b-.25,.32,1.45,.35)}
 const green=['housing','office','school','university','hotel','research','clinic'].includes(k)
 const fieldLot=['garden','farm','riceFarm','forestry'].includes(k)
 const transit=['bridge','road'].includes(k)
 if(!transit){
  box(green||fieldLot?0x879656:0x928778,0,-.27,0,4.5,.65,3.9)
  if(stage>=1&&green){
   box(0xd8c8a3,0,.085,1.68,4.48,.07,.52)
   for(let side of [-1,1]){
    box(0x475e42,side*2.07,.24,-.13,.24,.39,2.85)
    for(let z of [-1.59,1.48]){
     tube(wood,side*1.92,.55,z,.1,1,.1)
     part(3,side>0?0x6d923f:0x476e43,side*1.92,1.23,z,.82,1.25,.83)
    }
   }
   if(k==='housing'){
    for(let j=-2;j<=2;j++)box(j%2?0xc57447:0xe4bf64,j*.39,.24,1.34,.29,.31,.17)
    box(wood,1.23,.31,1.74,.89,.12,.24)
   }
  }else if(stage>=1&&fieldLot){
   for(let i=-3;i<=3;i++)box(wood,i*.66,.34,1.9,.08,.62,.08)
   for(let y of [.27,.53])box(0xc1975e,0,y,1.9,4.28,.09,.08)
  }else if(stage>=1){
   for(let i=-3;i<=3;i++)box(i%2?0xf1bf57:0x38434a,i*.57,.12,-1.86,.55,.15,.12)
   for(let i of [-1,1]){
    tube(0x354650,i*2.06,1.12,-1.71,.07,2.23,.07)
    box(0xf5e4b0,i*2.06,2.26,-1.62,.24,.12,.38)
   }
  }
 }
 if(stage<1&&stage>=.25){
  for(let j of [-1,0,1])for(let i of [-1,1])box(0xbca988,j*1.62,.65,i*1.29,.18,1.28,.18)
  for(let i of [-1,1])box(0x825431,0,1.34,i*1.29,3.64,.21,.19)
  if(stage<.67)return
 }
 if(stage<1){for(let a of [-2,2])for(let b of [-1.65,1.65])box(wood,a,1,b,.13,2.3,.13);for(let y of [.55,1.5])box(wood,0,y,1.65,4.4,.13,.12);for(let j=0;j<4;j++)box(0xe7ba77,-.6,.15+j*.18,.6,2.3,.15,.5);if(stage<.25)return}
 if(stage>=1&&frontage(k,box,tube,part,index,r.people))return;
 if(civic(k,box,tube,part,hut))return;
 if(k==='road'){box(0x777875,0,.05,0,4,.1,3.6);box(cream,0,.14,0,3,.03,.12);return}
 if(k==='garden'){for(let j=-1;j<=1;j++){box(0x487741,j*1.32,.15,0,1.19,.17,3.73);for(let i=-2;i<=2;i++){tube(wood,j*1.32,.52,i*.7,.09,.73,.09);part(3,i%2?0x72a642:0x3d8646,j*1.32,.94,i*.7,.85,1,.78)}}return}
 if(k==='riceFarm'){box(0x509591,0,.16,0,4.14,.12,3.55);for(let j=-2;j<=2;j++)box(0xb5c95d,.8*j,.27,0,.22,.3,3.51);hut(-1,-1,1.2,1.12,1.02,blue);return}
 if(k==='farm'){for(let j=0;j<11;j++)box(k==='farm'?0xe9b849:k==='garden'?0x6c973e:0xadd263,-2+j*.38,.22,0,.26,.35,3.7);hut(1,-1,1.75,1.4,1.2,red);return}
 if(['port','fishery'].includes(k)){for(let j=0;j<12;j++)box(0xbf8a57,0,.1,j*.43-1.8,4,.2,.39);box(0xe6ae46,1,2,0,.36,4,.36);box(0xe6ae46,1,4,1,.36,.31,4);box(blue,1,3,2.8,.07,2,.07);box(blue,-1,.5,0,1.4,.8,3);return}
 if(k==='oilfield'){for(let j of [-1,1])box(blue,0,1.35,j*.5,.28,2.7,.28);box(wood,0,2.76,0,3.7,.31,.5,.34);box(red,1.54,3.04,0,.48,.99,.55);tube(blue,1.59,1.36,0,.1,2.7,.1);return}
 if(['water','refinery'].includes(k)){for(let j of [-1,1]){tube(stone,j,1,0,1.75,2,1.75);tube(k==='water'?0x56bad2:blue,j,2,0,1.6,.12,1.6)}if(k==='water'){tube(cream,0,2,-1,.6,4,.6);tube(blue,0,4,-1,1.7,1.3,1.7);part(2,red,0,5,-1,2,.8,2)}return}
 if(k==='solar'){for(let j of [-1,0,1])box(blue,0,.6,j,3.8,.15,.88,.23);return}
 if(k==='quarry'){for(let j=0;j<4;j++)box(stone,0,.15+j*.38,-j*.42,4.2-.68*j,.48,3.6-j*.7);box(0xeabb49,1,.72,1,1,.82,.76);return}
 if(k==='coalMine'){shedCoal();return}
 function shedCoal(){hut(-.8,-.42,2,1.4,1.6,blue);for(let j=0;j<7;j++)part(3,0x343f45,.65+.8*Math.sin(j),.42,Math.cos(j),1,1.43,1);box(stone,0,1.24,1.4,3.6,.24,.41,.47)}
 if(['mine','copperMine'].includes(k)){for(let i=0;i<9;i++)part(3,k==='coalMine'?0x404543:stone,Math.sin(i)*1.5,.6,Math.cos(i)*1.3,1.3,1+i%3*.5,1.6);box(wood,0,1.7,0,.3,3.4,.3);box(wood,0,3,0,3,.23,.3);return}
 const home=k==='housing',publicSite=['school','clinic','university','office','hotel'].includes(k);
if(home&&index%5===3){
 for(let i=-1;i<=1;i++){
  hut(i*1.29,.12*Math.abs(i),1.11,2.45,2.12,i?blue:red)
  box(wood,i*1.29,1.25,1.53,1.08,.1,.52)
  box(cream,i*1.29,1.48,1.78,1.09,.34,.07)
  box(blue,i*1.29,1.79,1.36,.68,.5,.1)
 }
 return
}
if(home&&index%5===4){
 hut(-.84,-.3,2.05,2.8,1.87,red);hut(.93,-.83,1.53,1.61,1.22,wood)
 box(stone,.95,.09,.87,1.58,.16,1.63)
 for(let i of [-1,1]){tube(wood,1.59,.55,.89+i*.55,.1,1.08,.1);part(3,0x508344,1.59,1.12,.89+i*.55,.77,1.14,.77)}
 return
}
if(home&&index%5===1){
 for(let floor=0;floor<3;floor++){
 let y=floor*1.24;box(cream,0,y+.6,0,3.3,1.2,2.5);box(blue,0,y+.66,1.26,2.95,.74,.12);
 box(stone,0,y+1.23,.18,3.56,.14,3);for(let j of [-1,1])box(wood,j,y+.62,1.36,.13,1.2,.14)
 }box(wood,0,.5,1.41,.66,1,.1);box(blue,.65,3.96,0,1.3,.45,1);return}
 if(home&&index%5===2){hut(-.8,0,1.85,3,1.65,blue);hut(1,.4,1.6,1.9,1.15,red);box(wood,1,.08,-1,1.65,.2,.9);return}
 hut(0,0,home?2.7:3.65,home?2.35:2.85,home?1.65+index%3*.55:publicSite?3:2,home?[red,blue,0xb77b40][index%3]:publicSite?0x417678:0x854637);
 if(home){box(wood,0,.3,1.8,4,.56,.09);return}
 if(k==='mill'){tube(cream,0,2,0,1.9,4,1.9);part(2,red,0,4.5,0,2.4,1.5,2.4);for(let j of [-1,1])box(wood,0,3.1,1.6,4.9,.26,.15,j*.72)}
 else if(k==='clinic'){box(red,0,2,1.5,1.2,.33,.1);box(red,0,2,1.5,.33,1.2,.1)}
 else if(['forestry','sawmill','warehouse'].includes(k)){for(let i=0;i<5;i++)tube(k==='warehouse'?blue:wood,0,.26+i*.32,1.7, .36,2.65,.36,pi/2);if(k==='sawmill')tube(stone,1.2,1.5,1.7,1.3,.2,1.3)}
 else if(publicSite){for(let j of [-1,1])tube(cream,j,1.5,1.7,.3,3,.3);box(blue,0,3,1.65,3,.2,.7)}
 else{for(let j=0;j<(k==='power'?3:k==='bakery'?1:2);j++){tube(stone,j-1,2,-.8,.55,4.7,.55);tube(red,j-1,4,-.8,.57,.42,.57)}box(blue,0,1,1.48,1.75,1.85,.12)}
 }
 const town=new T.Group(),preview=new T.Group(),ghost=material.clone();ghost.transparent=true;ghost.opacity=.63;scene.add(town,preview);
 let trafficDirty=true,vehicles=[],sites=[],key=null,p=null,rot=0,valid=false,playing=false,closed=false,drag=null,last=0,frames=0,since=performance.now(),next=0,hover=0;
 const clear=g=>{for(let o of g.children)o.dispose?.();g.clear()};
 function road(a,b,w,c,bridge=false){const level=(x,z)=>bridge?Math.max(.48,H(x,z)):H(x,z);
  let len=Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1])),prev=a;
  for(let j=1;j<=len;j++){let u=j/len,x=a[0]+(b[0]-a[0])*u,z=a[1]+(b[1]-a[1])*u,y=level(x,z),dy=y-level(...prev);base.set((x+prev[0])/2,y-dy/2+.07,(z+prev[1])/2);angle=-Math.atan2(z-prev[1],x-prev[0]);part(0,c,0,0,0,Math.hypot(x-prev[0],z-prev[1],dy)+.09,.13,w,Math.atan2(dy,Math.hypot(x-prev[0],z-prev[1])));if(w>1&&j%2)part(0,0xf7dfa0,0,.09,0,.55,.035,.09);
 if(w>1)for(const side of [-1,1]){
   const slope=Math.atan2(dy,Math.hypot(x-prev[0],z-prev[1]))
   part(0,bridge?0x465665:0xb19e7d,0,bridge?.33:.07,side*w*.5,Math.hypot(x-prev[0],z-prev[1],dy)+.05,.11,.1,slope)
   if(bridge)part(0,stone,0,.2,side*w*.5,.09,.44,.09)
  }
 if(bridge&&j%3===0)part(1,stone,0,-.64,0,.44,1.4,.44);
 prev=[x,z]}
 }
 root.insertAdjacentHTML('beforeend','<aside id="townCoach"><button id="hint"></button><button id="skip">›</button><button id="mute">×</button></aside><div id="tools"><button id="grid">⊞</button><button id="market"></button><button id="test">FPS</button></div>');
 $('#market').textContent=t('Торговля','Trade');$('#market').onclick=()=>close('trade');
 let snap=false,roadSnap=false,lesson=0,hidden=false;
 const steps=[['','Осмотритесь с WASD или Q/E','Look around with WASD or Q/E'],['road','Поставьте узел дороги на суше','Place a road node on land'],['housing','Стройте жильё рядом с дорогой','Build homes near the road'],['water','Запас воды требует работающих насосов','Supply water with pumps'],['farm','Урожай поступает по сезону','Grow seasonal food'],['warehouse','Расширьте склад для грузов','Add freight storage'],['sawmill','Создайте рабочие места на лесопилке','Create jobs at a sawmill'],['port','Выберите берег у гавани','Select the waterfront'],['trade','Откройте рынок для импорта и экспорта','Open market for imports and exports']];
 const start=r.lessonStart??={month:s.month,jobs:r.employment||0,imports:r.importsReceived||0,exports:r.exportsReceived||0,agreements:s.treaties.length};
 lesson=r.lessonIndex||0;
 steps.splice(-2,2,['solar','Энергия без топлива · солнечная станция','Build solar to avoid fuel dependence'],['jobs','Занятость должна превысить исходную · запустите время','Run time to grow employment'],['zones','Выделите участок рядом с дорогой','Zone land within 2 km of a road'],['port','Постройте порт на побережье','Build a port at the shore'],['import','Закажите оборудование и дождитесь доставки','Import equipment and wait for arrival'],['export','Отправьте излишки досок за рубеж','Export surplus boards'],['treaty','Направьте предложение о торговле','Negotiate trade access']);
 if(lesson>=steps.length||r.hideCoach)mute();
 const magnet=document.createElement('button');magnet.textContent=t('К дороге','Road snap');magnet.onclick=()=>{roadSnap=!roadSnap;magnet.classList.toggle('active',roadSnap)};$('#tools').append(magnet);
 const field=document.createElement('div');field.id='fields';root.append(field);
 function selector(id,options){
 const el=document.createElement('select');el.id=id;for(const [value,ru,en] of options)el.add(new Option(t(ru,en),value));field.append(el);return el}
 let zoning=false,layer='';
 const zoningSelect=selector('zones',[['','Зоны','Zone'],['housing','Жилая','Homes'],['office','Коммерция','Commerce'],['sawmill','Промышленность','Industry']]);
 zoningSelect.onchange=()=>{key=zoningSelect.value||null;zoning=!!key;p=null;playing=false;$('#run3').textContent='▶';show()};
 const layers=selector('services',[['','Слои','Layers'],['water','Вода','Water'],['power','Энергия','Power'],['sewer','Канализация','Sewer'],['waste','Отходы','Waste'],['freight','Грузы','Freight']]);
 layers.onchange=()=>{layer=layers.value;rebuild();show()};
 const logistics=document.createElement('button');logistics.id='orders';logistics.textContent=t('Поставки','Orders');field.append(logistics);
 logistics.onclick=()=>{
 playing=false;$('#run3').textContent='▶';
 const dialog=document.createElement('dialog');root.append(dialog);
 const good=document.createElement('select');for(const [k,g] of Object.entries(GOODS))good.add(new Option(t(g.ru,g.en),k));
 good.value=steps[lesson]?.[0]==='export'?'boards':'equipment';
 const partner=document.createElement('select');for(const id of Object.keys(s.countries))partner.add(new Option(id,id));partner.value=r.owner;
 const qty=document.createElement('input');qty.type='number';qty.min=1;qty.value=25;
 const info=document.createElement('p'),title=document.createElement('h3');title.textContent=t('Торговый порт · тонны','Harbour · tonnes');
 dialog.append(title,partner,good,qty,info);
 function refresh(){info.textContent=t('На складе ','In store ')+r.stock[good.value].toFixed(1)+' t · '+t('В гавани ','Dock ')+(r.dockLoads||[]).filter(q=>!q.path).reduce((n,q)=>n+(q.cargo[good.value]||0),0).toFixed(1)+' t'+t(' · В машинах ',' · In trucks ')+(r.dockLoads||[]).filter(q=>q.path).reduce((n,q)=>n+(q.cargo[good.value]||0),0).toFixed(1)+' t'+(r.buildings.port&&!quay(r)?t(' · Откройте дорогу к порту',' · Reopen port road'):'')}
 good.onchange=refresh;refresh()
 for(let dir of ['import','export','close']){
 const btn=document.createElement('button');btn.id='order-'+dir;btn.textContent=dir==='import'?t('Импорт','Import'):dir==='export'?t('Экспорт','Export'):t('Назад','Back');
 btn.onclick=()=>{if(dir==='close')return dialog.close();
 const imp=dir==='import',res=act({type:'send',from:imp?partner.value:r.id,to:imp?r.id:partner.value,good:good.value,qty:+qty.value,charter:true});
 refresh();info.textContent+=' · '+(res.ok?t('Отправлено, в пути ','Dispatched, ETA ')+(s.lastDispatch.eta-s.month)+t(' мес.',' mo.'):t(res.msg,res.en||'Check cargo, fuel, port and budget'));rebuild()};
 dialog.append(btn)}
 dialog.onclose=()=>dialog.remove();dialog.showModal()
 };
 const diplomacy=document.createElement('button');diplomacy.id='diplomacy3';diplomacy.textContent=t('Договоры','Treaties');function pauseSheet(){playing=false;keys.clear();$('#run3').textContent='▶'}
 diplomacy.onclick=()=>{pauseSheet();negotiationSheet(root,s,r,t,act,()=>close('diplomacy'),rebuild)};field.append(diplomacy);
 const fiscal=document.createElement('button');fiscal.id='fiscal';$('.hud').insertBefore(fiscal,$('#home3'));fiscal.onclick=()=>{pauseSheet();budgetSheet(root,s,t,act)};
 const auto=document.createElement('button');auto.id='auto';field.append(auto);
 function label(){auto.textContent=t('Автоторговля','Auto trade')+(r.policy.autoTrade&&r.policy.autoImport?' ✓':' ○')}
 label();auto.onclick=()=>{const on=!(r.policy.autoImport&&r.policy.autoTrade);act({type:'policy',policy:{autoTrade:on,autoImport:on}});label()};

 function coach(){
 if(hidden)return;
 const [k,ru,en]=steps[lesson],q=r.queue.find(x=>x.building===k);
 if((k==='jobs'&&r.employment>start.jobs)||(k==='zones'&&(r.zones?.length||r.sites.some(x=>x.private)))||(k==='import'&&r.importsReceived>start.imports&&!r.dockLoads?.length)||(k==='export'&&r.exportsReceived>start.exports)||(k==='treaty'&&s.treaties.length>start.agreements)||k&&r.sites.some(x=>x.built>start.month&&x.type===k)){skip();return}
 const help={
 road:['Нажмите на грунт рядом с центром. Дорога несёт и коммунальные сети.','Click land near the centre. Roads also carry utilities.'],
 housing:['Рядом с дорогой выберите зелёный участок. R поворачивает дом.','Choose a green site near a road. R rotates the home.'],
 sawmill:['Проверьте запас древесины. При дефиците постройте лесозаготовку.','Check timber. If low, add a logging camp.'],
 zones:['Выберите офис и нажмите у дороги. Инвестору нужны спрос, вода и энергия.','Zone an office near a road. Investors need demand, water and power.'],
 import:['Откройте торговлю и закажите груз. После причала нужна доставка на склад.','Open trade and import goods. Trucks must unload at storage after docking.']
 }
 $('#hint').textContent=(lesson+1)+'/'+steps.length+' · '+(q?t('Запустите время ▶ Осталось ','Run time ▶ Remaining ')+Math.max(0,q.until-s.month)+t(' мес.',' mo.'):help[k]?t(...help[k]):t(ru,en));
 root.querySelectorAll('.goal').forEach(x=>x.classList.remove('goal'));
 const el=key&&(key===k||k==='zones'&&zoning)?(valid?$('#confirm3'):suggest):q?$('#run3'):k==='zones'?zoningSelect:k==='jobs'?$('#run3'):k==='treaty'?diplomacy:['import','export'].includes(k)?logistics:root.querySelector('[data-kind="'+k+'"]');
 el?.classList.add('goal');if(el&&dock.contains(el)&&!key)el.scrollIntoView({inline:'nearest',block:'nearest'});$('#hint').onclick=()=>{if(k==='zones'&&!zoning){zoningSelect.value='office';zoningSelect.onchange()}else if(!q)el?.click();else if(!playing)el.click()}
 }
 function mute(){r.hideCoach=true;hidden=true;$('#townCoach').hidden=true;root.querySelectorAll('.goal').forEach(x=>x.classList.remove('goal'))}
 function skip(){queueMicrotask(checkpoint);r.lessonIndex=lesson+1;if(++lesson>=steps.length){mute();$('section p').textContent=t('Обучение завершено. Проверьте баланс и спрос на работу.','Tutorial complete. Review your budget and labour demand.')}else coach()}
 $('#skip').title=t('Пропустить этап','Skip step');$('#mute').title=t('Отключить обучение','End tutorial');
 $('#skip').onclick=skip;$('#mute').onclick=()=>{mute();checkpoint()};
 const lines=[];for(let i=-54;i<=54;i+=3)for(let j=-54;j<54;j++)for(let a of [0,1])for(let b of [0,1]){
 const x=a?i:j+b,z=a?j+b:i;lines.push(x,H(x,z)+.12,z)}
 const grid=new T.LineSegments(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(lines,3)),new T.LineBasicMaterial({color:0xfff1bc,transparent:true,opacity:.35}));grid.visible=false;scene.add(grid);
 $('#grid').title=t('Привязка к сетке','Snap to grid');$('#grid').onclick=()=>{grid.visible=snap=!snap;$('#grid').classList.toggle('active',snap)};
 const mini=$('#mini3').getContext('2d');function rebuild(){
 gl.shadowMap.needsUpdate=true;clear(town);trafficDirty=true;vehicles=[];sites=[];let counts={};
 for(const x of [...r.sites,...r.queue]){let k=x.type||x.building;if(!x.point)continue;if(x.type)counts[k]=(counts[k]||0)+1;
 const a=xy(x.point);sites.push({k,a,stage:x.until?1-(x.until-s.month)/(B[k].months+(x.delay||0)):1,rot:x.rot||0,x});
 if(x.route){const [from,to]=x.route.map(xy);road(from,to,['road','bridge'].includes(k)?1.65:.75,x.closed?0xa84439:x.paved?0x59646e:0xcbaa77,k==='bridge');
 for(const l of [...(x.loads||[]),...(x.until&&s.month<x.started+x.delay?[{start:x.started,eta:x.started+x.delay}]:[])])vehicles.push({path:(l.path||x.path||x.route).map(xy),l})}}
 for(const sh of s.shipments)if(sh.from===r.id&&sh.landLeg&&sh.depart>s.month)vehicles.push({path:sh.landLeg.path.map(xy),l:sh.landLeg});
 for(const l of r.dockLoads||[])if(l.path)vehicles.push({path:l.path.map(xy),l});
 for(const zone of r.zones||[]){
 const a=xy(zone.point);sites.push({k:zone.type,a,zone,stage:0});base.set(a[0],H(...a)+.16,a[1]);angle=0;
 const color={housing:0x72e489,sawmill:0xe3b046,office:0x58c9f4}[zone.type];
 for(let j of [-1,1]){part(0,color,0,0,j*2,4,.14,.21);part(0,color,j*2,0,0,.21,.14,4)}
 }
 let i=0;
 if(r.buildings.warehouse>0&&!sites.some(x=>Math.hypot(...x.a)<3)&&(counts.warehouse||0)<r.buildings.warehouse){
 sites.push({k:'warehouse',a:[0,0],rot:0,stage:1});counts.warehouse=(counts.warehouse||0)+1
 }
 for(const [k,n] of Object.entries(r.buildings))for(let j=0;j<Math.min(60,n-(counts[k]||0));j++){
 let a;for(let m=0;m<500;m++){let rad=5.8*Math.sqrt(i+1),b=i++*2.39996;a=[Math.cos(b)*rad,Math.sin(b)*rad];if(k==='port'&&r.portPoint){a=xy(r.portPoint);const len=Math.hypot(...a)||1,offset=(j-Math.floor((n-1)/2))*4.6;a=[a[0]-a[1]*offset/len,a[1]+a[0]*offset/len];break}if(onLand(r,geo(...a))&&sites.every(v=>Math.hypot(v.a[0]-a[0],v.a[1]-a[1])>4))break;if(i>200)i=0}
 sites.push({k,a,rot:0,stage:1})}
 const overlay=layer&&layer!=='freight'?serviceGrid(r):null
 const metric=regionMetrics(r)
 const roads=layer==='freight'?network(r):null
 function freight(site){
  const link=site?.route?roads.to(site.route[0]):null
  if(site?.closed||site?.route&&!link)return {value:0,label:t('Разрыв дороги','Disconnected road')}
  const dock=site?.type==='port',factory=B[site?.type]?.recipe&&link
  const limit=dock?metric.port:factory?Math.min(link.cap,100+25*r.buildings.road)*r.condition:Math.min(500+r.buildings.road*600,r.people*.12+100)
  const used=dock?r.portUsed:factory?(site.loads||[]).filter(x=>x.start===s.month&&x.out).reduce((a,x)=>a+Object.values(x.cargo).reduce((v,n)=>v+n,0),0):r.roadUsed
  const label=dock?t('Порт','Port'):factory?t('Отгрузка','Dispatch'):t('Регион · автотранспорт','Regional roads')
  return {value:limit?1-(used||0)/limit:0,label:label+' '+Math.round(used||0)+' / '+Math.round(limit)+t(' т/мес.',' t/mo')}
 }
 for(const v of sites)if(roads)v.freight=freight(v.x)
 layers.title=roads?freight().label+' · '+t('Красный — нет связи или мало резерва','Red means disconnected or low spare capacity'):''
 $('.hud b').dataset.city=t('Жильё ','Housing ')+Math.round(r.people)+' / '+metric.housing+t(' · Вакансии ',' · Vacancies ')+Math.round(r.last.migrationFactors?.vacancies||0)+t(' · Стройки ',' · Projects ')+r.queue.length+t(' · Склад ',' · Storage ')+metric.storage+' t'

 sites.forEach(({a,k,rot,stage,zone,x},j)=>{
 if(!zone)model(k,...a,rot,stage,j);
 if(layer){const value=roads?freight(x).value:coverage(r,layer,x?.point||r.center,overlay);base.set(a[0],H(...a)+.25,a[1]);angle=0;
 part(1,value>.85?0x26d597:value>.3?0xffb953:0xed5846,0,0,0,5.8,.09,5.8)}
 });flush(town,material,true);
 mini.fillStyle='#327a8a';mini.fillRect(0,0,160,130);mini.drawImage(mask,0,0,160,130);mini.fillStyle='#ffda91';for(let {a} of sites)mini.fillRect(80+a[0]*.625,65+a[1]*.508,3,3);
 coach();
 const balance=s.last.income-s.last.expenses;
 fiscal.textContent=(balance>=0?'+':'−')+'$'+Math.round(Math.abs(balance)).toLocaleString();
 fiscal.title=t('Месячный баланс и налог','Monthly balance and tax');
 fiscal.style.color=balance<0?'#ffc28c':'#a8e3c1';
 const pc=r.last.populationChange;
 $('.hud b').title=pc?t('Родились / умерли / прибыли / уехали ','Births / deaths / arrivals / departures ')+Object.values(pc).map(v=>v.toFixed(1)).join(' / '):'';
 $('.hud b').title+='\n'+$('.hud b').dataset.city
 $('.hud b').textContent=(2027+Math.floor(s.month/12))+' · '+(1+s.month%12)+'   $'+Math.round(s.treasury).toLocaleString()+'   '+t('Жители ','People ')+Math.round(r.people)+'   '+t('Работают ','Employed ')+Math.round(r.employment||0)+'   '+t('Еда / вода / ток ','Food / water / power ')+[r.food,r.waterCoverage,r.last.powerCoverage].map(n=>n==null?'—':Math.round(n*100)+'%').join(' / ')+'   '+t('Доски ','Boards ')+Math.floor(r.stock.boards)+' t   '+t('Сталь ','Steel ')+Math.floor(r.stock.steel)+' t';
 }
 const target=new V(),focus=new V();let yaw=.55,pitch=.72,dist=82,zoom=82;
 function home(){target.set(0,0,0);zoom=82;yaw=.55;pitch=.72}
 $('#home3').onclick=home;$('#mini3').onclick=e=>target.set((e.offsetX/160-.5)*256,0,(e.offsetY/130-.5)*256);
 const keys=new Set();function down(e){if(root.querySelector('dialog[open]')){e.stopImmediatePropagation();return}if(e.target.tagName==='SELECT'&&e.code.startsWith('Arrow'))return;if(!lesson&&/^Key[WASDQE]$/.test(e.code))skip();keys.add(e.code);e.stopImmediatePropagation();if(e.code==='KeyR')turn();if(e.code==='Home')home();if(e.code==='Escape')close();if(e.code==='Space'){e.preventDefault();$('#run3').click()}}
 function up(e){keys.delete(e.code)}
 window.addEventListener('keydown',down,true);window.addEventListener('keyup',up);
 function close(dest){closed=true;window.removeEventListener('keydown',down,true);window.removeEventListener('keyup',up);window.removeEventListener('resize',quality);scene.traverse(o=>{o.dispose?.();o.geometry?.dispose();o.material?.dispose()});tile.dispose();shelfMap.dispose();gl.dispose();root.remove();exit(dest)}
 $('#back3').onclick=()=>close();$('#map3').onclick=()=>close('world');
 $('#run3').onclick=()=>{playing=!playing;$('#run3').textContent=playing?'Ⅱ':'▶'};
 function advance(){step();if(!s.regions.includes(r)){close('world');return}clock=0;rebuild();show()}
 $('#step3').onclick=advance;
 const dock=$('.dock');
 const manage=document.createElement('button');manage.id='manageTown';field.append(manage)
 manage.onclick=()=>{
  pauseSheet()
  const d=document.createElement('dialog');root.append(d);d.className='citySheet'
  const row=(label,action,id)=>{
   const el=document.createElement(action?'button':'p');el.textContent=label
   if(action)el.onclick=action
   if(id)el.id=id
   d.append(el);return el
  }
  row(t('Закрыть','Close'),()=>d.close(),'leaveTown')
  row(t('Очередь строительства · ','Construction queue · ')+r.queue.length)
  for(const q of [...r.queue].sort((a,b)=>a.until-b.until)){
   const b=B[q.building]
   row(t(b.ru,b.en)+' · '+Math.max(0,q.until-s.month)+t(' мес.',' months'),q.point?()=>{
    const [x,z]=xy(q.point);target.set(x,0,z);zoom=39;d.close()
   }:null)
  }
  const m=r.last.migrationFactors
  if(m)row(t('Вакансии / свободное жильё: ','Vacancies / free housing: ')+Math.floor(m.vacancies)+' / '+Math.floor(m.housingFree))
  const law=r.laws.migration
  if(law)row(t('Миграционная реформа · ','Migration reform · ')+Math.round(law.progress*100)+'%')
  else row(t('Принять миграционную реформу · $8 000','Pass immigration reform · $8,000'),e=>{
   const v=act({type:'law',law:'migration'});e.target.disabled=v.ok
   row(v.ok?t('Принято. Для переезда нужны вакансии и жильё.','Passed. Arrivals need jobs and homes.'):t(v.msg,'Cannot fund reform'))
  },'migrationAct')
  const status=row('')
  for(const [id,ru,en] of [['private','Частное строительство','Private development'],['autoBuild','Автостройка','Automatic building']]){
   const name=t(ru,en)
   const btn=row('',()=>{const v=act({type:'policy',policy:{[id]:!r.policy[id]}});if(v.ok)update();else status.textContent=t(v.msg,'Unavailable')},'policy-'+id)
   function update(){btn.textContent=name+(r.policy[id]?' ✓':' ○')}update()
  }
  d.onclose=()=>d.remove();d.showModal()
 }

 const suggest=document.createElement('button');suggest.id='findLot'
 suggest.textContent=t('Найти участок','Find lot')
 $('#rotate3').after(suggest)
 suggest.onclick=()=>{
  if(!key)return
  const shore=['port','fishery'].includes(key)
  const candidates=[],gridView=serviceGrid(r)
  for(let i=1;i<=480;i++){
   const rad=i<=180?.42*Math.sqrt(i):.68*Math.sqrt(i),theta=2.4*i
   const q=shore?r.portPoint?.map((v,j)=>v+(r.center[j]-v)*i/300):
    [r.center[0]+rad*Math.cos(theta)/(111*Math.cos(r.center[1]*pi/180)),r.center[1]+rad*Math.sin(theta)/111]
   if(!q||shore&&i>175)continue
   if(zoning){const nodes=[r.center,...r.sites.filter(x=>x.type==='road'&&!x.closed).map(x=>x.point)];const n=nodes[i%nodes.length];for(let j=0;j<2;j++)q[j]=n[j]+(q[j]-r.center[j])*(.6+(i%13)*.1)/rad}
   const proposal=plan(r,key,q,rot)
   if(proposal.error)continue
   const a=xy(q)
   if(sites.some(site=>Math.hypot(a[0]-site.a[0],a[1]-site.a[1])<(i>130?3.6:5)))continue
   const score=key==='housing'?Object.keys(utilities).reduce((sum,k)=>sum+coverage(r,k,q,gridView),0):0
   candidates.push({q,a,cost:proposal.cost,score})
   if(shore||candidates.length>=10)break
  }
  const next=candidates.sort((a,b)=>b.score-a.score||a.cost-b.cost).find(c=>!p||distance(r,c.q,p)>.01)
  if(!next){$('section p').textContent=t('Нет свободной площадки поблизости. Выберите вручную.','No nearby lot. Choose manually.');return}
  p=next.q;target.set(next.a[0],0,next.a[1]);zoom=54;show()
 }
 // Draw all catalogue views in one orthographic atlas, using the actual models.
 const catalogue=new T.Scene(),catalogueGroup=new T.Group();
 catalogue.add(catalogueGroup,new T.HemisphereLight(0xfff4e9,0x889999,2));
 const lamp=new T.DirectionalLight(0xffe7b9,2.4);lamp.position.set(-5,13,9);catalogue.add(lamp);
 const ortho=new T.OrthographicCamera(-4.6,4.6,4,-4,.1,60);
 ortho.position.set(6,8,10);ortho.lookAt(0,1.6,0);catalogue.background=new T.Color(0x28423e);
 const icons=modelIcons,buffer=document.createElement('canvas');buffer.width=116;buffer.height=100;
 gl.setPixelRatio(1);gl.setSize(116,100,false);
 for(const k of Object.keys(B)){
  if(icons[k])continue;model(k,0,0);flush(catalogueGroup);catalogueGroup.position.y=-Math.max(.28,H(0,0));gl.render(catalogue,ortho);
  buffer.getContext('2d').drawImage(canvas,0,0);icons[k]=buffer.toDataURL();clear(catalogueGroup)
 }
 quality();
 for(let k of new Set(['road','housing','water','farm','warehouse','sawmill','port','forestry','mill','bakery','power','school','clinic','factory','quarry','mine','solar','university','garden','fishery','refinery','coalMine','riceFarm','office',...Object.keys(B)])){
 const b=B[k];if(!b)continue;const btn=document.createElement('button');btn.dataset.kind=k;btn.innerHTML='<img src="'+icons[k]+'">'+t(b.ru,b.en);btn.onclick=()=>{zoning=false;zoningSelect.value='';key=k;p=null;if(['port','fishery'].includes(k)&&r.portPoint){const [x,z]=xy(r.portPoint);target.set(x,0,z);zoom=45}playing=false;$('#run3').textContent='▶';show()};dock.append(btn)}
 dock.onwheel=e=>{dock.scrollLeft+=e.deltaY};
 const actions=document.createElement('div');$('section').append(actions);
 function linkButton(title,fn){const b=document.createElement('button');b.textContent=title;b.onclick=fn;actions.append(b)}
 function details(v){
  actions.replaceChildren();
 if(layer==='freight')$('section p').textContent+=' · '+v.freight.label
 else if(layer){
 const info=service(r,layer,v.x?.point||r.center)
 $('section p').textContent+=' · '+layers.selectedOptions[0].textContent+' '+Math.round(100*info.value)+'% · '+(Number.isFinite(info.length)?info.length.toFixed(1)+' / '+info.radius+t(' км',' km'):t('Нет подключения к источнику','No connection to source'))
 if(info.reason==='source')$('section p').textContent+=t(' · Нет работающего источника',' · No active provider')
 else if(info.length>info.radius&&Number.isFinite(info.length))$('section p').textContent+=t(' · За пределами сети',' · Beyond service range')
 else if(info.value<.999&&Number.isFinite(info.length))$('section p').textContent+=t(' · Недостаточна мощность или изношена сеть',' · Capacity or network condition limits service')}
 if(v.zone){
 const reasons={road:['Нужна дорога ближе 2 км','Road required within 2 km'],capital:['Нет капитала','Capital shortage'],materials:['Нет материалов','Missing materials'],workers:['Нет работников','No workers'],demand:['Нет спроса','No demand'],utilities:['Нужны вода и энергия','Needs water and power'],site:['Нет доступа','No access']};
 $('section p').textContent=t(...(reasons[v.zone.wait]||['Проверка раз в квартал','Quarterly review']));
 linkButton(t('Снять зону','Unzone'),()=>{act({type:'clearZone',id:v.zone.id});rebuild();show()});return}
 const x=v.x;if(!x)return;
 if(x.type&&x.route)linkButton(t('Снести','Demolish'),()=>{if(!confirm(t('Снести без возврата материалов?','Demolish without refund?')))return;const res=act({type:'demolish',index:r.sites.indexOf(x)});rebuild();show();if(!res.ok)$('section p').textContent=t(res.msg,'Depot or route in use')});
 if(x.private)$('section p').textContent+=t(' · Частное',' · Private');
  if(x.blocked)$('section p').textContent=t('Склад недоступен. Откройте дорогу.','Depot unreachable. Reopen a road.');
  if(x.until&&x.route)linkButton(t('Отменить без возврата','Cancel without refund'),()=>{if(confirm(t('Расходы будут списаны','No refund. Continue?'))){act({type:'stopSite',id:x.siteId});rebuild();show()}});
 if(['road','bridge'].includes(x.type)&&x.route){
   playing=false;$('#run3').textContent='▶';
   const update=pave=>{const result=act({type:'roadStatus',index:r.sites.indexOf(x),pave});rebuild();show();if(!result.ok)$('section p').textContent=t(result.msg,'Check cement and treasury')};
   linkButton(x.closed?t('Открыть','Open'):t('Перекрыть','Close link'),()=>update(false));
   const n=Math.ceil(distance(r,...x.route)*3)+1;
   if(!x.paved)linkButton(t('Асфальт · цемент ','Pave · cement ')+n+' t · $'+300*n,()=>update(true))
  }
  if(x.bin)for(const [k,v] of Object.entries(x.bin))if(v>.01)$('section p').textContent+=' · '+t(GOODS[k].ru,GOODS[k].en)+' '+v.toFixed(1)+' t';
 }
 function show(){manage.textContent=t("Город","City")+" · "+r.queue.length;actions.replaceChildren();clear(preview);valid=false;const b=B[key];$('section strong').textContent=b?t(b.ru,b.en):r.name;
 let msg=t('WASD или перетаскивание · ПКМ вращает · колесо приближает. Выберите проект внизу.','WASD or drag · right drag rotates · wheel zooms. Choose a project below.');
 const factors=r.last.migrationFactors
 if(!b&&factors&&r.food>=.95&&r.waterCoverage>=.95){
  if(factors.housingFree<1){msg=t('Жильё заполнено. Новым жителям негде поселиться.','Housing full. New residents need homes.');linkButton(t('Жильё','Homes'),()=>$('[data-kind=housing]').click())}
  else if(factors.vacancies<1){
   msg=t('Свободных мест в жилье: ','Housing space: ')+Math.floor(factors.housingFree)+t('. Работников хватает. Новые рабочие места нужны для трудовой миграции.','. Local labour covers hiring. Labour migration needs vacancies.')
   linkButton(t('Центр услуг','Service centre'),()=>$('[data-kind=office]').click())
  }else if(!(r.laws.migration?.progress>.04))msg=t('Есть вакансии. Нужна действующая миграционная реформа в разделе законов.','Jobs available. Enact immigration reform under Laws.')
 }
 if(!b&&r.food<.95){msg=t('Питание ','Food ')+Math.round(r.food*100)+'%';linkButton(t('Заказать хлеб','Order bread'),()=>{logistics.click();const select=$('dialog select:nth-of-type(2)');select.value='bread';select.onchange()})}
 if(!b&&r.last.powerCoverage<.95){
  msg=t('Электричество: ','Electricity: ')+Math.round(r.last.powerCoverage*100)+'% · '+(!r.stock.fuel&&r.buildings.power?t('Нет топлива','No fuel'):t('Проверьте подключение станций и нагрузку','Check grid and capacity'))
  linkButton(t('Показать сеть','Show grid'),()=>{layers.value='power';layers.onchange()})
  linkButton(t('Солнечная станция','Solar plant'),()=>$('[data-kind=solar]').click())
 }
 if(!b&&r.waterCoverage<.95){msg=t('Водоснабжение ','Water supply ')+Math.round(r.waterCoverage*100)+'%';linkButton(t('Насосы','Pumps'),()=>$('[data-kind=water]').click());linkButton(t('Энергия','Energy'),()=>$('[data-kind=solar]').click())}
 if(b){msg='$'+b.cost+' · '+Object.entries(b.materials).map(([g,n])=>t(GOODS[g].ru,GOODS[g].en)+' '+n+'t').join(' · ');
 if(p){const v=plan(r,key,p,rot),missing=Object.keys(b.materials).find(k=>r.stock[k]<b.materials[k]),err=v.error==='occupied'?t('Участок занят','Site occupied'):v.error==='outside'?t('Участок выходит за границу','Footprint outside territory'):v.error?t('Путь пересекает воду','Route crosses water'):missing?t('Не хватает ','Missing ')+t(GOODS[missing].ru,GOODS[missing].en):s.treasury<b.cost+v.cost?t('Недостаточно денег','Insufficient funds'):'';
 if(missing&&!zoning)linkButton(t('Заказать ','Order ')+t(GOODS[missing].ru,GOODS[missing].en),()=>{
  logistics.click()
  const dialog=$('dialog[open]'),select=dialog.querySelectorAll('select')[1]
  select.value=missing;dialog.querySelector('input').value=Math.ceil(b.materials[missing]-r.stock[missing]);select.onchange()
 })
 if(!zoning&&!v.error&&v.route){road(...v.route.map(xy),.6,0xecc978)}
 if(zoning){msg=t('Частный проект · проверка каждые 3 месяца','Private project · checked quarterly');valid=!v.error;if(!valid)msg+=' · '+err}
 else{valid=!err;msg+=' · '+(err||('$'+(b.cost+v.cost)+' · '+(b.months+v.delay)+t(' мес.',' mo.')))}ghost.color.set(valid?0x99ffbb:0xff4433);model(key,...xy(p),rot);flush(preview,ghost)}
 else msg+=' · '+t('Щёлкните по суше','Click land')}
 $('section p').textContent=msg;$('#confirm3').textContent=zoning?t('Выделить','Zone'):t('Строить','Build');$('#confirm3').disabled=!valid;$('#rotate3').disabled=!b;suggest.hidden=!b||key==='bridge';
 for(const el of dock.children)el.classList.toggle('active',el.dataset.kind===key);coach()}
 function turn(){rot=1-rot;show()}$('#rotate3').onclick=turn;$('#cancel3').onclick=()=>{key=null;p=null;show()};
 $('#confirm3').onclick=()=>{if(!valid)return;const result=act({type:zoning?'zone':'build',building:key,point:p,rot});if(result.ok){if(zoning){zoning=false;zoningSelect.value='';key=null;p=null;rebuild();show();$('section p').textContent=t('Частный участок зарезервирован','Zone reserved');return}key=null;p=null;rebuild();show();$('section p').textContent=t('Материалы отправлены. Запустите время ▶','Materials dispatched. Start time ▶');return}$('section p').textContent=result.en&&document.documentElement.lang==='en'?result.en:result.msg};
 canvas.oncontextmenu=e=>e.preventDefault();canvas.onwheel=e=>{e.preventDefault();zoom=Math.min(195,Math.max(13,zoom*Math.exp(e.deltaY*.001)))};
 canvas.onpointerdown=e=>{drag={x:e.clientX,y:e.clientY,button:e.button,moved:false};canvas.setPointerCapture(e.pointerId)};
 const move=(x,z)=>{target.x+=Math.cos(yaw)*x+Math.sin(yaw)*z;target.z+=-Math.sin(yaw)*x+Math.cos(yaw)*z};
 canvas.onpointermove=e=>{if(!drag)return;let dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(!drag.moved&&Math.abs(dx)+Math.abs(dy)<4)return;drag.moved=true;drag.x=e.clientX;drag.y=e.clientY;if(drag.button){yaw-=dx*.008;pitch=Math.max(.2,Math.min(1.48,pitch+dy*.006))}else move(-dx*dist/innerHeight,-dy*dist/innerHeight)};
 canvas.onpointerup=e=>{const d=drag;drag=null;if(!d||d.moved||d.button)return;ray.setFromCamera({x:2*e.clientX/innerWidth-1,y:1-2*e.clientY/innerHeight},cam);const h=ray.intersectObject(terrain)[0]?.point;if(!h)return;
 if(!key){let v=sites.slice().sort((a,b)=>Math.hypot(a.a[0]-h.x,a.a[1]-h.z)-Math.hypot(b.a[0]-h.x,b.a[1]-h.z))[0];if(v&&Math.hypot(v.a[0]-h.x,v.a[1]-h.z)<5){target.set(v.a[0],0,v.a[1]);zoom=27;$('section strong').textContent=t(B[v.k].ru,B[v.k].en);$('section p').textContent=t('Рабочие места ','Jobs ')+B[v.k].jobs+' · '+Math.round(v.stage*100)+'%';details(v)}return}
 p=snap?geo(Math.round(h.x/3)*3,Math.round(h.z/3)*3):geo(h.x,h.z);
 if(roadSnap&&!['road','bridge','port','fishery'].includes(key)){
 let best=10;
 for(const x of r.sites.filter(x=>x.type==='road'&&x.route&&!x.closed)){
 const [[ax,az],[bx,bz]]=x.route.map(xy),dx=bx-ax,dz=bz-az,len=Math.hypot(dx,dz);if(!len)continue;
 const u=Math.max(0,Math.min(1,((h.x-ax)*dx+(h.z-az)*dz)/(len*len)));
 for(const side of [-3.25,3.25]){
 const nx=ax+u*dx-side*dz/len,nz=az+u*dz+side*dx/len,dist=Math.hypot(nx-h.x,nz-h.z);
 if(dist<best&&!plan(r,key,geo(nx,nz),rot).error){p=geo(nx,nz);best=dist}
 }
 }}
 if(['port','fishery'].includes(key)){p=null;if(r.portPoint&&Math.hypot(...xy(r.portPoint).map((v,i)=>v-[h.x,h.z][i]))<15)for(let f=.02;f<.6;f+=.02){const q=r.portPoint.map((v,i)=>v+(r.center[i]-v)*f);if(!plan(r,key,q,rot).error){p=q;break}}}show();if(!p)$('section p').textContent=t('Выберите берег рядом с гаванью','Choose the shore near the harbour')};
 const trucks=new T.Group();scene.add(trucks);let clock=0
 // Retain dynamic instance buffers across frames instead of allocating GPU
 // objects on every traffic sample. Refit bounds when a load changes position.
 const pools=new Map(),tint=new T.Color()
 function traffic(){
  for(const mesh of pools.values())mesh.count=0
  for(const [shape,color,matrix] of batch){
   let mesh=pools.get(shape)
   if(!mesh){
    mesh=new T.InstancedMesh(shapes[shape],material,512)
    mesh.count=0;mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    mesh.receiveShadow=true;trucks.add(mesh);pools.set(shape,mesh)
   }
   const idx=mesh.count++
   mesh.setMatrixAt(idx,matrix);mesh.setColorAt(idx,tint.setHex(color))
  }
  for(const mesh of pools.values()){
   mesh.visible=mesh.count>0
   if(!mesh.visible)continue
   mesh.instanceMatrix.needsUpdate=true;mesh.instanceColor.needsUpdate=true
   mesh.computeBoundingSphere()
  }
  batch=[];trafficDirty=false
 }
let bench=null;
 $('#test').onclick=()=>{
 if(bench)return
 const dialog=document.createElement('dialog');root.append(dialog);
 dialog.innerHTML='<p></p><select><option>100</option><option>500</option><option>1000</option><option>2000</option><option>5000</option><option>10000</option></select><button>Start</button><button>×</button>';
 const c=gl.getContext(),ext=c.getExtension('WEBGL_debug_renderer_info');
 dialog.querySelector('p').textContent=t('Тестовые здания · 10 с · ','Test buildings · 10 s · ')+(ext?c.getParameter(ext.UNMASKED_RENDERER_WEBGL):c.getParameter(c.RENDERER));
 dialog.lastElementChild.onclick=()=>dialog.close();dialog.onclose=()=>dialog.remove();
 dialog.querySelector('button').onclick=()=>{
 let n=+dialog.querySelector('select').value;dialog.close();playing=false;$('#run3').textContent='▶';
 const group=new T.Group();scene.add(group);home();zoom=184;cam.far=Math.max(700,Math.sqrt(n)*11);cam.updateProjectionMatrix();scene.fog.density=Math.min(.0045,.8/(Math.sqrt(n)*5.3));
 const cols=Math.ceil(Math.sqrt(n));for(let i=0;i<n;i++)model(['housing','farm','office','clinic','mill'][i%5],(i%cols-(cols-1)/2)*5,(Math.floor(i/cols)-(cols-1)/2)*5,0,1,Math.floor(i/5));
 flush(group,material,true);detailLevel(group,212);town.visible=false;preview.visible=false;trucks.visible=false;gl.shadowMap.needsUpdate=true;
 bench={group,n,start:performance.now(),frames:0,intervals:[]};
 };dialog.showModal()
 };
 function frame(now){if(closed)return;requestAnimationFrame(frame);const dt=Math.min(.12,(now-last)/1000);last=now;frames++;if(now-since>1000){$('#fps3').textContent=Math.round(frames*1000/(now-since))+' FPS';since=now;frames=0}
 if(bench){
 const orbit=Math.max(150,Math.sqrt(bench.n)*5.3);cam.position.set(orbit*Math.sin(now*.0006),orbit,orbit*Math.cos(now*.0006));cam.lookAt(0,0,0);gl.render(scene,cam);
 const stamp=performance.now(),elapsed=stamp-bench.start
 if(bench.prev)bench.intervals.push(stamp-bench.prev)
 bench.prev=stamp;bench.frames++;
 if(elapsed>=10000){const ms=elapsed/bench.frames;$('#test').textContent=bench.n+' · '+(1000/ms).toFixed(1)+' FPS · '+ms.toFixed(1)+' ms';const times=bench.intervals.sort((a,b)=>a-b)
 const result=document.createElement('dialog');root.append(result)
 const details=document.createElement('p')
 details.textContent=$('#test').textContent+' · '+canvas.width+' × '+canvas.height+' · '+$('#quality3').value+
 ' · P95 '+(times[Math.floor(times.length*.95)]?.toFixed(1)??'—')+' ms · '+gl.info.render.calls+t(' вызовов',' draw calls')+' · '+gl.info.render.triangles+t(' треугольников',' triangles')
 const done=document.createElement('button');done.textContent='OK';done.onclick=()=>result.close()
 result.append(details,done);result.onclose=()=>result.remove();result.showModal()
 gl.shadowMap.needsUpdate=true;clear(bench.group);scene.remove(bench.group);town.visible=preview.visible=trucks.visible=true;bench=null;cam.far=700;cam.updateProjectionMatrix();scene.fog.density=.0045;home()}
 return}
 if(playing&&now>next){advance();next=now+2400}
 move((keys.has('KeyD')-keys.has('KeyA'))*dt*dist*.48,(keys.has('KeyS')-keys.has('KeyW'))*dt*dist*.48);yaw+=(keys.has('KeyE')-keys.has('KeyQ'))*dt;
 focus.lerp(target,1-Math.exp(-dt*10));dist+=(zoom-dist)*(1-Math.exp(-dt*9));cam.position.set(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch)).multiplyScalar(dist).add(focus);cam.lookAt(focus);detailLevel(town,dist);tile.offset.x=now*.000016;sea.position.y=.07*Math.sin(now*.001);
 if(playing)clock=Math.min(1,1-(next-now)/2400);
 if((playing||trafficDirty)&&now-hover>85){hover=now;
 if(playing&&dist<95)for(const site of sites.filter(v=>v.x?.output>0&&['bakery','steelworks','cementWorks','refinery'].includes(v.k)).slice(0,12)){
  const [x,z]=site.a
  base.set(x,H(x,z),z);angle=site.rot*pi/2
  for(let j=0;j<3;j++){
   const rise=(now/1800+j/3)%1,size=.38*(1-rise)
   part(3,0xdcdace,1.25+rise*.89,(site.k==='bakery'?2.68:4.6)+rise*1.9,-.48,size,size,size)
  }
 }
 if(playing&&dist<75&&r.employment>0){
  const commuters=sites.filter(v=>v.x?.route&&!v.x.blocked&&v.stage>=1&&B[v.k].jobs>0).slice(0,Math.min(16,Math.floor(r.employment)))
  commuters.forEach(({x},i)=>{
   const [a,b]=x.route.map(xy),u=.5+.47*Math.sin(now*.00053+i*7)
   const X=a[0]+(b[0]-a[0])*u,Z=a[1]+(b[1]-a[1])*u
   base.set(X,H(X,Z)+.13,Z);angle=0
   part(1,i%2?blue:red,0,.33,0,.21,.43,.21)
   part(3,0xf0c499,0,.64,0,.23,.24,.23)
  })
 }
 if(playing)for(const q of r.queue.filter(q=>q.route&&q.started+q.delay<=s.month).slice(0,5)){
 const [a,b]=xy(q.point),x=a+Math.cos(now*.001)*2,z=b+Math.sin(now*.001)*2;
 base.set(x,H(x,z),z);angle=now*.001;part(1,blue,0,.46,0,.35,.9,.35);part(3,0xffc54a,0,1,0,.46,.44,.46)}
 if(r.portPoint&&r.buildings.port)for(const sh of s.shipments.filter(v=>v.depart<=s.month&&v.transport!=='road'&&(v.from===r.id||v.to===r.id)).slice(0,1)){
 const [a,b]=xy(r.portPoint);const travel=sh.to===r.id?1-(s.month+clock-sh.depart)/Math.max(1,sh.eta-sh.depart):(s.month+clock-sh.depart)/Math.max(1,sh.eta-sh.depart);
 const offshore=Math.min(30,Math.max(0,travel*30))/Math.max(1,Math.hypot(a,b));base.set(a*(1+offshore),.25,b*(1+offshore));angle=.4;part(0,blue,0,.38,3,2,.8,5);part(0,cream,0,1.2,4.5,1.8,1.5,1.4);part(0,red,0,1,2,1.7,.7,2)}
 for(const vehicle of vehicles.slice(0,[8,18,36][$("#quality3").selectedIndex])){
 const {path,l}=vehicle;if(path.length<2)continue
 const frac=Math.max(0,Math.min(1,(s.month-l.start+clock)/(l.eta-l.start)));
 const lengths=vehicle.lengths??=path.slice(1).map(([x,z],i)=>Math.hypot(x-path[i][0],z-path[i][1]));
 let remain=(l.out?1-frac:frac)*lengths.reduce((n,v)=>n+v,0),seg=0;
 while(seg<lengths.length-1&&remain>lengths[seg])remain-=lengths[seg++];
 const from=path[seg],to=path[seg+1],u=remain/(lengths[seg]||1),x=from[0]+u*(to[0]-from[0]),z=from[1]+u*(to[1]-from[1]);base.set(x,H(x,z)+.35,z);angle=-Math.atan2(to[1]-from[1],to[0]-from[0])+(l.out?pi:0);part(0,0xf4ac32,0,.3,0,1.4,.78,.85);part(0,blue,.97,.25,0,.55,.78,.84);part(0,0x98cfcd,1.01,.44,0,.51,.25,.87)
 for(let i of [-1,1]){part(0,cream,1.26,.14,i*.28,.08,.12,.13);part(0,0x252f32,i*.55,-.1,0,.35,.35,.98)}}traffic()}
 gl.render(scene,cam)}
 $('small').textContent=t('Модельный рельеф · Q/E — поворот · Home — центр · R — проект · пробел — время','Procedural terrain · Q/E orbit · Home centre · R rotate project · Space time');
 rebuild();show();requestAnimationFrame(frame)
}
