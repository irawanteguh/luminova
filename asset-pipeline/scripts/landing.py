"""Export only the animated clips and dressed combinations used on the public page."""
import hashlib
import json
import sys
from pathlib import Path
import bpy

HERE=Path(__file__).resolve().parent
sys.path[:0]=[str(HERE/'lumi'),str(HERE)]
from build import clean
from validate import inspect
from motion import DURATIONS, bake
from rig import skeleton
from generate_smoke import star_mesh

source=HERE.parent/'exports/lumi'
target=HERE.parents[1]/'frontend/public/adventure/rig'
target.mkdir(parents=True,exist_ok=True)
catalog=json.loads((source/'manifest.json').read_text())
assert not catalog['validation']['errors']
public={k:catalog[k] for k in ('bones','sockets','skeleton')}
public['assets']=[]
allowed={'base-0','hair-0','hair-2','hair-4','outfit-0','outfit-1','outfit-2','shoes-0','shoes-2','trim-0','trim-2','trim-3'}
for part in catalog['assets']:
    if part['id'] not in allowed: continue
    for d in part['lod'].values():
        raw=(source/d['file']).read_bytes()
        assert hashlib.sha256(raw).hexdigest()==d['sha256']
        (target/d['file']).write_bytes(raw)
    public['assets'].append({k:part[k] for k in ('id','kind','socket','excludes','lod')})
assert len(public['assets'])==len(allowed)

def export(file,animated):
    result=bpy.ops.export_scene.gltf(filepath=str(target/file),export_format='GLB',
        export_yup=True,export_animations=animated,export_animation_mode='ACTIONS',
        export_frame_range=False,export_force_sampling=True,export_optimize_animation_size=True,
        export_cameras=False,export_lights=False)
    if 'FINISHED' not in result: raise RuntimeError(file)

clean()
arm=skeleton()
catalog['clips']={k:DURATIONS[k] for k in ('Idle','Wave','Thinking','Cheer','Outfit')}
bake(arm,catalog['clips'])
export('welcome.glb',True)
public['motion']=inspect(target/'welcome.glb',catalog)
clean()
star=bpy.data.objects.new('Star',star_mesh())
bpy.context.scene.collection.objects.link(star)
export('spark.glb',False)
raw=(target/'spark.glb').read_bytes()
public['star']=dict(file='spark.glb',bytes=len(raw),sha256=hashlib.sha256(raw).hexdigest())
(target/'cast.json').write_text(json.dumps(public,separators=(',',':'))+'\n')
print(len(allowed),'modules',public['motion']['clips'],'star',len(raw))
