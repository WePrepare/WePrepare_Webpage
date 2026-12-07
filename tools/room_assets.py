"""Fetch the room's 4K furniture, floor and wall from Poly Haven (all CC0, public domain) into tools/room/.
The smaller pieces (clock, notebooks, pen) and the morning sky come from tools/room_assets_2k.py."""
import json, urllib.request, os
os.makedirs(os.path.join(os.path.dirname(os.path.abspath(__file__)),"room"),exist_ok=True); os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)),"room"))
H={"User-Agent":"Mozilla/5.0"}
def j(u): return json.load(urllib.request.urlopen(urllib.request.Request(u,headers=H),timeout=60))
def dl(u,p):
    if os.path.exists(p) and os.path.getsize(p)>0: return
    os.makedirs(os.path.dirname(p),exist_ok=True); open(p,"wb").write(urllib.request.urlopen(urllib.request.Request(u,headers=H),timeout=600).read())
for m in ("WoodenTable_01","dining_chair_02","painted_wooden_chair_01"):
    b=j(f"https://api.polyhaven.com/files/{m}")["blend"]["4k"]["blend"]; dl(b["url"],f"models4k/{m}/{m}.blend")
    for rel,v in b.get("include",{}).items(): dl(v["url"],f"models4k/{m}/{rel}")
    print(m,"4k ok",flush=True)
for t in ("herringbone_parquet","painted_plaster_wall","dark_wood"):
    f=j(f"https://api.polyhaven.com/files/{t}")
    for k in ("Diffuse","Rough","Displacement"):
        if k in f: dl(f[k]["4k"]["jpg"]["url"],f"tex4k/{t}/{k}.jpg")
    print(t,"4k ok",flush=True)
