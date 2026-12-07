"""Every picture on the site, in the sizes a screen might ask for.

    python tools/stills.py <rendered room folder> <app captures folder>

The room: Blender renders from tools/room_scene.py, named <shot>_<light|dark>.png (8K for the door, 5K for the rest).
The app: real captures of the app at five to six times screen resolution (tools/app_captures.mjs), <name>_<theme>.png.

Each is written as WebP at the standard widths up to its own width, never above it: nothing is enlarged.
The browser then fetches the one size its screen needs.
"""
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).parents[1] / "src/assets"
WIDTHS = [960, 1280, 1920, 2560, 3840, 5120, 7680]


def quality(w):  # checked at 100% against the master: below 86 the plaster and wood grain smooth away
    return 86 if w <= 1920 else 88 if w <= 3840 else 90


def grade(im):
    """Morning only. Paper in morning sun is a warm near-white, and the renderer's film curve leaves it grey.
    Brightens and warms what is both bright and colourless (paper, cards, the glare on the floor) and nothing else."""
    out = np.empty((im.height, im.width, 3), np.uint8)
    src = np.asarray(im)
    for y in range(0, im.height, 256):               # in strips: an 8K picture is 400 MB as decimals
        x = src[y:y + 256].astype(np.float32) / 255
        low, high = x.min(2, keepdims=True), x.max(2, keepdims=True)
        bright = np.clip((low - 0.50) / 0.22, 0, 1)
        how = bright * bright * (3 - 2 * bright) * np.clip(1 - (high - low) / 0.16, 0, 1)
        warm = np.sqrt(x) * np.array([1.012, 0.998, 0.958], np.float32)
        out[y:y + 256] = np.clip(x * (1 - how) + warm * how, 0, 1) * 255 + 0.5
    return Image.fromarray(out)


def write(src, out_dir, stem, minimum, ui=False):
    im = Image.open(src).convert("RGB")
    if not ui and stem.endswith("-light"):
        im = grade(im)
    if im.width < minimum:
        raise SystemExit(f"{src.name} is {im.width}px wide; the site needs at least {minimum}px. Render or capture it again.")
    sizes = [w for w in WIDTHS if w < im.width * 0.92] + [im.width]   # no near-duplicate just under the full size
    out_dir.mkdir(parents=True, exist_ok=True)
    for old in out_dir.glob(f"{stem}-*.webp"):
        old.unlink()
    total = 0
    for w in sizes:
        h = round(im.height * w / im.width)
        p = out_dir / f"{stem}-{w}.webp"
        (im if w == im.width else im.resize((w, h), Image.LANCZOS)).save(p, quality=92 if ui else quality(w), method=6)
        total += p.stat().st_size
    print(f"{stem}: {im.width}x{im.height}, {len(sizes)} sizes, largest {p.stat().st_size / 1e6:.1f} MB")
    entry = {"widths": sizes, "size": [im.width, im.height]}
    if stem.startswith("paper-"):   # the text in the walk sits on the paper, so measure the paper's edges
        g = np.asarray(im.convert("L"), dtype=float)
        h, w = g.shape
        bright = g > 0.85 * np.median(g[h // 3: 2 * h // 3, w // 3: 2 * w // 3])
        cols, rows = np.where(bright.mean(0) > 0.4)[0], np.where(bright.mean(1) > 0.4)[0]
        entry["sheet"] = [round(cols[0] / w, 4), round(rows[0] / h, 4), round(cols[-1] / w, 4), round(rows[-1] / h, 4)]
        print("  sheet of paper at", entry["sheet"])
    manifest[f"{out_dir.name}/{stem}"] = entry


room, app = Path(sys.argv[1]), Path(sys.argv[2])
MANIFEST = ROOT / "pictures.json"   # what exists, read by the pages; never written by hand
manifest = json.loads(MANIFEST.read_text()) if MANIFEST.exists() else {}
for f in sorted(room.glob("*_*.png")):
    shot, theme = f.stem.split("_")
    write(f, ROOT / "room", f"{shot}-{theme}", 7680 if shot == "door" else 5120)
for f in sorted(app.glob("*_*.png")):
    name, theme = f.stem.split("_")
    write(f, ROOT / "app", f"{name}-{theme}", 3840, ui=True)
manifest = {k: v for k, v in sorted(manifest.items()) if (ROOT / f"{k}-{v['widths'][-1]}.webp").exists()}
MANIFEST.write_text(json.dumps(manifest, indent=1) + chr(10))
print(f"{len(manifest)} pictures listed in {MANIFEST.name}")
