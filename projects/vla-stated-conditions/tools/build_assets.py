"""Build static/data.js and the table images from the released evaluation records.

usage: build_assets.py <VLAStatedConditions checkout> <paper figures/rollout_frames dir>
"""
import gzip, json, sys
from collections import defaultdict
from pathlib import Path
import numpy as np
from PIL import Image

REC = Path(sys.argv[1]) / "reproduce/records/data/pinned"
FRAMES = Path(sys.argv[2])
OUT = Path(__file__).resolve().parents[1] / "static"
NAME = {"ckpts/xvla": "xvla", "pi05_libero_ckpt": "pi05", "pi05": "pi05", "pi0_official_ckpt": "pi0",
        "smolvla_official_ckpt": "smolvla", "smolvlap_official_ckpt": "smolvla_plus",
        "vjepa": "vlajepa", "vlajepa_official_ckpt": "vlajepa"}


def rows(name):
    with gzip.open(REC / name, "rt") as f:
        for line in f:
            yield json.loads(line)


def pct(v):
    return round(100 * sum(v) / len(v), 1)


def cm(r):
    return "%d,%d" % (round(float(r["dx"]) * 100), round(float(r["dy"]) * 100))


# Task 0 (alphabet soup): the standard position and ten translations, 60 episodes each, h = 10.
place = defaultdict(lambda: defaultdict(list))
for f in ("C3_pinned_episodes.jsonl.gz", "BREADTH_h10_pinned_episodes.jsonl.gz", "RB_heldout_h10.jsonl.gz"):
    for r in rows(f):
        if r["task"] == 0:
            place[NAME[r["policy"]]][cm(r)].append(r["success"])
# The reference at its default horizon.
for f in ("C2_pinned_episodes.jsonl.gz", "RB_heldout_ref.jsonl.gz"):
    for r in rows(f):
        if r["task"] == 0 and NAME[r["policy"]] == "vlajepa":
            place["vlajepa"][cm(r)].append(r["success"])
for m, d in place.items():
    assert len(d) == 11 and all(len(v) == 60 for v in d.values()), (m, {k: len(v) for k, v in d.items()})

# pi0.5 on task 0 before and after full fine-tuning on 200 demonstrations (three runs), h = 5.
tune = {"before": defaultdict(list), "after": defaultdict(list)}
for r in rows("C4_pinned_episodes.jsonl.gz"):
    if r["part"] == "adaptation_core" and r["task"] == 0:
        tune["before" if r["policy"] == "pi05_libero_ckpt" else "after"][cm(r)].append(r["success"])
assert all(len(t) == 6 for t in tune.values())

words = defaultdict(lambda: defaultdict(list))
for r in rows("B3_episodes.jsonl.gz"):
    words[r["policy"]][str(r["suffix_words"])].append(r["success"])

horizon = defaultdict(lambda: defaultdict(list))
for f in ("B2_episodes.jsonl.gz", "C1_episodes.jsonl.gz"):
    for r in rows(f):
        if r["suite"] == "libero_10" and r["suffix_words"] is None:
            horizon[r["policy"]][str(r["horizon"] or "default")].append(r["success"])

def table(d):
    return {k: {c: pct(v) for c, v in sorted(x.items())} for k, x in d.items()}


data = {"place": table(place), "tune": table(tune), "words": table(words),
        "horizon": {k: v for k, v in table(horizon).items() if {"5", "10", "25", "default"} <= set(v)}}
(OUT / "data.js").write_text("// Built by tools/build_assets.py from the released evaluation records.\nwindow.DATA = "
                             + json.dumps(data, indent=1) + ";\n")

# Table without the can, and the can alone: the two renders differ only in where the can stands.
a = np.asarray(Image.open(FRAMES / "topview_standard.png").convert("RGB")).astype(int)
b = np.asarray(Image.open(FRAMES / "topview_shift8.png").convert("RGB")).astype(int)
y0, y1, x0, x1 = 330, 440, 148, 260
bg = a.copy()
bg[y0:y1, x0:x1] = b[y0:y1, x0:x1]
Image.fromarray(bg.astype("uint8")).save(OUT / "table.webp", quality=88)
diff = np.abs(a - b).sum(2)[y0:y1, x0:x1] > 24
# fill holes: a pixel is can if can pixels lie on both sides of it in its row
m = np.zeros_like(diff)
for i, r in enumerate(diff):
    j = np.flatnonzero(r)
    if len(j) > 3:
        m[i, j[0]:j[-1] + 1] = True
can = np.dstack([a[y0:y1, x0:x1], m * 255]).astype("uint8")
Image.fromarray(can, "RGBA").save(OUT / "can.webp", lossless=True)
print(json.dumps(data["horizon"]), "\n", json.dumps(data["tune"]), "\n", json.dumps(data["place"]))
