"""Fetches what the feature pictures are made of, into tools/objects/ (about 560 MB, not in git). Run it once.

Objects and cloth: Poly Haven, public domain (CC0). Fonts: Google Fonts, under the Open Font License.
The pegs in the coach picture are as tall as a real recording was loud: the sample student's answer in the "challenge" clip. Needs ffmpeg.
"""
import json
import shutil
import subprocess
import urllib.request
from pathlib import Path

import numpy as np

HERE = Path(__file__).parent
OUT = HERE / "objects"
MODELS = """seadogs_compass magnifying_glass_01 clipboard classic_laptop alarm_clock_01 tea_set_01 book_encyclopedia_set_01 office_notepads
standing_chalkboard_01 modern_arm_chair_01 mid_century_lounge_chair round_wooden_table_01 coffee_table_round_01 SchoolChair_01 GreenChair_01
plastic_monobloc_chair_01 folding_wooden_stool potted_plant_02 stationery_supplies binder_notebook painted_wooden_chair_01 dining_chair_02""".split()
CLOTH = "rough_linen wool_boucle velour_velvet cotton_jersey".split()
FONTS = {"Kalam-Regular": "kalam/Kalam-Regular", "Kalam-Light": "kalam/Kalam-Light", "IBMPlexMono-Regular": "ibmplexmono/IBMPlexMono-Regular", "IBMPlexMono-Medium": "ibmplexmono/IBMPlexMono-Medium",
         "NothingYouCouldDo": "nothingyoucoulddo/NothingYouCouldDo", "Gaegu-Bold": "gaegu/Gaegu-Bold", "AlbertSans": "albertsans/AlbertSans%5Bwght%5D", "Newsreader": "newsreader/Newsreader%5Bopsz,wght%5D", "Newsreader-Italic": "newsreader/Newsreader-Italic%5Bopsz,wght%5D"}


def get(url):
    return urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"}), timeout=600).read()


def save(url, path):
    if not (path.exists() and path.stat().st_size):
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_bytes(get(url))


for m in MODELS:
    b = json.loads(get(f"https://api.polyhaven.com/files/{m}"))["blend"]["2k"]["blend"]
    save(b["url"], OUT / f"models/{m}/{m}.blend")
    for rel, v in b.get("include", {}).items():
        save(v["url"], OUT / f"models/{m}/{rel}")
    print(m, flush=True)
for t in CLOTH:
    f = json.loads(get(f"https://api.polyhaven.com/files/{t}"))
    for k in ("Diffuse", "Rough", "Displacement"):
        save(f[k]["4k"]["jpg"]["url"], OUT / f"tex/{t}/{k}.jpg")
    print(t, flush=True)
for name, path in FONTS.items():
    save(f"https://raw.githubusercontent.com/google/fonts/main/ofl/{path}.ttf", OUT / f"fonts/{name}.ttf")

(OUT / "prints").mkdir(parents=True, exist_ok=True)
for p in (HERE / "report_pages").glob("*.png"):                        # the sample student's real fortnight report, as the app printed it
    shutil.copy(p, OUT / "prints" / p.name)

raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(HERE.parent / "src/assets/video/challenge.mp4"), "-ac", "1", "-ar", "16000", "-f", "s16le", "-"], capture_output=True, check=True).stdout
sound = np.frombuffer(raw, np.int16) / 32768
loud = {k: [float(np.sqrt((c ** 2).mean())) for c in np.array_split(sound[int(a * 16000):int(b * 16000)], n)] for k, a, b, n in (("one", 7.59, 10.15, 34), ("two", 10.51, 13.3, 40), ("three", 22.23, 26.74, 44))}
top = max(max(v) for v in loud.values())
(OUT / "voice.json").write_text(json.dumps({k: [round(x / top, 3) for x in v] for k, v in loud.items()}))
print("done:", OUT)
