import hashlib
import json
import os
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "scripts"))
from validate_glb import validate

subprocess.run(["/opt/homebrew/bin/blender", "--background", "--factory-startup",
                "--disable-autoexec", "--python-exit-code", "1", "--python",
                str(ROOT / "scripts/generate_smoke.py")], check=True,
               env={**os.environ, "BLENDER_USER_RESOURCES": str(ROOT / "tmp/blender")})
asset = ROOT / "exports/smoke/bintang.glb"
report = validate(asset)
identity = json.loads((ROOT.parent / "config/brand.json").read_text())
report["pipeline"] = identity["id"] + "-asset-pipeline"
report["sha256"] = hashlib.sha256(asset.read_bytes()).hexdigest()
asset.with_suffix(".json").write_text(json.dumps(report, indent=2) + "\n")
print(json.dumps(report))
