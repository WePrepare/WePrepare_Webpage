"""Fetch the room's furniture, floor, wall and sky from Poly Haven (all CC0, public domain) into tools/room/."""
import json, urllib.request, os, sys
os.makedirs(os.path.join(os.path.dirname(os.path.abspath(__file__)),"room"),exist_ok=True); os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)),"room"))
H={"User-Agent":"Mozilla/5.0"}
def j(u): return json.load(urllib.request.urlopen(urllib.request.Request(u,headers=H),timeout=60))
def dl(u,p):
    if os.path.exists(p) and os.path.getsize(p)>0: return
    os.makedirs(os.path.dirname(p),exist_ok=True); open(p,"wb").write(urllib.request.urlopen(urllib.request.Request(u,headers=H),timeout=300).read())
models="dining_chair_02 painted_wooden_chair_01 WoodenTable_01 wall_clock binder_notebook stationery_supplies".split()
for m in models:
    f=j(f"https://api.polyhaven.com/files/{m}"); res="2k" if "2k" in f["blend"] else list(f["blend"])[0]; b=f["blend"][res]["blend"]
    dl(b["url"],f"models/{m}/{m}.blend")
    for rel,v in b.get("include",{}).items(): dl(v["url"],f"models/{m}/{rel}")
    print(m,res,"ok",flush=True)
for t,res in (("herringbone_parquet","2k"),("painted_plaster_wall","2k"),("dark_wood","2k")):
    try:
        f=j(f"https://api.polyhaven.com/files/{t}")
        for k in ("Diffuse","Rough","nor_gl","Displacement"):
            if k in f: dl(f[k][res]["jpg"]["url"],f"tex/{t}/{k}.jpg")
        print(t,"ok",flush=True)
    except Exception as e: print(t,"no",e,flush=True)
for h in ("kiara_1_dawn",):
    try: f=j(f"https://api.polyhaven.com/files/{h}"); dl(f["hdri"]["2k"]["hdr"]["url"],f"hdri/{h}.hdr"); print(h,"ok",flush=True)
    except Exception as e: print(h,"no",e,flush=True)
