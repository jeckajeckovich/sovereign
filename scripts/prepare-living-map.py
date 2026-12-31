"""Natural Earth v5.1.2 50m countries. Preserve all 177 old IDs and add smaller units.
Input: the pinned GeoJSON plus existing 110m map. Simplification is display-level,
not a cadastral or legal boundary. Areas estimated from original coordinates.
"""
import json,math,sys
from pathlib import Path
src=json.load(open(sys.argv[1]))
old=json.load(open('data/world.json'))
def rd(p):return [round(p[0],3),round(p[1],3)]
def simplify(points,tol=.025):
 if len(points)<=4:return list(map(rd,points))
 # Closed rings: split at an approximately farthest coordinate before RDP.
 a=points[:-1]; start=min(range(len(a)),key=lambda i:a[i][0]);a=a[start:]+a[:start]
 end=max(range(1,len(a)),key=lambda i:(a[i][0]-a[0][0])**2+(a[i][1]-a[0][1])**2)
 def rdp(seq):
  if len(seq)<3:return seq
  x,y=seq[0][:2];dx=seq[-1][0]-x;dy=seq[-1][1]-y;den=dx*dx+dy*dy
  def dist(p):
   z=max(0,min(1,((p[0]-x)*dx+(p[1]-y)*dy)/den)) if den else 0
   return (p[0]-x-z*dx)**2+(p[1]-y-z*dy)**2
  i=max(range(1,len(seq)-1),key=lambda i:dist(seq[i]))
  if dist(seq[i])>tol*tol:return rdp(seq[:i+1])[:-1]+rdp(seq[i:])
  return [seq[0],seq[-1]]
 result=rdp(a[:end+1])[:-1]+rdp(a[end:]+[a[0]])
 if len(result)<4:result=points
 return list(map(rd,result))
def area_ring(r):
 # Spherical approximation valid on local unwrapped rings
 total=0
 for a,b in zip(r,r[1:]):
  dx=math.radians(b[0]-a[0])
  if dx>math.pi:dx-=2*math.pi
  if dx<-math.pi:dx+=2*math.pi
  total+=dx*(math.sin(math.radians(a[1]))+math.sin(math.radians(b[1])))
 return abs(total)*6371**2/2
def geoarea(polys):return sum(max(0,area_ring(poly[0])-sum(area_ring(i) for i in poly[1:])) for poly in polys)
props=[f['properties'] for f in src['features']]
sov={}
for p in props:
 if p['ADMIN']==p['SOVEREIGNT'] or p['TYPE'] in ('Sovereign country','Sovereignty'):sov[p['SOV_A3']]=p['ADM0_A3']
country=[]
for f in src['features']:
 p=f['properties'];g=f['geometry'];polys=g['coordinates'] if g['type']=='MultiPolygon' else [g['coordinates']]
 owner=sov.get(p['SOV_A3'],p['ADM0_A3'])
 out=[]
 for poly in polys:
  out.append([simplify(r,.013 if area_ring(poly[0])<200 else .027) for r in poly])
 country.append({'id':p['ADM0_A3'],'name':p['ADMIN'],'ru':p.get('NAME_RU') or p['ADMIN'],'pop':max(0,p.get('POP_EST',0)),'gdp':max(0,p.get('GDP_MD',0)),'region':p['CONTINENT'],'sovereign':owner,'status':p['TYPE'],'area':round(geoarea(polys),2),'label':[p.get('LABEL_X',0),p.get('LABEL_Y',0)],'type':'MultiPolygon','coordinates':out})
old['countries']=country
Path('data/living-world.json').write_text(json.dumps(old,ensure_ascii=False,separators=(',',':')))
print(len(country),len(set(x['id'] for x in country)),Path('data/living-world.json').stat().st_size)
