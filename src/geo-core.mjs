import WORLD from '../data/living-world.json' with {type:'json'};
export {WORLD};
export const GEO=Object.fromEntries(WORLD.countries.map(c=>[c.id,c]));
export const rings=c=>c.type==='Polygon'?[c.coordinates]:c.coordinates;
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
export const norm=x=>((x+180)%360+360)%360-180;
export function km(a,b){const rad=Math.PI/180,d=(b[1]-a[1])*rad,e=norm(b[0]-a[0])*rad;return 12742*Math.asin(Math.sqrt(clamp(Math.sin(d/2)**2+Math.cos(a[1]*rad)*Math.cos(b[1]*rad)*Math.sin(e/2)**2,0,1)));}
export function inside(p,r){let yes=false;for(let i=0,j=r.length-1;i<r.length;j=i++){const a=r[i],b=r[j];if((a[1]>p[1])!==(b[1]>p[1])&&p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0])yes=!yes;}return yes;}
export const bounds=rs=>rs.reduce((b,p)=>[Math.min(b[0],p[0]),Math.min(b[1],p[1]),Math.max(b[2],p[0]),Math.max(b[3],p[1])],[Infinity,Infinity,-Infinity,-Infinity]);
const buckets=new Map(),step=5;const cell=(x,y)=>Math.floor((x+180)/step)+':'+Math.floor((y+90)/step);
for(const c of WORLD.countries)for(const poly of rings(c)){const box=bounds(poly[0]),entry={c,poly,box};for(let x=Math.floor((box[0]+180)/step);x<=Math.floor((box[2]+180)/step);x++)for(let y=Math.floor((box[1]+90)/step);y<=Math.floor((box[3]+90)/step);y++){const k=x+':'+y;if(!buckets.has(k))buckets.set(k,[]);buckets.get(k).push(entry);}}
export function ownerAt(p){const q=[norm(p[0]),p[1]];for(const {c,poly,box} of buckets.get(cell(...q))||[]){if(q[0]<box[0]||q[0]>box[2]||q[1]<box[1]||q[1]>box[3])continue;if(inside(q,poly[0])&&!poly.slice(1).some(h=>inside(q,h)))return c;}}
export const landAt=p=>!!ownerAt(p);
export function sampleSegment(a,b,fn,step=.12){const dx=norm(b[0]-a[0]),dy=b[1]-a[1],n=Math.max(1,Math.ceil(Math.max(Math.abs(dx),Math.abs(dy))/step));for(let j=0;j<=n;j++)if(!fn([norm(a[0]+dx*j/n),a[1]+dy*j/n],j/n))return false;return true;}
