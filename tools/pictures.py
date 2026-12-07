"""Light and dark versions of every app screen on the site.

    python tools/pictures.py <folder with the raw captures>

Screens are real captures of the app, taken once in each of its themes and cropped here to the same box.
The room is made separately (tools/room_scene.py, then tools/walk.py).
"""
import sys
from pathlib import Path

from PIL import Image

RAW, OUT = Path(sys.argv[1]), Path(__file__).parents[1] / "src/assets/img"

# name: (light file, dark file, crop box in capture pixels)
SCREENS = {
    "room": ("room_light.png", "room_dark.png", (70, 0, 2210, 1110)),
    "note": ("note_light.png", "note_dark.png", (0, 580, 1472, 1290)),
    "graph": ("graph_light.png", "graph_dark.png", (690, 1240, 2000, 2180)),
}
for name, (light, dark, box) in SCREENS.items():
    for theme, f in (("light", light), ("dark", dark)):
        im = Image.open(RAW / f).convert("RGB").crop(box)
        im.save(OUT / f"{name}-{theme}.webp", quality=88, method=6)
        print(name, theme, im.size, (OUT / f"{name}-{theme}.webp").stat().st_size // 1024, "KB")
