"""Validasi ekspor dengan pembaca GLB independen dari Blender."""
import hashlib
import json
import os
from pathlib import Path
import struct
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'scripts'))
from validate_glb import validate, require

subprocess.run(['/opt/homebrew/bin/blender', '--background', '--factory-startup',
                '--disable-autoexec', '--python-exit-code', '1', '--python',
                str(ROOT / 'scripts/generate_spark.py')], check=True,
               env={**os.environ, 'BLENDER_USER_RESOURCES': str(ROOT / 'tmp/blender')})
path = ROOT / 'exports/spark/kit-v1.glb'
report = validate(path)
raw = path.read_bytes()
doc = json.loads(raw[20:20 + struct.unpack_from('<I', raw, 12)[0]])
names = sorted(n['name'] for n in doc['nodes'])
require(names == sorted('Island Tree Rock Crystal Star Portal Bridge Cloud Proxy Prop'.split()), 'Inventaris')
require(all(n.get('scale', [1, 1, 1]) == [1, 1, 1] for n in doc['nodes']), 'Skala')
triangles = sum(doc['accessors'][p['indices']]['count']//3
                for mesh in doc['meshes'] for p in mesh['primitives'])
require(0 < triangles < 20000 and len(raw) < 1000000, 'Batas geometri kit')
require((ROOT / 'previews/kit-v1.png').stat().st_size > 1024, 'Pratinjau')
report.update(models=names, triangles=triangles, textureBytes=0, version=1, license='Luminova original',
              sha256=hashlib.sha256(raw).hexdigest())
path.with_suffix('.json').write_text(json.dumps(report, indent=2) + '\n')
print(json.dumps(report))
