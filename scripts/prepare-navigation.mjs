import {readFileSync,writeFileSync} from 'node:fs';
import {WORLD,GEO,ownerAt,landAt,sampleSegment,km} from '../src/geo-core.mjs';
const raw=JSON.parse(readFileSync(process.argv[2],'utf8'));
const ports=[];for(const f of raw.features){const p=f.geometry?.coordinates;if(!p||!f.properties.name)continue;let c=ownerAt(p);if(!c){for(let d=.03;d<=.5&&!c;d*=2)for(let k=0;k<8&&!c;k++)c=ownerAt([p[0]+Math.cos(k*Math.PI/4)*d,p[1]+Math.sin(k*Math.PI/4)*d]);}if(c)ports.push({id:String(f.properties.ne_id),name:f.properties.name,owner:c.id,p:p.map(x=>+x.toFixed(4))});}
const nx=360,ny=150,step=1,y0=-65,nodes=[];const point=i=>[-180+step/2+(i%nx)*step,y0+step/2+Math.floor(i/nx)*step];
const water=new Uint8Array(nx*ny),bits=new Uint8Array(nx*ny),dirs=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];
for(let i=0;i<water.length;i++){const p=point(i);if(p[1]>84)continue;water[i]=landAt(p)?0:1;}
for(let i=0;i<water.length;i++)if(water[i]){const x=i%nx,y=Math.floor(i/nx);for(let k=0;k<dirs.length;k++){const [dx,dy]=dirs[k],v=y+dy;if(v<0||v>=ny)continue;const j=v*nx+(x+dx+nx)%nx;if(water[j]&&sampleSegment(point(i),point(j),p=>!landAt(p),.10))bits[i]|=1<<k;}}
for(let i=0;i<water.length;i++)if(water[i])nodes.push(i);
const nearest=p=>nodes.reduce((a,i)=>km(point(i),p)<km(point(a),p)?i:a,nodes[0]);
const canals=[{name:'Suez',from:[31.4,32.5],to:[33.2,27.6],via:[[32.3,31.3],[32.55,29.9]]},{name:'Panama',from:[-80.1,10.1],to:[-79.8,7.3],via:[[-79.92,9.35],[-79.55,8.95]]},{name:'Gibraltar',from:[-6.2,35.8],to:[-4.4,36],via:[[-5.65,35.95],[-5.35,35.96]]},{name:'Bab-el-Mandeb',from:[43.0,13.6],to:[44.2,12.1],via:[[43.3,12.65],[43.75,12.3]]},{name:'Danish Straits',from:[11.0,56.7],to:[13.4,55.3],via:[[10.85,56],[10.95,55.35],[11.8,54.7]]},{name:'Malacca',from:[98.5,5.8],to:[105,1.5],via:[[99.4,4.3],[100.6,2.7],[103.5,1.15]]}].map(c=>({...c,a:nearest(c.from),b:nearest(c.to)}));
writeFileSync('data/navigation.json',JSON.stringify({source:'Natural Earth 5.1.2, 10m ports; 50m country map; approximate sampled water grid',nx,ny,y0,step,water:Array.from(water),bits:Array.from(bits),ports,canals}));console.log('ports',ports.length,'nodes',nodes.length,'canals',canals.map(c=>[c.name,point(c.a),point(c.b)]));
