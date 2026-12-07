"""Turn the rendered room into web pictures.   python tools/walk.py <folder of rendered frames>

The room is a Blender scene (tools/room_scene.py): one camera walk, rendered in the morning and at night.
Frame 000 is the view from the panel's side; 001 to 031 are the walk. Once a theme's walk is complete, ffmpeg
makes one in-between frame for every gap, so the site plays 61. Until then the gaps are simply left out.
"""
import subprocess
import sys
import tempfile
from pathlib import Path

from PIL import Image

raw, out = Path(sys.argv[1]), Path(__file__).parents[1] / "src/assets/walk"
out.mkdir(parents=True, exist_ok=True)
N = 31
for theme in ("light", "dark"):
    have = {int(f.stem.split("_")[1]): f for f in sorted(raw.glob(f"{theme}_*.jpg"))}
    if 0 in have:
        Image.open(have.pop(0)).convert("RGB").save(out / f"panel-{theme}.webp", quality=80, method=6)
    for n, name in ((1, "still-door"), (14, "still-table"), (22, "still-seat")):
        if n in have:
            Image.open(have[n]).convert("RGB").save(out / f"{name}-{theme}.webp", quality=82, method=6)
    frames = {(n - 1) * 2: Image.open(f).convert("RGB").resize((1440, 810), Image.LANCZOS) for n, f in have.items()}
    if len(have) == N:
        with tempfile.TemporaryDirectory() as t:
            for i, im in frames.items():
                im.save(f"{t}/a{i // 2:03d}.png")
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-framerate", "12", "-i", f"{t}/a%03d.png", "-vf", "minterpolate=fps=24:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1:scd=none", f"{t}/b%03d.png"], check=True)
            for i in range(1, 2 * N - 2, 2):
                f = Path(f"{t}/b{i + 1:03d}.png")
                if f.exists():
                    frames[i] = Image.open(f).convert("RGB").copy()
        for i in range(1, 2 * N - 2, 2):   # ffmpeg can drop the last in-between: blend its neighbours
            if i not in frames:
                frames[i] = Image.blend(frames[i - 1], frames[i + 1], 0.5)
    size = 0
    for i, im in sorted(frames.items()):
        for s, w, q in (("l", 1440, 72), ("s", 900, 64)):
            p = out / f"{theme}-{s}-{i:02d}.webp"
            (im if w == 1440 else im.resize((w, round(w * 9 / 16)), Image.LANCZOS)).save(p, quality=q, method=5)
            size += p.stat().st_size if s == "l" else 0
    print(theme, len(have), "rendered,", len(frames), "frames,", f"{size / 1e6:.1f} MB")
