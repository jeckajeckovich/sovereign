import {SITES,PARTNERS} from './scenario.mjs';
import {partnerInfluence} from './engine.mjs';
export class WorldMap{
 constructor(canvas,data,onSelect){this.canvas=canvas;this.data=data;this.onSelect=onSelect;this.ctx=canvas.getContext('2d');this.scale=1;this.panX=0;this.panY=0;this.state=null;this.layer='political';this.lang='ru';this.selected='sao-tome';this.selectedCountry=null;this.hits=[];this.drag=null;
 new ResizeObserver(()=>this.draw()).observe(canvas);
 canvas.addEventListener('pointerdown',e=>{canvas.setPointerCapture(e.pointerId);this.drag={x:e.clientX,y:e.clientY,px:this.panX,py:this.panY,move:false};});
 canvas.addEventListener('pointermove',e=>{if(!this.drag)return;const dx=e.clientX-this.drag.x,dy=e.clientY-this.drag.y;if(Math.abs(dx)+Math.abs(dy)>5)this.drag.move=true;if(this.drag.move){this.panX=this.drag.px+dx;this.panY=this.drag.py+dy;this.draw();}});
 canvas.addEventListener('pointerup',e=>{if(this.drag&&!this.drag.move){const r=canvas.getBoundingClientRect();this.hit(e.clientX-r.left,e.clientY-r.top);}this.drag=null;});
 canvas.addEventListener('pointercancel',()=>this.drag=null);
 canvas.addEventListener('wheel',e=>{e.preventDefault();const r=canvas.getBoundingClientRect();this.zoom(e.deltaY<0?1.16:1/1.16,e.clientX-r.left,e.clientY-r.top);},{passive:false});}
 zoom(f,x=this.w/2,y=this.h/2){const old=this.scale;this.scale=Math.min(15,Math.max(1,old*f));const ratio=this.scale/old;this.panX=(this.panX+this.w/2-x)*ratio+x-this.w/2;this.panY=(this.panY+this.h/2-y)*ratio+y-this.h/2;this.draw();}
 reset(){this.scale=1;this.panX=0;this.panY=0;this.draw();}
 project(lon,lat){return [this.w/2+lon*this.base*this.scale+this.panX,this.h/2-(lat-4)*this.base*this.scale+this.panY];}
 path(geometry){const p=new Path2D();const add=ring=>{let first=true;for(const [lon,lat] of ring){const [x,y]=this.project(lon,lat);if(first){p.moveTo(x,y);first=false;}else p.lineTo(x,y);}p.closePath();};if(geometry.type==='Polygon')geometry.coordinates.forEach(add);if(geometry.type==='MultiPolygon')geometry.coordinates.forEach(poly=>poly.forEach(add));return p;}
 color(c){
 const p=this.state?.partners.find(x=>x.id===c.id);
 if(this.selectedCountry===c.id)return '#b7aa72';
 if(this.layer==='economic'){const v=Math.min(1,Math.max(0,Math.log10(1+c.gdp)/7));return this.tint(v);}
 if(this.layer==='demographic')return this.tint(Math.min(1,Math.log10(1+c.pop)/9.3));
 if(this.layer==='diplomatic')return p?this.tint(p.relation/100):'#45595a';
 if(this.layer==='influence')return p?this.tint((partnerInfluence(this.state).find(v=>v.id===p.id)?.score||0)/100):'#45595a';
 if(this.layer==='trade')return p?this.tint(Math.min(1,p.traded/900)):'#45595a';
 if(this.layer==='military')return this.state?.war?.partner===c.id?'#b76457':'#526362';
 if(this.layer==='resource'||this.layer==='climate'||this.layer==='logistics'||this.layer==='trade')return '#526564';
 return ({Europe:'#617775',Asia:'#6e775e',Africa:'#817b61','North America':'#657c73','South America':'#70866d',Oceania:'#778277',Antarctica:'#829191'})[c.region]||'#617477';
 }
 tint(v){return 'rgb('+Math.round(49+v*105)+','+Math.round(73+v*109)+','+Math.round(77+v*45)+')';}
 draw(){
 const r=this.canvas.getBoundingClientRect(),dpr=Math.min(2,devicePixelRatio||1);if(!r.width||!r.height)return;this.w=r.width;this.h=r.height;this.canvas.width=Math.round(this.w*dpr);this.canvas.height=Math.round(this.h*dpr);const c=this.ctx;c.setTransform(dpr,0,0,dpr,0,0);this.base=Math.min((this.w-24)/360,(this.h-20)/182);
 // Bound pan so the visible world cannot be lost.
 this.panX=Math.max(-this.w*this.scale*.47,Math.min(this.w*this.scale*.47,this.panX));this.panY=Math.max(-this.h*this.scale*.47,Math.min(this.h*this.scale*.47,this.panY));
 const bg=c.createLinearGradient(0,0,0,this.h);bg.addColorStop(0,'#173740');bg.addColorStop(1,'#102a33');c.fillStyle=bg;c.fillRect(0,0,this.w,this.h);
 c.strokeStyle='#32535b';c.lineWidth=.5;c.setLineDash([3,6]);for(let x=-180;x<=180;x+=30){let [a,b]=this.project(x,-85),[q,z]=this.project(x,85);c.beginPath();c.moveTo(a,b);c.lineTo(q,z);c.stroke();}for(let y=-60;y<=60;y+=30){let [a,b]=this.project(-180,y),[q,z]=this.project(180,y);c.beginPath();c.moveTo(a,b);c.lineTo(q,z);c.stroke();}c.setLineDash([]);
 this.hits=[];for(const country of this.data.countries){const p=this.path(country);c.fillStyle=this.color(country);c.fill(p,'evenodd');c.strokeStyle='#233d40';c.lineWidth=this.scale>3?.8:.55;c.stroke(p);this.hits.push({type:'country',id:country.id,path:p,info:country});}
 for(const l of this.data.lakes||[]){let p=this.path(l);c.fillStyle='#173740';c.fill(p);}
 if(this.scale>1.75){c.strokeStyle='#72a0a3';c.lineWidth=.7;for(const g of this.data.rivers||[]){const lines=g.type==='LineString'?[g.coordinates]:g.coordinates;for(const ring of lines){c.beginPath();ring.forEach(([x,y],i)=>{const [a,b]=this.project(x,y);i?c.lineTo(a,b):c.moveTo(a,b);});c.stroke();}}}
 c.fillStyle='#c8d6c8';c.font='10px system-ui';for(const city of this.data.cities){if(this.scale<2.3&&city.pop<3000000)continue;if(this.scale<4&&city.pop<600000)continue;const [x,y]=this.project(...city.c);if(x<0||y<0||x>this.w||y>this.h)continue;c.fillRect(x,y,2,2);if(this.scale>3.6)c.fillText(city.name,x+4,y-3);}
 if(this.scale<2.1&&this.w>550){c.font='italic 10px Georgia';c.fillStyle='#6f959b';c.textAlign='center';for(const [lon,lat,en,ru] of [[-38,16,'ATLANTIC','АТЛАНТИКА'],[-145,10,'PACIFIC','ТИХИЙ ОКЕАН'],[80,-31,'INDIAN OCEAN','ИНДИЙСКИЙ ОКЕАН']]){const [x,y]=this.project(lon,lat);c.fillText(this.lang==='ru'?ru:en,x,y);}c.textAlign='left';}
 if(this.state&&(this.layer==='logistics'||this.layer==='trade'||this.layer==='political')){
 const host=SITES.find(x=>x.id===this.state.territories[0].id);const [hx,hy]=this.project(host.lon,host.lat);for(const partner of PARTNERS){const ships=this.state.shipments.filter(s=>s.partner===partner.id);if(!ships.length)continue;const [px,py]=this.project(partner.lon,partner.lat);c.strokeStyle='#e1b777a0';c.lineWidth=1.5;c.setLineDash([4,5]);c.beginPath();c.moveTo(hx,hy);c.lineTo(px,py);c.stroke();c.setLineDash([]);let midX=(hx+px)/2,midY=(hy+py)/2;c.fillStyle='#e1b777';c.fillRect(midX-2,midY-2,4,4);}}
 if(this.state)for(const p of PARTNERS){const [x,y]=this.project(p.lon,p.lat);c.fillStyle='#8bcac2';c.strokeStyle='#10272a';c.lineWidth=1;c.beginPath();c.rect(x-3,y-3,6,6);c.fill();c.stroke();this.hits.push({type:'partner',id:p.id,x,y,r:8,info:p});}
 for(const t of SITES){const owned=this.state?.territories.some(v=>v.id===t.id),selected=this.selected===t.id;let [x,y]=this.project(t.lon,t.lat);if(x<0||y<0||x>this.w||y>this.h)continue;
 let color=owned?'#f6cf83':selected?'#e5b66b':'#a4d3c4';if(!owned&&this.layer==='resource')color=this.tint((t.soil+t.forest+t.ore+t.coal+t.oil)/5);if(!owned&&this.layer==='climate')color=this.tint(t.water);
 c.beginPath();c.arc(x,y,selected||owned?9:6,0,Math.PI*2);c.fillStyle=selected||owned?'#dcb47035':'#8bcac225';c.fill();c.strokeStyle=color;c.lineWidth=selected||owned?1.5:1;c.stroke();c.beginPath();c.arc(x,y,selected||owned?3.5:2.6,0,Math.PI*2);c.fillStyle=color;c.fill();
 if(selected||owned||this.scale>2.4){const label=this.lang==='ru'?t.ru:t.name;c.font='600 10px system-ui';const width=c.measureText(label).width;c.fillStyle='#0e2028e0';c.fillRect(x+11,y-10,width+8,18);c.fillStyle=selected||owned?'#f5d598':'#c6ddd1';c.fillText(label,x+15,y+2);}
 this.hits.push({type:'site',id:t.id,x,y,r:12,info:t});}
 c.fillStyle='#a7c1bc';c.font='10px system-ui';const len=Math.min(90,this.w*.2);const x=this.w-18-len,y=15;c.strokeStyle='#8ca5a3';c.lineWidth=1;c.beginPath();c.moveTo(x,y);c.lineTo(x+len,y);c.moveTo(x,y-3);c.lineTo(x,y+3);c.moveTo(x+len,y-3);c.lineTo(x+len,y+3);c.stroke();c.fillText('≈ '+Math.round(len/(this.base*this.scale)*111/100)*100+' km',x,y+13);
 }
 hit(x,y){const h=this.hits.slice().reverse().find(z=>z.path?this.ctx.isPointInPath(z.path,x*Math.min(2,devicePixelRatio||1),y*Math.min(2,devicePixelRatio||1),'evenodd'):Math.hypot(x-z.x,y-z.y)<=z.r);if(h)this.onSelect(h);else{this.selectedCountry=null;this.draw();}}
}
