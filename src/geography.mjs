import WORLD from '../data/living-world.json' with {type:'json'};
export {WORLD};
export const GEO=Object.fromEntries(WORLD.countries.map(c=>[c.id,c]));
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export const landlocked=new Set('AFG AND ARM AUT AZE BFA BDI BTN BOL BWA CAF TCD CZE ETH HUN KAZ KGZ LAO LSO LIE LUX MDA MLI MNG NPL NER MKD PRY RWA SMR SRB SVK SSD SWZ CHE TJK TKM UGA UZB VAT ZMB ZWE'.split(' '));
export const rings=c=>c.type==='Polygon'?[c.coordinates]:c.coordinates;
export function km(a,b){const rad=Math.PI/180, d=(b[1]-a[1])*rad, e=(b[0]-a[0])*rad;return 12742*Math.asin(Math.sqrt(clamp(Math.sin(d/2)**2+Math.cos(a[1]*rad)*Math.cos(b[1]*rad)*Math.sin(e/2)**2,0,1)));}
export function inside(p,r){let yes=false;for(let i=0,j=r.length-1;i<r.length;j=i++){const a=r[i],b=r[j];if((a[1]>p[1])!==(b[1]>p[1])&&p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0])yes=!yes;}return yes;}
export function ownerAt(p){return WORLD.countries.find(c=>rings(c).some(r=>inside(p,r[0])&&!r.slice(1).some(h=>inside(p,h))));}
function clip(r,box){let out=r.slice(0,-1);for(const [axis,bound,sign] of [[0,box[0],1],[0,box[2],-1],[1,box[1],1],[1,box[3],-1]]){const next=[];for(let i=0;i<out.length;i++){const a=out[i],b=out[(i+1)%out.length],ia=(a[axis]-bound)*sign>=0,ib=(b[axis]-bound)*sign>=0;if(ia)next.push(a);if(ia!==ib){const t=(bound-a[axis])/(b[axis]-a[axis]);next.push([a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])]);}}out=next;if(!out.length)break;}return out.length>=3?[...out,out[0]]:[];}
export function areaRing(r){if(r.length<4)return 0;let a=0;const rad=Math.PI/180;for(let i=1;i<r.length;i++)a+=(r[i][0]-r[i-1][0])*rad*(Math.sin(r[i][1]*rad)+Math.sin(r[i-1][1]*rad));return Math.abs(a)*6371**2/2;}
export function previewParcel(lon,lat,width,height,ownerId){if(![lon,lat,width,height].every(Number.isFinite)||Math.abs(lat)>83||Math.abs(lon)>180||width<3||height<3||width>250||height>250)return null;
const dx=width/222.4/Math.cos(lat*Math.PI/180),dy=height/222.4,box=[lon-dx,lat-dy,lon+dx,lat+dy];if(box[0]<-180||box[2]>180)return null;
const owner=GEO[ownerId]||ownerAt([lon,lat]);if(!owner||owner.id==='ATA'||owner.status==='Indeterminate')return null;const parts=[];
for(const poly of rings(owner)){const outer=clip(poly[0],box);if(!outer.length)continue;const holes=poly.slice(1).map(h=>clip(h,box)).filter(h=>h.length),area=areaRing(outer)-holes.reduce((a,h)=>a+areaRing(h),0);if(area<.15)continue;const center=outer.slice(0,-1).reduce((a,p)=>[a[0]+p[0]/(outer.length-1),a[1]+p[1]/(outer.length-1)],[0,0]);const isCoast=!landlocked.has(owner.id)&&poly[0].some(p=>p[0]>=box[0]&&p[0]<=box[2]&&p[1]>=box[1]&&p[1]<=box[3]);parts.push({geometry:[outer,...holes],area,center,coastal:isCoast});}
const area=parts.reduce((a,p)=>a+p.area,0);if(area<5||area>25000||parts.length>24)return null;
const density=owner.pop/Math.max(1,owner.area),n=Math.abs(Math.sin(lon*12.9898+lat*78.233)*43758.5453)%1,climate=Math.abs(lat)<24?'tropical':Math.abs(lat)<48?'temperate':Math.abs(lat)<67?'cold':'polar',soil=clamp(.78-Math.abs(Math.abs(lat)-30)/100+(n-.5)*.25,.15,.95),water=clamp(.8-Math.abs(lat-25)/160+(n-.5)*.35,.2,.95);
const people=Math.max(1,Math.round(density*area));return {owner:owner.id,sovereign:owner.sovereign,box,area,people,parts,lon,lat,width,height,climate,soil,water,forest:clamp(soil*(.6+n*.7),.08,.98),ore:.12+n*.72,coal:.05+(1-n)*.55,oil:.03+n*n*.55,risk:.08+n*.22,port:parts.some(x=>x.coastal)?(.55+n*.35):0,cost:Math.round(area*(18000+Math.min(1000,density)*120)+(people*350)),estimated:true};}
export function overlaps(a,b){return a.owner===b.owner&&a.box[0]<b.box[2]&&a.box[2]>b.box[0]&&a.box[1]<b.box[3]&&a.box[3]>b.box[1];}
export function portPoint(c){return c.label;}
export const CHOKES=[{name:'Suez',p:[32.3,30]},{name:'Panama',p:[-79.7,9]},{name:'Gibraltar',p:[-5.6,36]},{name:'Malacca',p:[101,3]},{name:'Cape of Good Hope',p:[18,-35]}];
// Schematic ocean routing, not navigational advice: major basin waypoints and distance-based transit.
export function route(a,b,sea=true){const points=[a];if(sea){const d=Math.abs(a[0]-b[0]);if((a[0]<30&&b[0]>45||b[0]<30&&a[0]>45)&&Math.min(a[1],b[1])<40&&Math.max(a[1],b[1])>0){if(Math.max(a[1],b[1])>25&&Math.min(a[0],b[0])>-30)points.push(CHOKES[0].p);else points.push(CHOKES[4].p);}else if(d>100&&Math.min(a[0],b[0])<-60&&Math.max(a[0],b[0])>-40&&d<220&&Math.max(a[1],b[1])>0)points.push(CHOKES[1].p);}
points.push(b);const distance=Math.max(10,points.slice(1).reduce((s,p,i)=>s+km(points[i],p),0)*(sea?1.18:1.25));const transit=CHOKES.filter(c=>points.some(p=>p===c.p)).map(c=>c.name);return {points,km:distance,transit};}
