"""Package official, pinned Windows x64 Electron. No installer or code signing."""
import argparse, gzip, hashlib, pathlib, shutil, urllib.request, zipfile
ROOT=pathlib.Path(__file__).resolve().parents[1]
VERSION='45.8.3'
ASSET=f'electron-v{VERSION}-win32-x64.zip'
EXPECTED='ecd177071a451c969516cc945187ea1c9dcd5c95804c852081e8d36a994c7600'
OUT=ROOT/'release'
def digest(p):
    h=hashlib.sha256()
    with p.open('rb') as f:
        for b in iter(lambda:f.read(1024*1024),b''): h.update(b)
    return h.hexdigest()
p=argparse.ArgumentParser();p.add_argument('--runtime',type=pathlib.Path);p.add_argument('--stage',type=pathlib.Path,default=OUT/'stage');p.add_argument('--dev',action='store_true');args=p.parse_args()
OUT.mkdir(exist_ok=True)
runtime=args.runtime or OUT/ASSET
if not runtime.exists():
    urllib.request.urlretrieve(f'https://github.com/electron/electron/releases/download/v{VERSION}/{ASSET}',runtime)
if digest(runtime)!=EXPECTED: raise SystemExit('Electron SHA-256 mismatch')
version='0.7.0-dev' if args.dev else '0.6.1'
stage=args.stage/f'SOVEREIGN-{version}'
if stage.exists(): shutil.rmtree(stage)
stage.mkdir(parents=True)
with zipfile.ZipFile(runtime) as z: z.extractall(stage)
(stage/'electron.exe').rename(stage/'SOVEREIGN.exe')
res=stage/'resources';(res/'default_app.asar').unlink(missing_ok=True)
a=res/'app';a.mkdir()
for f in (ROOT/'desktop').glob('*'):
    if f.is_file(): shutil.copy2(f,a/f.name)
shutil.copy2(ROOT/'dist/index.html',a/'index.html')
for src,dest in [(ROOT/'docs/data.md','DATA-LICENSES.md'),(ROOT/('docs/nation.md' if args.dev else 'docs/release-notes-0.6.1.md'),'README-RU-EN.md')]:
    if src.exists(): shutil.copy2(src,stage/dest)
# retain bundled third-party Electron/Chromium licenses
for mod in ['three','polygon-clipping','splaytree','robust-predicates']:
    for f in (ROOT/'node_modules'/mod).glob('LICENSE*'):
        shutil.copy2(f,stage/(mod+'-'+f.name))
archive=OUT/f'SOVEREIGN-{version}-Windows-x64-Portable.zip'
with zipfile.ZipFile(archive,'w',zipfile.ZIP_DEFLATED,compresslevel=5) as z:
    for f in sorted(stage.rglob('*')):
        if f.is_file(): z.write(f,f.relative_to(stage.parent))
if args.dev:
    print(archive,archive.stat().st_size,digest(archive))
    raise SystemExit(0)
html=OUT/'SOVEREIGN-0.6.1.html';shutil.copy2(ROOT/'dist/index.html',html)
assets=[archive,html]
video=OUT/"gameplay.mp4"
video.write_bytes(b"".join(f.read_bytes() for f in sorted((ROOT/"docs/world3d").glob("film.part*"))))
assert video.stat().st_size>0
assets.append(video)
meridian=OUT/'SOVEREIGN-0.6.1-Meridian-2052.json'
if meridian.exists(): assets.append(meridian)
playtest=OUT/'SOVEREIGN-0.6.1-Playtest.zip'
qa=ROOT/'docs/world3d'
if qa.exists():
    with zipfile.ZipFile(playtest,'w',zipfile.ZIP_DEFLATED,compresslevel=6) as z:
        for f in sorted(qa.rglob('*')):
            if not f.is_file() or f.name.startswith('film.part'): continue
            rel=str(f.relative_to(qa)).replace('\\','/')
            if rel.endswith('.json.gz'): z.writestr(rel[:-3],gzip.decompress(f.read_bytes()))
            else: z.write(f,rel)
        for name in ['release-notes-0.6.1.md','data.md']:
            f=ROOT/'docs'/name
            if f.exists(): z.write(f,name)
            elif (ROOT/'docs'/(name+'.gz')).exists():
                z.writestr(name,gzip.decompress((ROOT/'docs'/(name+'.gz')).read_bytes()))
    assets.append(playtest)
(OUT/'SHA256SUMS.txt').write_text(''.join(f'{digest(f)}  {f.name}\n' for f in assets),encoding='utf8')
print(archive,archive.stat().st_size,digest(archive))
