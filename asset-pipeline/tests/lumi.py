"""Run Blender in isolation. Rebuild by category or ID. No profile persistence."""
import os
from pathlib import Path
import subprocess
import sys

ROOT=Path(__file__).resolve().parents[1]
HERE=ROOT/'scripts/lumi'
OUT=ROOT/'exports/lumi'
args=sys.argv[1:] or ['all']
if args[0] not in ('all','export','thumbs','motion','study','proof','review','catalog','validate'):
    raise SystemExit('Gunakan all, export, thumbs, motion, study, proof, review, catalog atau validate')
if args[0]!='validate':
    subprocess.run(['/opt/homebrew/bin/blender','--background','--factory-startup','--disable-autoexec',
                    '--python-exit-code','1','--python',str(HERE/'build.py'),'--',*args],check=True,
                   env={**os.environ,'BLENDER_USER_RESOURCES':str(ROOT/'tmp/blender')})
if args[0] in ('all','validate'):
    sys.path.insert(0,str(HERE))
    from validate import manifest
    manifest(OUT,ROOT/'previews/lumi')
