"""Pemeriksaan biner, geometri dan clip untuk kontrak smoke test lokal."""
import json
import math
import struct
from pathlib import Path


def require(condition, message):
    if not condition:
        raise ValueError(message)


def validate(path: Path):
    raw = path.read_bytes()
    magic, version, size, length, kind = struct.unpack_from("<4sIII4s", raw)
    require((magic, version, size, kind) == (b"glTF", 2, len(raw), b"JSON"), "Header GLB")
    doc = json.loads(raw[20:20 + length])
    bin_size, kind = struct.unpack_from("<I4s", raw, 20 + length)
    binary = raw[28 + length:]
    require(kind == b"BIN\0" and bin_size == len(binary), "Ukuran BIN")
    require(len(doc["buffers"]) == 1 and "uri" not in doc["buffers"][0], "Buffer eksternal")
    require(not doc.get("images") and not doc.get("extensionsRequired"), "Dependensi eksternal")
    for view in doc["bufferViews"]:
        require(view["buffer"] == 0 and 0 <= view.get("byteOffset", 0)
                <= len(binary) - view["byteLength"], "Rentang buffer")
    require(doc["meshes"] and doc["materials"] and doc["scenes"], "Scene kosong")
    require(len(doc["animations"]) == 1, "Perlu satu clip")
    clip = doc["animations"][0]
    require(clip["name"] == "Melayang" and clip["channels"], "Nama atau channel clip")

    def vectors(index, width):
        acc = doc["accessors"][index]
        view = doc["bufferViews"][acc["bufferView"]]
        stride = view.get("byteStride", 4 * width)
        start = acc.get("byteOffset", 0)
        n = acc["count"]
        require(acc["componentType"] == 5126 and n > 1 and start >= 0
                and start + (n-1) * stride + 4 * width <= view["byteLength"], "Accessor clip")
        return [struct.unpack_from("<" + "f"*width, binary,
                                   view.get("byteOffset", 0) + start + i*stride) for i in range(n)]

    paths = set()
    for channel in clip["channels"]:
        target = channel["target"]
        sampler = clip["samplers"][channel["sampler"]]
        times = [v[0] for v in vectors(sampler["input"], 1)]
        values = vectors(sampler["output"], 4 if target["path"] == "rotation" else 3)
        require(len(times) == len(values) and all(a < b for a, b in zip(times, times[1:])), "Waktu")
        require(all(math.isfinite(x) for v in values for x in v), "Nilai tidak valid")
        require(times[0] == 0 and math.isclose(times[-1], 4.0, abs_tol=.001), "Durasi")
        require("mesh" in doc["nodes"][target["node"]], "Target bukan mesh")
        if len(set(values)) > 1:
            paths.add(target["path"])
    require({"rotation", "translation"} <= paths, "Animasi tidak bergerak")
    return {"bytes": size, "clip": clip["name"], "durationSeconds": 4, "channels": sorted(paths)}
