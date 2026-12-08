"""Every picture on the site, in the sizes a screen might ask for, and the shapes the walk is drawn on.

    python tools/stills.py tools/masters [names]       (needs numpy, scipy and Pillow)

With names, such as "hall turn" or "note", only those are made again.

Three folders inside it:

room: what tools/room_scene.py writes.
    <shot>_<light|dark>.png          a still: 8K for the door, 5K for the rest
    door-patch_<theme>.png           the part of the door still that your chair covers, without the chair
    <shot>-mine_<theme>.png          your chair alone, on a transparent ground
    <name>_geo.npy and .json         how far away everything is, and where the camera stood
app: real captures at five to six times screen resolution (tools/app_captures.mjs), <name>_<theme>.png.
feature: the still lifes from tools/feature_scenes.py, 4K, <name>_<theme>.png.

Pictures are written as WebP at the standard widths up to their own width, never above it: nothing is enlarged.
The browser then fetches the one size its screen needs. src/assets/pictures.json lists what exists.
"""
import json
import os
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter

from room_shape import pack

Image.MAX_IMAGE_PIXELS = None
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


def grain(im, strength=1.6):
    """Film grain, under two shades of 256. Without it, compression turns soft gradients (the night walls, the sheet of paper)
    into flat steps that show on a good screen. Needs quality 92, or the grain itself is smoothed away."""
    a = np.asarray(im).astype(np.float32) + np.random.default_rng(7).normal(0, strength, (im.height, im.width, 1)).astype(np.float32)
    return Image.fromarray(np.uint8(np.clip(a, 0, 255) + 0.5))


def write(im, out_dir, stem, minimum, ui=False):
    minimum = 0 if os.environ.get("DRAFT_PICTURES") else minimum      # small previews while a page is being designed; the build refuses them
    soft = not ui and (stem.endswith("-dark") or stem.startswith("paper-") or out_dir.name == "feature")      # painted walls, night, paper
    if im.width < minimum:
        raise SystemExit(f"{stem} is {im.width}px wide; the site needs at least {minimum}px. Render or capture it again.")
    sizes = [w for w in WIDTHS if w < im.width * 0.92] + [im.width]   # no near-duplicate just under the full size
    for old in out_dir.glob(f"{stem}-[0-9]*.webp"):
        old.unlink()
    for w in sizes:
        h = round(im.height * w / im.width)
        p = out_dir / f"{stem}-{w}.webp"
        one = im if w == im.width else im.resize((w, h), Image.LANCZOS)
        (grain(one) if soft else one).save(p, quality=92 if ui or soft else quality(w), method=6)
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


def write_patch(still, patch, stem, crop, theme):
    """The room behind your chair, faded into the still at its border so no seam shows. It goes over the still on the graphics card."""
    x, y = round(crop[0] * still.width), round(crop[1] * still.height)
    under = still.crop((x, y, x + patch.width, y + patch.height))
    mask = Image.new("L", patch.size, 0)
    mask.paste(255, (24, 24, patch.width - 24, patch.height - (24 if crop[3] < 1 else 0)))
    under.paste(patch, (0, 0), mask.filter(ImageFilter.GaussianBlur(9)))
    (grade(under) if theme == "light" else grain(under, 2.2)).save(room_out / f"{stem}-{theme}.webp", quality=92, method=6)
    manifest[f"room/{stem}-{theme}"] = {"size": list(patch.size), "crop": crop}


room, app, feature = (Path(sys.argv[1]) / d for d in ("room", "app", "feature"))
room_out, app_out, feature_out = ROOT / "room", ROOT / "app", ROOT / "feature"
for d in (room_out, app_out, feature_out):
    d.mkdir(parents=True, exist_ok=True)
only = set(sys.argv[2:])
MANIFEST = ROOT / "pictures.json"                                     # never written by hand
manifest = json.loads(MANIFEST.read_text()) if only else {}
for f in sorted(room.glob("*_light.png")) + sorted(room.glob("*_dark.png")):
    name, theme = f.stem.rsplit("_", 1)
    if only and name not in only:
        continue
    crop = json.loads((room / f"{name}_geo.json").read_text()).get("crop") if "-" in name else None
    if name.endswith("-patch"):
        write_patch(Image.open(room / f"{name[:-6]}_{theme}.png").convert("RGB"), Image.open(f).convert("RGB"), name, crop, theme)
    elif name.endswith("-mine"):
        im = Image.open(f)
        im.save(room_out / f"{name}-{theme}.webp", quality=90, method=6)
        manifest[f"room/{name}-{theme}"] = {"size": list(im.size), "crop": crop}
    else:
        im = Image.open(f).convert("RGB")
        write(grade(im) if theme == "light" else im, room_out, f"{name}-{theme}", 7680 if name == "door" else 5120)
for f in sorted(room.glob("*_geo.npy")):
    if not only or f.stem[:-4] in only:
        manifest[f"room/{f.stem[:-4]}-shape"] = pack(f, room_out)
for f in sorted(app.glob("*_light.png")) + sorted(app.glob("*_dark.png")):
    if not only or f.stem.rsplit("_", 1)[0] in only:
        write(Image.open(f).convert("RGB"), app_out, f.stem.replace("_", "-"), 3840, ui=True)
for f in sorted(feature.glob("*_light.png")) + sorted(feature.glob("*_dark.png")):
    name, theme = f.stem.rsplit("_", 1)
    if not only or name in only:
        im = Image.open(f).convert("RGB")
        im = grade(im) if theme == "light" else im
        write(im, feature_out, f"{name}-{theme}", 3840)
        if theme == "light":                                              # and the picture a shared link shows: WhatsApp wants a small JPEG
            h = round(im.width * 630 / 1200)
            top = round((im.height - h) * 0.45)
            (ROOT / "og").mkdir(exist_ok=True)
            im.crop((0, top, im.width, top + h)).resize((1200, 630), Image.LANCZOS).save(ROOT / "og" / f"{name}.jpg", quality=84, optimize=True, progressive=True)
MANIFEST.write_text(json.dumps(dict(sorted(manifest.items())), indent=1) + "\n", newline="\n")
print(f"{len(manifest)} pictures and shapes listed in {MANIFEST.name}")
