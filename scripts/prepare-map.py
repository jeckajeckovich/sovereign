"""Rebuild compact map from locally supplied Natural Earth v5.1.2 GeoJSON files.
Usage: python3 scripts/prepare-map.py /path/to/sourcedir
Files must be named ne-countries.geojson, ne-places.geojson, ne-rivers.geojson, ne-lakes.geojson.
Source URLs and SHA256 are documented in docs/data.md. No paid API.
"""
import json, sys
from pathlib import Path
source=Path(sys.argv[1])
def load(k): return json.loads((source / ('ne-'+k+'.geojson')).read_text())
def coords(x): return [coords(y) for y in x] if isinstance(x,list) else round(x,3)
countries=[]
for f in load('countries')['features']:
 p=f['properties'];g=f['geometry']
 countries.append({'id':p['ADM0_A3'],'name':p['ADMIN'],'ru':p.get('NAME_RU',p['ADMIN']),'pop':max(0,p.get('POP_EST',0)),'gdp':max(0,p.get('GDP_MD',0)),'region':p['CONTINENT'],'type':g['type'],'coordinates':coords(g['coordinates'])})
cities=[]
for f in load('places')['features']:
 p=f['properties'];cities.append({'name':p['name'],'pop':p['pop_max'],'c':coords(f['geometry']['coordinates'])})
output={'countries':countries,'cities':cities}
for k in ['rivers','lakes']:
 output[k]=[{'type':f['geometry']['type'],'coordinates':coords(f['geometry']['coordinates'])} for f in load(k)['features'] if f['geometry']]
Path('data/world.json').write_text(json.dumps(output,ensure_ascii=False,separators=(',',':')))
print({k:len(v) for k,v in output.items()})
