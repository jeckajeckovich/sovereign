import * as T from 'three';
import {GEO,rings} from './geography.mjs';
import {plan,onLand,distance} from './district.mjs';
import {BUILDINGS as B,GOODS} from './foundation-data.mjs';
import {facilityThumb} from './region-view.mjs';
const V=T.Vector3,pi=Math.PI;
export function town3d(r,s,t,act,step,exit){
 const root=document.createElement('div');root.id='town3';document.body.append(root);
 root.innerHTML='<div class="hud"><b></b><button id="home3">⌂</button><button id="run3">▶</button><button id="step3">+1</button><select id="quality3">'+['Low','Medium','High'].map((x,i)=>'<option '+(i===1?'selected':'')+'>'+t(['Низкое','Среднее','Высокое'][i],x)+'</option>').join('')+'</select><span id="fps3">FPS</span><button id="map3">'+t('Мир','World')+'</button><button id="back3">2D · Esc</button></div><canvas id="mini3" width="160" height="130"></canvas><section><strong></strong><p></p><button id="rotate3">R ↻</button><button id="confirm3">'+t('Строить','Build')+'</button><button id="cancel3">×</button></section><div class="dock"></div><small></small>';
 const $=id=>root.querySelector(id),canvas=document.createElement('canvas');root.prepend(canvas);
 let gl;try{gl=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'})}catch{root.remove();throw Error(t('WebGL 2 недоступен','WebGL 2 unavailable'))}
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(42,1,.2,700),ray=new T.Raycaster(),sun=new T.DirectionalLight(0xffe4ab,2.45);
 scene.background=new T.Color(0xb4dcdf);scene.fog=new T.FogExp2(0xc2e0d8,.0045);scene.add(new T.HemisphereLight(0xfff4dc,0x819797,1.65),sun);sun.position.set(-60,90,38);sun.castShadow=true;Object.assign(sun.shadow.camera,{left:-70,right:70,top:70,bottom:-70,far:240});sun.shadow.mapSize.set(1024,1024);sun.shadow.normalBias=.12;
 const quality=()=>{gl.setPixelRatio([.55,.85,Math.min(1.5,devicePixelRatio)][$('#quality3').selectedIndex]);gl.shadowMap.enabled=$('#quality3').selectedIndex>0;gl.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()};quality();$('#quality3').onchange=quality;window.addEventListener('resize',quality);
 const coords=r.geometry.flat(),span=Math.max(...[0,1].map(i=>Math.max(...coords.map(p=>p[i]))-Math.min(...coords.map(p=>p[i])))),scale=108/span,xy=p=>[(p[0]-r.center[0])*scale,(r.center[1]-p[1])*scale],geo=(x,z)=>[r.center[0]+x/scale,r.center[1]-z/scale];
 let seed=12345+Math.floor(Math.abs(r.center[0]*1345)),rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const mask=document.createElement('canvas');mask.width=mask.height=512;const ctx=mask.getContext('2d');ctx.fillStyle="#668557";ctx.setTransform(2,0,0,2,256,256);
 for(const poly of rings(GEO[r.owner])){ctx.beginPath();for(const ring of poly){ring.forEach((p,i)=>ctx[i?'lineTo':'moveTo'](...xy(p)));ctx.closePath()}ctx.fill('evenodd')}
 const pixels=ctx.getImageData(0,0,512,512).data,land=(x,z)=>pixels[4*(Math.floor(256+z*2)*512+Math.floor(256+x*2))+3]>120;
 const lat=Math.abs(r.center[1]),dry=r.water<.32&&lat<39&&lat>16,north=lat>=52,tropical=lat<24&&!dry;
 const grass=dry?0xd3ad6c:north?0x779f84:tropical?0x78af57:r.owner==='AUS'?0xb3bc66:0x91ae62;
 const relief=.75+(r.ore||0)*.75,phase=r.center[0]*.6;
 const H=(x,z)=>{if(!land(x,z))return -1.1;let a=Math.sin(.104*x+.07*z+phase)+Math.cos(.131*z-.03*x)+.38*Math.sin(.31*x)*Math.sin(.26*z);return .55+(.35+.65*Math.min(1,Math.hypot(x,z)/60))*Math.pow(Math.max(0,a+.85),2)*relief};
 const mesh=(g,m)=>{let o=new T.Mesh(g,m);scene.add(o);o.receiveShadow=true;return o},ground=new T.PlaneGeometry(246,246,188,188);ground.rotateX(-pi/2);let pos=ground.attributes.position,colors=[];
 for(let i=0;i<pos.count;i++){let x=pos.getX(i),z=pos.getZ(i),h=H(x,z);pos.setY(i,h);let beach=!land(x+2,z)||!land(x-2,z)||!land(x,z+2)||!land(x,z-2);let c=new T.Color(h<0?0x72bfc0:beach?0xeacc91:h>8?0x938d78:h>4?north?0x497566:dry?0xa58956:0x64824a:grass);c.multiplyScalar(.89+.19*rand());colors.push(c.r,c.g,c.b)}
 ground.setAttribute('color',new T.Float32BufferAttribute(colors,3));ground.computeVertexNormals();const terrain=mesh(ground,new T.MeshStandardMaterial({vertexColors:true,flatShading:true}));
 const sea=mesh(new T.PlaneGeometry(800,800).rotateX(-pi/2),new T.MeshStandardMaterial({color:tropical?0x149eab:north?0x386e85:0x247f96,roughness:.35}));
 const shapes=[new T.BoxGeometry(),new T.CylinderGeometry(.5,.5,1,10),new T.ConeGeometry(.5,1,7),new T.DodecahedronGeometry(.5),new T.ConeGeometry(.707,1,4).rotateY(pi/4)];
 const material=new T.MeshStandardMaterial({flatShading:true}),dummy=new T.Object3D();
 let batch=[],base=new V(),angle=0;
 function part(i,c,x,y,z,w,h,d,rz=0){dummy.position.set(x,y,z).applyAxisAngle(new V(0,1,0),angle).add(base);dummy.rotation.set(0,angle,rz);dummy.scale.set(w,h,d);dummy.updateMatrix();batch.push([i,c,dummy.matrix.clone()])}
 function flush(parent,mat=material){for(let i=0;i<shapes.length;i++){let a=batch.filter(v=>v[0]===i);if(!a.length)continue;let o=new T.InstancedMesh(shapes[i],mat,a.length);a.forEach((v,j)=>{o.setMatrixAt(j,v[2]);o.setColorAt(j,new T.Color(v[1]))});o.castShadow=o.receiveShadow=true;parent.add(o)}batch=[]}
 const forest=new T.Group();scene.add(forest);
 for(let i=0;i<3400;i++){let x=rand()*190-95,z=rand()*190-95,h=H(x,z);if(h<0||Math.hypot(x,z)<23)continue;base.set(x,h,z);let a=.7+rand()*1.9;
 if(h>7||rand()<.1){part(3,0x858676,0,.25,0,a,a*.86,a);continue}
 if(dry&&rand()<.84)continue;if(Math.sin(x*.18)+Math.cos(z*.23)<.6-r.forest)continue;
 part(1,0x77523a,0,.6,0,.23,1.2,.23);if(tropical){for(let j=0;j<5;j++){angle=j*pi*.4;part(3,0x347846,.53,1.35,0,1.55,.38,.6,.22)}angle=0;continue}
 if(!north&&rand()<.56){part(3,rand()<.5?0x659344:0x467544,0,1.2,0,a,a*.94,a);continue}
 part(2,rand()<.5?0x255c45:0x467544,0,a*.67,0,a,a*1.2,a);part(2,0x54874a,0,a,0,.73*a,a,.73*a)}
 flush(forest);
 const cream=0xffe3ae,wood=0x865134,blue=0x345666,red=0xc05b3f,stone=0xabb6b0;
 function model(k,x,z,rot=0,stage=1,index=0){
 base.set(x,Math.max(.28,H(x,z)),z);angle=rot*pi/2;
 const box=(...a)=>part(0,...a),tube=(...a)=>part(1,...a);
 function hut(a,b,w,d,h,c){box(cream,a,h/2,b,w,h,d);part(4,c,a,h+.48,b,w+.46,1.05,d+.46);box(wood,a,.52,b+d/2+.02,.48,1,.09);for(let j of [-1,1]){box(blue,a+j*w*.31,h*.61,b+d/2+.04,.43,.56,.08);box(blue,a+w/2+.01,h*.6,b+j*d*.21,.07,.55,.44)}box(stone,a+w*.26,h+.51,b-.25,.32,1.45,.35)}
 box(0xb7a27a,0,-.27,0,4.5,.65,3.9);
 if(stage<1){for(let a of [-2,2])for(let b of [-1.65,1.65])box(wood,a,1,b,.13,2.3,.13);for(let y of [.55,1.5])box(wood,0,y,1.65,4.4,.13,.12);for(let j=0;j<4;j++)box(0xe7ba77,-.6,.15+j*.18,.6,2.3,.15,.5);if(stage<.45)return}
 if(k==='road'){box(0x777875,0,.05,0,4,.1,3.6);box(cream,0,.14,0,3,.03,.12);return}
 if(['farm','garden','riceFarm'].includes(k)){for(let j=0;j<11;j++)box(k==='farm'?0xe9b849:k==='garden'?0x6c973e:0xadd263,-2+j*.38,.22,0,.26,.35,3.7);hut(1,-1,1.75,1.4,1.2,red);return}
 if(['port','fishery'].includes(k)){for(let j=0;j<12;j++)box(0xbf8a57,0,.1,j*.43-1.8,4,.2,.39);box(0xe6ae46,1,2,0,.36,4,.36);box(0xe6ae46,1,4,1,.36,.31,4);box(blue,1,3,2.8,.07,2,.07);box(blue,-1,.5,0,1.4,.8,3);return}
 if(['water','oilfield','refinery'].includes(k)){for(let j of [-1,1]){tube(stone,j,1,0,1.75,2,1.75);tube(k==='water'?0x56bad2:blue,j,2,0,1.6,.12,1.6)}if(k==='water'){tube(cream,0,2,-1,.6,4,.6);tube(blue,0,4,-1,1.7,1.3,1.7);part(2,red,0,5,-1,2,.8,2)}return}
 if(k==='solar'){for(let j of [-1,0,1])box(blue,0,.6,j,3.8,.15,.88,.23);return}
 if(['mine','quarry','coalMine','copperMine'].includes(k)){for(let i=0;i<9;i++)part(3,k==='coalMine'?0x404543:stone,Math.sin(i)*1.5,.6,Math.cos(i)*1.3,1.3,1+i%3*.5,1.6);box(wood,0,1.7,0,.3,3.4,.3);box(wood,0,3,0,3,.23,.3);return}
 const home=k==='housing',publicSite=['school','clinic','university','office','hotel'].includes(k);
if(home&&index%3===1){
 for(let floor=0;floor<3;floor++){
 let y=floor*1.24;box(cream,0,y+.6,0,3.3,1.2,2.5);box(blue,0,y+.66,1.26,2.95,.74,.12);
 box(stone,0,y+1.23,.18,3.56,.14,3);for(let j of [-1,1])box(wood,j,y+.62,1.36,.13,1.2,.14)
 }box(wood,0,.5,1.41,.66,1,.1);box(blue,.65,3.96,0,1.3,.45,1);return}
 if(home&&index%3===2){hut(-.8,0,1.85,3,1.65,blue);hut(1,.4,1.6,1.9,1.15,red);box(wood,1,.08,-1,1.65,.2,.9);return}
 hut(0,0,home?2.7:3.65,home?2.35:2.85,home?1.65+index%3*.55:publicSite?3:2,home?[red,blue,0xb77b40][index%3]:publicSite?0x417678:0x854637);
 if(home){box(wood,0,.3,1.8,4,.56,.09);return}
 if(k==='mill'){tube(cream,0,2,0,1.9,4,1.9);part(2,red,0,4.5,0,2.4,1.5,2.4);for(let j of [-1,1])box(wood,0,3.1,1.6,4.9,.26,.15,j*.72)}
 else if(k==='clinic'){box(red,0,2,1.5,1.2,.33,.1);box(red,0,2,1.5,.33,1.2,.1)}
 else if(['forestry','sawmill','warehouse'].includes(k)){for(let i=0;i<5;i++)tube(k==='warehouse'?blue:wood,0,.26+i*.32,1.7, .36,2.65,.36,pi/2);if(k==='sawmill')tube(stone,1.2,1.5,1.7,1.3,.2,1.3)}
 else if(publicSite){for(let j of [-1,1])tube(cream,j,1.5,1.7,.3,3,.3);box(blue,0,3,1.65,3,.2,.7)}
 else{for(let j=0;j<(k==='power'?3:k==='bakery'?1:2);j++){tube(stone,j-1,2,-.8,.55,4.7,.55);tube(red,j-1,4,-.8,.57,.42,.57)}box(blue,0,1,1.48,1.75,1.85,.12)}
 }
 const town=new T.Group(),preview=new T.Group(),ghost=material.clone();ghost.transparent=true;ghost.opacity=.63;scene.add(town,preview);
 let vehicles=[],sites=[],key=null,p=null,rot=0,valid=false,playing=false,closed=false,drag=null,last=0,frames=0,since=performance.now(),next=0,hover=0;
 const clear=g=>{for(let o of g.children)o.dispose?.();g.clear()};
 function road(a,b,w,c){
  let len=Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1])),prev=a;
  for(let j=1;j<=len;j++){let u=j/len,x=a[0]+(b[0]-a[0])*u,z=a[1]+(b[1]-a[1])*u,y=H(x,z),dy=y-H(...prev);base.set((x+prev[0])/2,y-dy/2+.07,(z+prev[1])/2);angle=-Math.atan2(z-prev[1],x-prev[0]);part(0,c,0,0,0,Math.hypot(x-prev[0],z-prev[1],dy)+.09,.13,w,Math.atan2(dy,Math.hypot(x-prev[0],z-prev[1])));prev=[x,z]}
 }
 root.insertAdjacentHTML('beforeend','<aside id="coach"><button id="hint"></button><button id="skip">›</button><button id="mute">×</button></aside><div id="tools"><button id="grid">⊞</button><button id="market"></button><button id="test">FPS</button></div>');
 $('#market').textContent=t('Торговля','Trade');$('#market').onclick=()=>close('trade');
 let snap=false,lesson=0,hidden=false;
 const steps=[['','Осмотритесь с WASD или Q/E','Look around with WASD or Q/E'],['road','Поставьте узел дороги на суше','Place a road node on land'],['housing','Стройте жильё рядом с дорогой','Build homes near the road'],['water','Запас воды требует работающих насосов','Supply water with pumps'],['farm','Урожай поступает по сезону','Grow seasonal food'],['warehouse','Расширьте склад для грузов','Add freight storage'],['sawmill','Создайте рабочие места на лесопилке','Create jobs at a sawmill'],['port','Выберите берег у гавани','Select the waterfront'],['trade','Откройте рынок для импорта и экспорта','Open market for imports and exports']];
 const initial=new Set([...r.sites,...r.queue]);
 function coach(){
 if(hidden)return;
 const [k,ru,en]=steps[lesson],q=r.queue.find(x=>!initial.has(x)&&x.building===k);
 if(k&&r.sites.some(x=>!initial.has(x)&&x.type===k)){skip();return}
 $('#hint').textContent=(lesson+1)+'/'+steps.length+' · '+(q?t('Запустите время ▶ Осталось ','Run time ▶ Remaining ')+Math.max(0,q.until-s.month)+t(' мес.',' mo.'):t(ru,en));
 root.querySelectorAll('.goal').forEach(x=>x.classList.remove('goal'));
 const el=q?$('#run3'):k==='trade'?$('#market'):root.querySelector('[data-kind="'+k+'"]');
 el?.classList.add('goal');$('#hint').onclick=()=>{if(!q)el?.click();else if(!playing)el.click()}
 }
 function mute(){hidden=true;$('#coach').hidden=true;root.querySelectorAll('.goal').forEach(x=>x.classList.remove('goal'))}
 function skip(){if(++lesson>=steps.length)mute();else coach()}
 $('#skip').onclick=skip;$('#mute').onclick=mute;
 const lines=[];for(let i=-54;i<=54;i+=3)for(let j=-54;j<54;j++)for(let a of [0,1])for(let b of [0,1]){
 const x=a?i:j+b,z=a?j+b:i;lines.push(x,H(x,z)+.12,z)}
 const grid=new T.LineSegments(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(lines,3)),new T.LineBasicMaterial({color:0xfff1bc,transparent:true,opacity:.35}));grid.visible=false;scene.add(grid);
 $('#grid').title=t('Привязка к сетке','Snap to grid');$('#grid').onclick=()=>{grid.visible=snap=!snap;$('#grid').classList.toggle('active',snap)};
 const mini=$('#mini3').getContext('2d');function rebuild(){
 clear(town);vehicles=[];sites=[];let counts={};
 for(const x of [...r.sites,...r.queue]){let k=x.type||x.building;if(!x.point)continue;if(x.type)counts[k]=(counts[k]||0)+1;
 const a=xy(x.point);sites.push({k,a,stage:x.until?1-(x.until-s.month)/(B[k].months+(x.delay||0)):1,rot:x.rot||0,x});
 if(x.route){const [from,to]=x.route.map(xy);road(from,to,k==='road'?1.65:.75,x.closed?0xa84439:x.paved?0x59646e:0xcbaa77);
 for(const l of [...(x.loads||[]),...(x.until&&s.month<x.started+x.delay?[{start:x.started,eta:x.started+x.delay}]:[])])vehicles.push({path:(l.path||x.path||x.route).map(xy),l})}}
 let i=0;
 for(const [k,n] of Object.entries(r.buildings))for(let j=0;j<Math.min(60,n-(counts[k]||0));j++){
 let a;for(let m=0;m<500;m++){let rad=5.8*Math.sqrt(i+1),b=i++*2.39996;a=[Math.cos(b)*rad,Math.sin(b)*rad];if(k==='port'&&r.portPoint){a=xy(r.portPoint);a[0]+=j*4;break}if(onLand(r,geo(...a))&&sites.every(v=>Math.hypot(v.a[0]-a[0],v.a[1]-a[1])>4))break;if(i>200)i=0}
 sites.push({k,a,rot:0,stage:1})}
 sites.forEach(({a,k,rot,stage},j)=>model(k,...a,rot,stage,j));flush(town);
 mini.fillStyle='#327a8a';mini.fillRect(0,0,160,130);mini.drawImage(mask,0,0,160,130);mini.fillStyle='#ffda91';for(let {a} of sites)mini.fillRect(80+a[0]*.625,65+a[1]*.508,3,3);
 coach();
 const pc=r.last.populationChange;
 $('.hud b').title=pc?t('Родились / умерли / прибыли / уехали ','Births / deaths / arrivals / departures ')+Object.values(pc).map(v=>v.toFixed(1)).join(' / '):'';
 $('.hud b').textContent=(2027+Math.floor(s.month/12))+' · '+(1+s.month%12)+'   $'+Math.round(s.treasury).toLocaleString()+'   '+t('Жители ','People ')+Math.round(r.people)+'   '+t('Работают ','Employed ')+Math.round(r.employment||0)+'   '+t('Еда / вода / ток ','Food / water / power ')+[r.food,r.waterCoverage,r.last.powerCoverage].map(n=>n==null?'—':Math.round(n*100)+'%').join(' / ')+'   '+t('Доски ','Boards ')+Math.floor(r.stock.boards)+' t   '+t('Сталь ','Steel ')+Math.floor(r.stock.steel)+' t';
 }
 const target=new V(),focus=new V();let yaw=.55,pitch=.72,dist=82,zoom=82;
 function home(){target.set(0,0,0);zoom=82;yaw=.55;pitch=.72}
 $('#home3').onclick=home;$('#mini3').onclick=e=>target.set((e.offsetX/160-.5)*256,0,(e.offsetY/130-.5)*256);
 const keys=new Set();function down(e){if(e.target.tagName==='SELECT'&&e.code.startsWith('Arrow'))return;if(!lesson&&/^Key[WASDQE]$/.test(e.code))skip();keys.add(e.code);e.stopImmediatePropagation();if(e.code==='KeyR')turn();if(e.code==='Home')home();if(e.code==='Escape')close();if(e.code==='Space'){e.preventDefault();$('#run3').click()}}
 function up(e){keys.delete(e.code)}
 window.addEventListener('keydown',down,true);window.addEventListener('keyup',up);
 function close(dest){closed=true;window.removeEventListener('keydown',down,true);window.removeEventListener('keyup',up);window.removeEventListener('resize',quality);scene.traverse(o=>{o.dispose?.();o.geometry?.dispose();o.material?.dispose()});gl.dispose();root.remove();exit(dest)}
 $('#back3').onclick=()=>close();$('#map3').onclick=()=>close('world');
 $('#run3').onclick=()=>{playing=!playing;$('#run3').textContent=playing?'Ⅱ':'▶'};
 function advance(){step();if(!s.regions.includes(r)){close('world');return}clock=0;rebuild();show()}
 $('#step3').onclick=advance;
 const dock=$('.dock');for(let k of ['road','housing','water','farm','warehouse','sawmill','port','forestry','mill','bakery','power','school','clinic','factory','quarry','mine','solar','university','garden','fishery','refinery','coalMine','riceFarm','office']){
 const b=B[k];if(!b)continue;const btn=document.createElement('button');btn.dataset.kind=k;btn.innerHTML='<img src="'+facilityThumb(k)+'">'+t(b.ru,b.en);btn.onclick=()=>{key=k;p=null;if(['port','fishery'].includes(k)&&r.portPoint){const [x,z]=xy(r.portPoint);target.set(x,0,z);zoom=45}playing=false;$('#run3').textContent='▶';show()};dock.append(btn)}
 dock.onwheel=e=>{dock.scrollLeft+=e.deltaY};
 const actions=document.createElement('div');$('section').append(actions);
 function linkButton(title,fn){const b=document.createElement('button');b.textContent=title;b.onclick=fn;actions.append(b)}
 function details(v){
  actions.replaceChildren();const x=v.x;if(!x)return;
  if(x.blocked)$('section p').textContent=t('Склад недоступен. Откройте дорогу.','Depot unreachable. Reopen a road.');
  if(x.type==='road'&&x.route){
   playing=false;$('#run3').textContent='▶';
   const update=pave=>{const result=act({type:'roadStatus',index:r.sites.indexOf(x),pave});rebuild();show();if(!result.ok)$('section p').textContent=t(result.msg,'Check cement and treasury')};
   linkButton(x.closed?t('Открыть','Open'):t('Перекрыть','Close link'),()=>update(false));
   const n=Math.ceil(distance(r,...x.route)*3)+1;
   if(!x.paved)linkButton(t('Асфальт · цемент ','Pave · cement ')+n+' t · $'+300*n,()=>update(true))
  }
  if(x.bin)for(const [k,v] of Object.entries(x.bin))if(v>.01)$('section p').textContent+=' · '+t(GOODS[k].ru,GOODS[k].en)+' '+v.toFixed(1)+' t';
 }
 function show(){actions.replaceChildren();clear(preview);valid=false;const b=B[key];$('section strong').textContent=b?t(b.ru,b.en):r.name;
 let msg=t('WASD или перетаскивание · ПКМ вращает · колесо приближает. Выберите проект внизу.','WASD or drag · right drag rotates · wheel zooms. Choose a project below.');
 if(!b&&r.waterCoverage<.95){msg=t('Водоснабжение ','Water supply ')+Math.round(r.waterCoverage*100)+'%';linkButton(t('Насосы','Pumps'),()=>$('[data-kind=water]').click());linkButton(t('Энергия','Energy'),()=>$('[data-kind=solar]').click())}
 if(b){msg='$'+b.cost+' · '+Object.entries(b.materials).map(([g,n])=>t(GOODS[g].ru,GOODS[g].en)+' '+n+'t').join(' · ');
 if(p){const v=plan(r,key,p,rot),missing=Object.keys(b.materials).find(k=>r.stock[k]<b.materials[k]),err=v.error==='occupied'?t('Участок занят','Site occupied'):v.error==='outside'?t('Участок выходит за границу','Footprint outside territory'):v.error?t('Путь пересекает воду','Route crosses water'):missing?t('Не хватает ','Missing ')+t(GOODS[missing].ru,GOODS[missing].en):s.treasury<b.cost+v.cost?t('Недостаточно денег','Insufficient funds'):'';
 valid=!err;msg+=' · '+(err||('$'+(b.cost+v.cost)+' · '+(b.months+v.delay)+t(' мес.',' mo.')));ghost.color.set(valid?0x99ffbb:0xff4433);model(key,...xy(p),rot);flush(preview,ghost)}
 else msg+=' · '+t('Щёлкните по суше','Click land')}
 $('section p').textContent=msg;$('#confirm3').disabled=!valid;$('#rotate3').disabled=!b;
 for(const el of dock.children)el.classList.toggle('active',el.dataset.kind===key)}
 function turn(){rot=1-rot;show()}$('#rotate3').onclick=turn;$('#cancel3').onclick=()=>{key=null;p=null;show()};
 $('#confirm3').onclick=()=>{if(!valid)return;const result=act({type:'build',building:key,point:p,rot});if(result.ok){key=null;p=null;rebuild();show();$('section p').textContent=t('Материалы отправлены. Запустите время ▶','Materials dispatched. Start time ▶');return}$('section p').textContent=result.en&&document.documentElement.lang==='en'?result.en:result.msg};
 canvas.oncontextmenu=e=>e.preventDefault();canvas.onwheel=e=>{e.preventDefault();zoom=Math.min(195,Math.max(13,zoom*Math.exp(e.deltaY*.001)))};
 canvas.onpointerdown=e=>{drag={x:e.clientX,y:e.clientY,button:e.button,moved:false};canvas.setPointerCapture(e.pointerId)};
 const move=(x,z)=>{target.x+=Math.cos(yaw)*x+Math.sin(yaw)*z;target.z+=-Math.sin(yaw)*x+Math.cos(yaw)*z};
 canvas.onpointermove=e=>{if(!drag)return;let dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(!drag.moved&&Math.abs(dx)+Math.abs(dy)<4)return;drag.moved=true;drag.x=e.clientX;drag.y=e.clientY;if(drag.button){yaw-=dx*.008;pitch=Math.max(.2,Math.min(1.48,pitch+dy*.006))}else move(-dx*dist/innerHeight,-dy*dist/innerHeight)};
 canvas.onpointerup=e=>{const d=drag;drag=null;if(!d||d.moved||d.button)return;ray.setFromCamera({x:2*e.clientX/innerWidth-1,y:1-2*e.clientY/innerHeight},cam);const h=ray.intersectObject(terrain)[0]?.point;if(!h)return;
 if(!key){let v=sites.slice().sort((a,b)=>Math.hypot(a.a[0]-h.x,a.a[1]-h.z)-Math.hypot(b.a[0]-h.x,b.a[1]-h.z))[0];if(v){target.set(v.a[0],0,v.a[1]);zoom=27;$('section strong').textContent=t(B[v.k].ru,B[v.k].en);$('section p').textContent=t('Рабочие места ','Jobs ')+B[v.k].jobs+' · '+Math.round(v.stage*100)+'%';details(v)}return}
 p=snap?geo(Math.round(h.x/3)*3,Math.round(h.z/3)*3):geo(h.x,h.z);if(['port','fishery'].includes(key)){p=null;if(r.portPoint&&Math.hypot(...xy(r.portPoint).map((v,i)=>v-[h.x,h.z][i]))<15)for(let f=.02;f<.6;f+=.02){const q=r.portPoint.map((v,i)=>v+(r.center[i]-v)*f);if(!plan(r,key,q,rot).error){p=q;break}}}show();if(!p)$('section p').textContent=t('Выберите берег рядом с гаванью','Choose the shore near the harbour')};
 const trucks=new T.Group();scene.add(trucks);let clock=0;
let bench=null;
 $('#test').onclick=()=>{
 const dialog=document.createElement('dialog');root.append(dialog);
 dialog.innerHTML='<p></p><select><option>100</option><option>500</option><option>1000</option></select><button>Start</button><button>×</button>';
 const c=gl.getContext(),ext=c.getExtension('WEBGL_debug_renderer_info');
 dialog.querySelector('p').textContent=t('Тестовые здания · 10 с · ','Test buildings · 10 s · ')+(ext?c.getParameter(ext.UNMASKED_RENDERER_WEBGL):c.getParameter(c.RENDERER));
 dialog.lastElementChild.onclick=()=>dialog.close();dialog.onclose=()=>dialog.remove();
 dialog.querySelector('button').onclick=()=>{
 let n=+dialog.querySelector('select').value;dialog.close();playing=false;$('#run3').textContent='▶';
 const group=new T.Group();scene.add(group);home();zoom=184;
 for(let i=0;i<n;i++)model(['housing','farm','office','clinic','mill'][i%5],(i%32-15.5)*5,(Math.floor(i/32)-Math.floor(n/64))*5,0,1,i);
 flush(group);town.visible=false;preview.visible=false;bench={group,n,start:performance.now(),frames:0};
 };dialog.showModal()
 };
 function frame(now){if(closed)return;requestAnimationFrame(frame);const dt=Math.min(.08,(now-last)/1000);last=now;frames++;if(now-since>1000){$('#fps3').textContent=Math.round(frames*1000/(now-since))+' FPS';since=now;frames=0}
 if(bench){
 cam.position.set(150*Math.sin(now*.0006),150,150*Math.cos(now*.0006));cam.lookAt(0,0,0);gl.render(scene,cam);
 const elapsed=performance.now()-bench.start;bench.frames++;
 if(elapsed>=10000){const ms=elapsed/bench.frames;$('#test').textContent=bench.n+' · '+(1000/ms).toFixed(1)+' FPS · '+ms.toFixed(1)+' ms';clear(bench.group);scene.remove(bench.group);town.visible=preview.visible=true;bench=null;home()}
 return}
 if(playing&&now>next){advance();next=now+2400}
 move((keys.has('KeyD')-keys.has('KeyA'))*dt*dist*.48,(keys.has('KeyS')-keys.has('KeyW'))*dt*dist*.48);yaw+=(keys.has('KeyE')-keys.has('KeyQ'))*dt;
 focus.lerp(target,1-Math.exp(-dt*10));dist+=(zoom-dist)*(1-Math.exp(-dt*9));cam.position.set(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch)).multiplyScalar(dist).add(focus);cam.lookAt(focus);sea.position.y=.07*Math.sin(now*.001);
 if(playing)clock=Math.min(1,1-(next-now)/2400);
 if(playing||vehicles.length||trucks.children.length){clear(trucks);
 if(playing)for(const q of r.queue.filter(q=>q.route&&q.started+q.delay<=s.month).slice(0,5)){
 const [a,b]=xy(q.point),x=a+Math.cos(now*.001)*2,z=b+Math.sin(now*.001)*2;
 base.set(x,H(x,z),z);angle=now*.001;part(1,blue,0,.46,0,.35,.9,.35);part(3,0xffc54a,0,1,0,.46,.44,.46)}
 if(r.portPoint&&r.buildings.port)for(const sh of s.shipments.filter(v=>v.transport!=='road'&&(v.from===r.id||v.to===r.id)).slice(0,1)){
 const [a,b]=xy(r.portPoint);base.set(a,.25,b);angle=.4;part(0,blue,0,.38,3,2,.8,5);part(0,cream,0,1.2,4.5,1.8,1.5,1.4);part(0,red,0,1,2,1.7,.7,2)}
 for(const {path,l} of vehicles.slice(0,24)){
 const frac=Math.max(0,Math.min(1,(s.month-l.start+clock)/(l.eta-l.start)));
 const lengths=path.slice(1).map(([x,z],i)=>Math.hypot(x-path[i][0],z-path[i][1]));
 let remain=(l.out?1-frac:frac)*lengths.reduce((n,v)=>n+v,0),seg=0;
 while(seg<lengths.length-1&&remain>lengths[seg])remain-=lengths[seg++];
 const from=path[seg],to=path[seg+1],u=remain/(lengths[seg]||1),x=from[0]+u*(to[0]-from[0]),z=from[1]+u*(to[1]-from[1]);base.set(x,H(x,z)+.35,z);angle=-Math.atan2(to[1]-from[1],to[0]-from[0])+(l.out?pi:0);part(0,0xf4ac32,0,.3,0,1.4,.78,.85);part(0,blue,.97,.25,0,.55,.78,.84);for(let i of [-1,1])part(1,0x252f32,i*.55,-.1,0,.35,.4,.98)}flush(trucks)}
 gl.render(scene,cam)}
 $('small').textContent=t('Модельный рельеф · Q/E — поворот · Home — центр · R — проект · пробел — время','Procedural terrain · Q/E orbit · Home centre · R rotate project · Space time');
 rebuild();show();requestAnimationFrame(frame)
}
