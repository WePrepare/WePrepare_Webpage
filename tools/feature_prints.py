"""Everything printed, written or chalked in the feature pictures: the map, the resume, the job page, the code, the cards.

    python tools/feature_prints.py [names]       (needs Playwright with Edge, numpy and contourpy)

Each one is a small web page photographed at high resolution into tools/objects/prints/, where tools/feature_scenes.py
lays it on paper, card, a blackboard or a laptop. Sizes are in millimetres: 1 mm = 4 CSS pixels.

What they say is either the app's own output for the sample student Varun (the stops on the map, the resume line) or
something the app really does, written as a person would (the question beside a line). No company or college is named.
"""
import sys
from pathlib import Path

import numpy as np
from contourpy import contour_generator
from playwright.sync_api import sync_playwright

HERE = Path(__file__).parent / "objects"
OUT = HERE / "prints"
OUT.mkdir(parents=True, exist_ok=True)
F = (HERE / "fonts").as_uri()

CSS = f"""
@font-face{{font-family:Albert;src:url({F}/AlbertSans.ttf);font-weight:100 900}}
@font-face{{font-family:News;src:url({F}/Newsreader.ttf);font-weight:200 800}}
@font-face{{font-family:News;src:url({F}/Newsreader-Italic.ttf);font-weight:200 800;font-style:italic}}
@font-face{{font-family:Plex;src:url({F}/IBMPlexMono-Regular.ttf);font-weight:400}}
@font-face{{font-family:Plex;src:url({F}/IBMPlexMono-Medium.ttf);font-weight:600}}
@font-face{{font-family:Hand;src:url({F}/Kalam-Regular.ttf)}}
@font-face{{font-family:HandLight;src:url({F}/Kalam-Light.ttf)}}
@font-face{{font-family:Pen;src:url({F}/NothingYouCouldDo.ttf)}}
@font-face{{font-family:Chalk;src:url({F}/Gaegu-Bold.ttf)}}
*{{margin:0;padding:0;box-sizing:border-box}}
body{{position:relative;overflow:hidden;font-family:Albert;color:#1c2421;-webkit-font-smoothing:antialiased}}
.abs{{position:absolute}} .red{{color:#b3261e}} .blue{{color:#1f3f8f}}
svg{{position:absolute;inset:0}}
"""
rng = np.random.default_rng(11)


def wob(pts, n=14, amp=1.6, seed=1):
    """A path through pts as a hand would draw it."""
    r = np.random.default_rng(seed)
    out = []
    for (x0, y0), (x1, y1) in zip(pts[:-1], pts[1:]):
        for i in range(n):
            t = i / n
            out.append((x0 + (x1 - x0) * t + r.normal(0, amp), y0 + (y1 - y0) * t + r.normal(0, amp)))
    out.append(pts[-1])
    return smooth(out)


def smooth(p):
    d = f"M{p[0][0]:.1f},{p[0][1]:.1f}"
    for i in range(len(p) - 1):
        p0, p1, p2, p3 = p[max(0, i - 1)], p[i], p[i + 1], p[min(len(p) - 1, i + 2)]
        d += f" C{p1[0] + (p2[0] - p0[0]) / 6:.1f},{p1[1] + (p2[1] - p0[1]) / 6:.1f} {p2[0] - (p3[0] - p1[0]) / 6:.1f},{p2[1] - (p3[1] - p1[1]) / 6:.1f} {p2[0]:.1f},{p2[1]:.1f}"
    return d


def ring(cx, cy, rx, ry, turns=1.12, seed=3, start=-2.2, amp=.03):
    """A pen circle that doesn't quite close."""
    r = np.random.default_rng(seed)
    n = 34
    a = np.linspace(start, start + turns * 2 * np.pi, n)
    k = 1 + np.cumsum(r.normal(0, amp, n)) * .25 + np.linspace(-.02, .05, n)
    return smooth([(cx + rx * k[i] * np.cos(a[i]), cy + ry * k[i] * np.sin(a[i])) for i in range(n)])


# ---------------------------------------------------------------- the map: a goal as a route
def the_map():
    W, H = 1680, 1188
    x, y = np.meshgrid(np.linspace(0, 1, 211), np.linspace(0, 1, 150))
    z = np.zeros_like(x)
    for _ in range(46):
        cx, cy, s, h = rng.uniform(-.1, 1.1), rng.uniform(-.1, 1.1), rng.uniform(.07, .24), rng.uniform(.3, 1) * rng.choice([1, 1, -.6])
        z += h * np.exp(-((x - cx) ** 2 * 2 + (y - cy) ** 2) / (2 * s * s))
    z += 1.6 * np.exp(-((x - .86) ** 2 * 2 + (y - .20) ** 2) / (2 * .16 ** 2))        # the goal is on high ground
    z = (z - z.min()) / (z.max() - z.min())
    g = contour_generator(x * W, y * H, z)
    lines, fills = "", ""
    for i, lv in enumerate(np.linspace(.1, .97, 30)):
        for ln in g.lines(lv):
            if len(ln) > 8:
                lines += f'<path d="{smooth([tuple(p) for p in ln[::2]] + [tuple(ln[-1])])}" stroke-width="{2.6 if i % 5 == 0 else 1.2}"/>'
    for lv, c in ((.52, "#e9d9ae"), (.68, "#e2c88f"), (.82, "#d9b673")):
        for poly, off in zip(*g.filled(lv, 2)):
            fills += "".join(f'<path d="M{" L".join(f"{a:.0f},{b:.0f}" for a, b in poly[off[k]:off[k + 1]][::2])}Z" fill="{c}"/>' for k in range(len(off) - 1))
    stops = [(168, 1010, "You are here", "start"), (338, 800, "Relational model", "done"), (590, 866, "SQL queries", "done"), (760, 734, "Transactions", "done"),
             (980, 800, "HTTP and REST", "next"), (1130, 630, "API design", "open"), (930, 520, "Caching", "open"), (1010, 330, "Authentication", "open"), (1240, 420, "Scalability", "open"), (1370, 214, "Backend Developer", "goal")]
    side = [(250, 560, "Arrays", "done"), (440, 470, "Hashing", "next"), (680, 520, "Two pointers", "open")]
    pts = [(a, b) for a, b, *_ in stops]
    cut = 4
    route = f'<path d="{smooth(pts[:cut + 1])}" stroke="#b3261e" stroke-width="11" fill="none" stroke-linecap="round"/><path d="{smooth(pts[cut:])}" stroke="#b3261e" stroke-width="9" stroke-dasharray="2 24" fill="none" stroke-linecap="round"/>'
    sp = [(168, 1010)] + [(150, 760)] + [(a, b) for a, b, *_ in side] + [(930, 520)]
    route += f'<path d="{smooth(sp)}" stroke="#1f5c4a" stroke-width="8" stroke-dasharray="2 20" fill="none" stroke-linecap="round"/>'
    marks, words = "", ""
    place = {"You are here": (34, 6), "Relational model": (-40, -88), "SQL queries": (-100, 32), "Transactions": (-150, -88), "HTTP and REST": (-40, 34), "API design": (36, -24), "Caching": (-64, 32), "Authentication": (-330, -30), "Scalability": (34, 4), "Arrays": (-40, -86), "Hashing": (-60, -88), "Two pointers": (-110, -88)}
    for a, b, name, kind in stops + side:
        col = "#1f5c4a" if (a, b, name, kind) in side else "#b3261e"
        if kind == "goal":
            marks += f'<path d="M{a},{b} v-104" stroke="#1c2421" stroke-width="9" stroke-linecap="round"/><path d="M{a + 4},{b - 102} l92,26 l-92,30z" fill="#b3261e"/><circle cx="{a}" cy="{b}" r="15" fill="#1c2421"/>'
            words += f'<div class="abs halo" style="left:{a - 300}px;top:{b + 22}px;font-size:60px;font-weight:700;letter-spacing:-.02em;white-space:nowrap">{name}</div><div class="abs halo" style="left:{a - 298}px;top:{b + 90}px;font-size:40px;font-weight:500;white-space:nowrap">by 1 March 2027</div>'
            continue
        r = 22 if kind != "start" else 26
        marks += f'<circle cx="{a}" cy="{b}" r="{r}" fill="{col if kind == "done" else "#fff8e6"}" stroke="{col}" stroke-width="9"/>' + (f'<path d="M{a - 10},{b + 1} l7,8 l14,-17" stroke="#fff8e6" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>' if kind == "done" else f'<circle cx="{a}" cy="{b}" r="8" fill="{col}"/>' if kind in ("start", "next") else "")
        dx, dy = place[name]
        words += f'<div class="abs halo" style="left:{a + dx}px;top:{b + dy}px;font-size:{46 if kind != "open" else 43}px;font-weight:{650 if kind in ("done", "start", "next") else 500};white-space:nowrap">{name}</div>'
    grid = "".join(f'<path d="M{i},0 V{H}" /><path d="M0,{i} H{W}"/>' for i in range(140, W, 140))
    river = smooth([(-20, 250), (180, 300), (330, 220), (520, 250), (690, 150), (760, -20)])
    return W, H, f"""<style>body{{background:#eedba9}} .halo{{text-shadow:{",".join(f"{np.cos(t) * 5:.1f}px {np.sin(t) * 5:.1f}px 2px #eedba9" for t in np.linspace(0, 6.28, 14))}}}</style>
<svg width="{W}" height="{H}">{fills}<g stroke="#b98a3f" fill="none" opacity=".62">{lines}</g><g stroke="#4e7f86" opacity=".25" stroke-width="1.6">{grid}</g><path d="{river}" stroke="#8db9bd" stroke-width="24" fill="none"/>
<rect x="26" y="26" width="{W - 52}" height="{H - 52}" fill="none" stroke="#1c2421" stroke-width="4"/><rect x="38" y="38" width="{W - 76}" height="{H - 76}" fill="none" stroke="#1c2421" stroke-width="1.6"/>{route}{marks}</svg>{words}
<div class="abs" style="right:66px;bottom:66px;width:452px;background:#eedba9;border:3px solid #1c2421;padding:24px 28px 26px;font-size:34px;line-height:1.45;font-weight:500"><svg width="452" height="210" style="inset:auto"><circle cx="20" cy="27" r="14" fill="#b3261e"/><circle cx="20" cy="77" r="12" fill="#fff8e6" stroke="#b3261e" stroke-width="6"/></svg><p style="padding-left:52px">Shown in an answer</p><p style="padding-left:52px">Still to show</p><p>14 hours a week</p></div>"""


# ---------------------------------------------------------------- the resume, with one line questioned
def resume():
    W, H = 840, 1188
    li = lambda t: f'<li style="margin-bottom:11px">{t}</li>'
    under = lambda w, k: f'<svg width="{w}" height="8"><path d="{wob([(0, 3), (w / 2, 5), (w, 2)], amp=.8, n=9, seed=k)}" stroke="#b3261e" stroke-width="5" fill="none" stroke-linecap="round"/></svg>'
    return W, H, f"""<style>body{{background:#fbfaf5;padding:74px 78px;font-size:21px;line-height:1.42}} h1{{font-size:56px;font-weight:600;letter-spacing:-.02em;line-height:1}} h2{{font-size:18px;letter-spacing:.14em;text-transform:uppercase;margin:34px 0 12px;padding-bottom:7px;border-bottom:2px solid #1c2421;font-weight:650}} ul{{padding-left:24px}} b{{font-weight:650}} .u{{position:relative;white-space:nowrap}} .u svg{{inset:auto;left:0;bottom:-9px;overflow:visible}}</style>
<h1>Varun</h1><p style="margin-top:12px;color:#4b5652">Final-year student, computer science</p>
<h2>Skills</h2><p>Java, Spring Boot, PostgreSQL, Redis, Git, Linux</p>
<h2>Projects</h2><p style="font-size:24px"><b>Canteen ordering service</b></p>
<ul style="margin-top:10px;font-size:24px;line-height:1.5">{li("REST API in Spring Boot for orders and menus")}{li("Deployed with Docker")}{li(f'<span class="u">Redis caching: API response time fell{under(400, 2)}</span><br><span class="u">from 800&nbsp;ms to 200&nbsp;ms{under(262, 3)}</span>')}</ul>
<div style="height:176px;position:relative"><svg width="684" height="176" style="overflow:visible"><g stroke="#b3261e" stroke-width="5" fill="none" stroke-linecap="round"><path d="{wob([(560, 4), (548, -44), (446, -62)], amp=.6, n=7, seed=5)}"/><path d="{wob([(470, -82), (444, -62), (466, -42)], amp=.3, n=5, seed=6)}"/></g></svg><div class="abs red" style="left:380px;top:14px;font:54px/1.05 Hand;transform:rotate(-2.2deg);white-space:nowrap">How did you<br>measure this?</div></div><p style="font-size:24px"><b>Lecture notes search</b></p><ul style="margin-top:10px;font-size:24px;line-height:1.5">{li("Full-text search over scanned notes")}{li("Used by my class before the exams")}</ul>
<h2>Education</h2><p>B.Tech, Computer Science, 2027</p>
<h2>Activities</h2><p>Ran the coding club’s weekly problem evening</p>"""


# ---------------------------------------------------------------- the jobs page, with one advertisement circled
LOREM = ["Office assistant wanted for a busy dental clinic. Evening hours. Must be patient on the telephone.", "Piano lessons at home, beginners welcome. Two mornings a week. References on request.", "Night watchman for a paper warehouse. Own torch an advantage.",
         "Draughtsman required for a firm of architects. Neat lettering essential.", "Experienced baker. Early start. Apply in person after ten.", "Part-time librarian for a school. Quiet manner, good memory.",
         "Photographer’s assistant for weddings. Must be free at weekends.", "Accounts clerk, two years’ experience. Tally preferred.", "Tailor for a theatre company. Short notice, long nights.", "Receptionist for a guest house near the station.",
         "Driver with own vehicle for a flower market. Four in the morning.", "Proofreader for a monthly magazine. Commas matter here."]


def posting():
    W, H = 1520, 1120
    ad = lambda t, i: f'<p style="margin-bottom:15px"><b>{t.split()[0].upper()} {t.split()[1].upper()}</b> {" ".join(t.split()[2:])}</p>'
    col = lambda k: "".join(ad(LOREM[(k + i) % len(LOREM)], i) for i in range(13))
    return W, H, f"""<style>body{{background:#e9e3d3;font:21px/1.34 News;color:#23241f}} .c{{position:absolute;top:196px;bottom:0;width:288px;overflow:hidden;text-align:justify;hyphens:auto}} .c+.c{{border-left:1.5px solid #77735f;padding-left:20px;width:308px}}</style>
<div class="abs" style="left:52px;right:52px;top:34px;font:500 92px/1 News;letter-spacing:-.02em;text-align:center">Situations Vacant</div><div class="abs" style="left:52px;right:52px;top:140px;border-top:5px solid #23241f;border-bottom:1.5px solid #23241f;height:40px;font-size:22px;display:flex;justify-content:space-between;align-items:center;padding:3px 4px 0"><span>Appointments</span><span>Page 14</span></div>
<div class="c" style="left:52px">{col(0)}</div><div class="c" style="left:1168px">{col(5)}</div>
<div class="abs" style="left:388px;top:206px;width:744px;height:690px;border:4px solid #23241f;background:#f0ebdd;padding:36px 44px;font-family:Albert"><p style="font-size:74px;font-weight:750;letter-spacing:-.03em;line-height:1">Backend Engineer</p><p style="font-size:30px;margin-top:14px">Freshers may apply</p><p style="font-size:32px;font-weight:700;margin:34px 0 8px">You should know</p><ul style="list-style:none;font-size:42px;line-height:1.85;font-weight:500"><li>SQL and transactions</li><li>REST APIs</li><li>Caching with Redis</li><li>Explaining your choices</li></ul></div>
<div class="c" style="left:388px;top:922px;width:350px;border:0;padding:0">{col(3)}</div><div class="c" style="left:762px;top:922px;width:370px">{col(8)}</div>
<svg width="{W}" height="{H}"><g fill="none" stroke-linecap="round"><path d="{ring(760, 552, 470, 408, seed=8, amp=.012)}" stroke="#b3261e" stroke-width="10"/>
<g stroke="#1f3f8f" stroke-width="9" stroke-linejoin="round"><path d="{wob([(906, 478), (926, 502), (972, 440)], n=4, amp=.8)}"/><path d="{wob([(906, 556), (926, 580), (972, 518)], n=4, amp=.8, seed=9)}"/></g></g></svg>
<div class="abs" style="left:882px;top:596px;font:50px/1 Hand;color:#b3261e;transform:rotate(-3deg);white-space:nowrap">not yet</div><div class="abs" style="left:938px;top:676px;font:50px/1 Hand;color:#b3261e;transform:rotate(-2deg);white-space:nowrap">ask me!</div>"""


# ---------------------------------------------------------------- code on listing paper, with a question at one line
def code():
    W, H = 1500, 1120
    src = ["def get_menu(canteen_id):", "    key = f\"menu:{canteen_id}\"", "    cached = redis.get(key)", "    if cached:", "        return json.loads(cached)", "", "    try:", "        menu = db.fetch_menu(canteen_id)", "    except:", "        return None", "", "    redis.setex(key, 30, json.dumps(menu))", "    return menu", "", "", "def place_order(student, items):", "    total = sum(i.price for i in items)", "    if total > student.balance:"]
    lh = 60
    bars = "".join(f'<div class="abs" style="left:78px;right:78px;top:{i * lh * 2 + 16}px;height:{lh}px;background:#d6e6d4"></div>' for i in range(10))
    holes = "".join(f'<circle cx="{x}" cy="{30 + i * 62}" r="13" fill="#33403b"/>' for x in (38, W - 38) for i in range(19))
    rows = "".join(f'<div class="abs" style="left:108px;top:{i * lh + 16}px;font:600 36px/{lh}px Plex;white-space:pre"><span style="color:#8a978f;display:inline-block;width:78px">{i + 21}</span>{t}</div>' for i, t in enumerate(src))
    y1, y2 = 11 * lh + 16 + lh / 2, 8 * lh + 16 + lh / 2
    return W, H, f"""<style>body{{background:#f7f6ee;color:#27302c}}</style>{bars}{rows}<svg width="{W}" height="{H}"><path d="M78,0 V{H} M{W - 78},0 V{H}" stroke="#b9c4b8" stroke-width="2" stroke-dasharray="5 7"/>{holes}<g fill="none" stroke="#b3261e" stroke-linecap="round" stroke-width="7"><path d="{ring(664, y1, 37, 34, seed=5, amp=.02)}"/><path d="{ring(350, y2, 100, 35, seed=12, amp=.02)}"/></g></svg>"""


def note(text, rot=0, size=58, bg="#f6dd6a"):
    return lambda: (304, 304, f"""<style>body{{background:linear-gradient(168deg,{bg} 55%,color-mix(in srgb,{bg},#7a4a10 14%));display:grid;place-items:center;text-align:center}}</style><p style="font:{size}px/1.12 Hand;color:#20304f;transform:rotate({rot}deg)">{text}</p>""")


# ---------------------------------------------------------------- five true stories on index cards
def card(title, lines, mark=""):
    def f():
        W, H = 508, 304
        rules = "".join(f'<path d="M0,{94 + i * 42} H{W}" stroke="#a9c3cf" stroke-width="1.8"/>' for i in range(5))
        body = "".join(f'<div class="abs" style="left:26px;top:{98 + i * 42}px;font:32px/42px HandLight;color:#1f3f8f;white-space:nowrap">{t}</div>' for i, t in enumerate(lines))
        return W, H, f"""<style>body{{background:#fbf8ee}}</style><svg width="{W}" height="{H}"><path d="M0,68 H{W}" stroke="#d98b86" stroke-width="3"/>{rules}</svg><div class="abs" style="left:24px;top:14px;font:38px/52px Hand;color:#1c2421;white-space:nowrap">{title}</div>{body}{mark}"""
    return f


# ---------------------------------------------------------------- the discussion: a topic card, and a name on each side
def topic():
    W, H = 840, 594
    return W, H, """<style>body{background:#fbf8ee;display:grid;place-items:center;text-align:center;padding:40px}</style><div><p style="font-size:36px;color:#4b5652;margin-bottom:26px">Today’s topic</p><p style="font:500 82px/1.06 News;letter-spacing:-.02em">Will AI create more jobs than it takes?</p></div>"""


def name(who, mine=False):
    return lambda: (800, 300, f"""<style>body{{background:{"#f6dd6a" if mine else "#fbf8ee"};display:grid;place-items:center}}</style><p style="font:500 {136 if len(who) < 8 else 124}px/1 News;letter-spacing:-.01em;padding-bottom:10px">{who}</p>""")


# ---------------------------------------------------------------- the blackboard for a viva
def board():
    W, H = 1200, 1700
    c = "#f3f1e6"
    node = lambda x, y, t, sq: (f'<path d="{wob([(x - 88, y - 74), (x + 88, y - 76), (x + 90, y + 74), (x - 88, y + 76), (x - 88, y - 78)], amp=1.4, n=9, seed=int(x + y))}"/>' if sq else f'<path d="{ring(x, y, 92, 88, seed=int(x + y), amp=.012)}"/>')
    arrow = lambda a, b, s: f'<path d="{wob([a, b], amp=1.5, n=12, seed=s)}"/>' + "".join(f'<path d="{wob([b, (b[0] - 42 * np.cos(np.arctan2(b[1] - a[1], b[0] - a[0]) + k), b[1] - 42 * np.sin(np.arctan2(b[1] - a[1], b[0] - a[0]) + k))], amp=.8, n=4, seed=s + 1)}"/>' for k in (.48, -.48))
    t = lambda x, y, s, z=92: f'<text x="{x}" y="{y}" font-family="Chalk" font-size="{z}" text-anchor="middle" fill="{c}" stroke="none">{s}</text>'
    P1, P2, R1, R2 = (300, 560), (900, 1010), (900, 560), (300, 1010)
    return W, H, f"""<style>html,body{{background:transparent}} text{{filter:url(#r)}}</style><svg width="{W}" height="{H}"><defs><filter id="r" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".11" numOctaves="3" seed="4" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="5" result="d"/><feTurbulence type="fractalNoise" baseFrequency=".62" numOctaves="2" seed="9"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -5.2 3.7" result="m"/><feComposite in="d" in2="m" operator="in"/></filter></defs>
<g filter="url(#r)" fill="none" stroke="{c}" stroke-width="13" stroke-linecap="round" stroke-linejoin="round">{node(*P1, "", 0)}{node(*P2, "", 0)}{node(*R1, "", 1)}{node(*R2, "", 1)}{arrow((402, 558), (800, 560), 3)}{arrow((900, 646), (902, 908), 5)}{arrow((798, 1010), (404, 1012), 7)}{arrow((300, 926), (298, 660), 9)}<path d="{wob([(250, 268), (600, 258), (960, 270)], amp=1.5, n=10)}"/></g>
{t(600, 226, "Is this a deadlock?", 136)}{t(300, 594, "P1")}{t(900, 1044, "P2")}{t(900, 594, "R1")}{t(300, 1044, "R2")}{t(600, 1290, "Explain it.", 150)}{t(600, 1430, "(your slides, page 14)", 72)}</svg>"""


# ---------------------------------------------------------------- the laptop: code, and a question about one line of it
def laptop():
    W, H = 1600, 1120
    kw = lambda s: f'<i style="color:#8fd6b4;font-style:normal">{s}</i>'
    src = [f"{kw('def')} longest_run(nums):", f"    best = 0", f"    seen = set(nums)", f"    {kw('for')} n {kw('in')} seen:", f"        {kw('if')} n - 1 {kw('not in')} seen:", f"            end = n", f"            {kw('while')} end + 1 {kw('in')} seen:", f"                end += 1", f"            best = max(best, end - n + 1)", f"    {kw('return')} best"]
    rows = "".join(f'<div style="display:flex;height:66px;align-items:center;{"background:#31463d;box-shadow:inset 10px 0 #8fd6b4;" if i == 6 else ""}"><span style="flex:none;width:104px;text-align:right;padding-right:34px;color:#6d7d76">{i + 1}</span><span style="white-space:pre">{t}</span></div>' for i, t in enumerate(src))
    return W, H, f"""<style>body{{background:#16201c;color:#e6ece8;font:600 43px/1 Plex}}</style><div style="height:84px;background:#0f1714;display:flex;align-items:center;padding:0 44px;font:500 32px Albert;color:#aebbb5"><span>longest_run.py</span><span style="margin-left:auto">4 of 5 tests pass</span></div><div style="padding-top:22px">{rows}</div>
<div class="abs" style="left:44px;right:44px;bottom:40px;background:#f4f1e6;color:#1c2421;border-radius:22px;padding:34px 44px 38px"><p style="font:600 30px Albert;color:#4b5652;margin-bottom:12px">The interviewer</p><p style="font:italic 500 66px/1.08 News;letter-spacing:-.01em">What makes the loop on line 7 stop?</p></div>"""


# ---------------------------------------------------------------- the answer sheet
def answers():
    W, H = 840, 1188
    pick = [1, 3, 0, 2, 2, None, 1, 0, 3, 1, None, None, None, None, None, None]
    def row(i, base):
        a = pick[i] if base == 1 and i < len(pick) else None
        o = "".join(f'<span style="width:38px;height:38px;border:2.6px solid #b4574a;border-radius:50%;display:grid;place-items:center;font-size:20px;color:#b4574a;{"background:radial-gradient(circle at 45% 45%,#2b2d30 62%,#55585c);border-color:#2b2d30;color:transparent" if k == a else ""}">{"ABCD"[k]}</span>' for k in range(4))
        return f'<div style="display:flex;gap:15px;align-items:center;height:56px"><span style="width:42px;font-size:26px;font-weight:600;text-align:right;margin-right:8px">{base + i}</span>{o}</div>'
    cols = "".join(f'<div style="padding:8px 14px;{"background:#f7e6df;" if c % 2 == 0 else ""}">{"".join(row(i, c * 16 + 1) for i in range(16))}</div>' for c in range(2))
    return W, H, f"""<style>body{{background:#fdfaf3;color:#7c382d;padding:56px 60px}}</style><div style="display:flex;justify-content:space-between;align-items:flex-end;border-bottom:4px solid #b4574a;padding-bottom:18px;margin-bottom:24px"><p style="font-size:54px;font-weight:700;letter-spacing:-.02em;line-height:1">Answer sheet</p><p style="font-size:26px">Quantitative · 20 minutes</p></div><div style="display:grid;grid-template-columns:1fr 1fr;gap:24px">{cols}</div>"""


# ---------------------------------------------------------------- the notes: a real one (data/story.mjs), with the sentence it is about marked
def notes():
    W, H = 1188, 840
    return W, H, """<style>body{background:#fdfbf4;padding:64px 76px;font-size:31px;line-height:1.36} h1{font:650 30px/1 Albert;letter-spacing:.02em;color:#1f5c49;padding-bottom:20px;border-bottom:3px solid #1c2421} .q{font-size:29px;color:#4b5652;margin:24px 0 30px} h2{font:650 27px/1 Albert;color:#b3261e;margin-bottom:14px} mark{display:inline-block;line-height:1.02;margin-bottom:.1em} .s{font:italic 500 80px/1.14 News;letter-spacing:-.02em;margin:6px 0 34px} mark{background:linear-gradient(101deg,rgba(140,232,170,.2) 1%,rgba(140,232,170,.95) 3%,rgba(150,236,178,.85) 60%,rgba(140,232,170,.95) 97%,rgba(140,232,170,.2));padding:.02em .16em;margin-left:-.12em;-webkit-box-decoration-break:clone;color:inherit}</style>
<h1>Notes on question 3</h1><p class="q">Two keys hash to the same bucket. How can a hash map handle that, and what does it cost?</p>
<h2>You said</h2><p class="s"><mark>“the second one just</mark><br><mark>overwrites the first one”</mark></p>
<h2 style="color:#1f5c49">The fix</h2><p style="font-size:36px;line-height:1.34">A hash map never overwrites on a collision. It keeps both: in a list at that bucket, or by finding another slot.</p>"""


# ---------------------------------------------------------------- the mentor's three steps
def steps():
    W, H = 560, 792
    rules = "".join(f'<path d="M0,{150 + i * 62} H{W}" stroke="#a9c3cf" stroke-width="1.8"/>' for i in range(11))
    w = lambda y, t, c="#16306f", z=49: f'<div class="abs" style="left:74px;top:{y}px;font:{z}px/62px Hand;color:{c};white-space:nowrap">{t}</div>'
    return W, H, f"""<style>body{{background:#fbf8ee}}</style><svg width="{W}" height="{H}"><path d="M54,0 V{H}" stroke="#d98b86" stroke-width="2.4"/>{rules}</svg>{w(78, "Before next time", "#1c2421", 52)}{w(202, "1. Say the cost first.")}{w(326, "2. Draw the buckets,")}{w(388, "&nbsp;&nbsp;&nbsp; then explain them.")}{w(512, "3. Try the same")}{w(574, "&nbsp;&nbsp;&nbsp; question again.")}"""


# ---------------------------------------------------------------- what it remembers: cards for a board
def pin(title, said, state):
    col, word = {"ok": ("#1f5c4a", "held up"), "weak": ("#b3261e", "ask again"), "new": ("#6a726e", "not asked yet")}[state]
    return lambda: (480, 330, f"""<style>body{{background:#fbf8ee;padding:34px 36px}}</style><p style="font-size:{52 if len(title) < 13 else 45}px;font-weight:700;letter-spacing:-.025em;line-height:1">{title}</p><p style="font:italic 33px/1.22 News;margin-top:20px;color:#3a443f">{said}</p><p class="abs" style="left:36px;bottom:28px;font-size:30px;font-weight:650;color:{col}"><span style="display:inline-block;width:22px;height:22px;border-radius:50%;margin-right:13px;{"background:" + col if state != "new" else "border:4px solid " + col}"></span>{word}</p>""")


# ---------------------------------------------------------------- the notice on the door, and the little flags on the waveform
def notice():
    return 1188, 840, """<style>body{background:#fdfaf3;display:grid;place-items:center;text-align:center;padding:60px}</style><div><p style="font-size:132px;font-weight:700;letter-spacing:-.03em;line-height:1">Interviews in progress</p><p style="font-size:62px;margin-top:44px">Please wait to be called</p></div>"""


def flag(text, red=False):
    return lambda: (max(250, 60 + 34 * len(text)), 130, f"""<style>body{{background:{"#2b2420" if red else "#fbf8ee"};display:grid;place-items:center}}</style><p style="font:600 70px/1 Albert;letter-spacing:-.02em;color:{"#fff8ee" if red else "#1c2421"};white-space:nowrap">{text}</p>""")


tick = '<div class="abs red" style="right:22px;top:232px;font:40px/1 Hand;transform:rotate(-5deg)">%s</div>'
PRINTS = {
    "map": (the_map, 3.4), "resume": (resume, 5), "posting": (posting, 3.6), "code": (code, 3.4),
    "why30": (note("Why 30<br>seconds?", -3, 64), 5), "whynone": (note("Which error<br>did you<br>expect?", -2, 50, "#f3b8a4"), 5),
    "aloud": (note("Think<br>aloud", -3, 76), 4), "card1": (card("The night the server fell", ["Two hours before the demo.", "I rolled back, then told everyone."], tick % "what did YOU do?"), 6), "card2": (card("The quiet teammate", ["I asked to meet, not to complain.", "We divided the work again."]), 6),
    "card3": (card("The deadline I missed", ["I said yes to three things.", "What I do now: ask which is first."]), 6), "card4": (card("Why this job", ["I like finding out why it’s slow."]), 6), "card5": (card("The time I was wrong", ["About the database. Out loud."]), 6),
    "topic": (topic, 4), "you": (name("You", True), 4), "bhavana": (name("Bhavana"), 4), "dev": (name("Dev"), 4), "farhan": (name("Farhan"), 4), "arjun": (name("Arjun"), 4),
    "board": (board, 2.6), "laptop": (laptop, 2.6), "answers": (answers, 4.4), "notes": (notes, 4.2), "steps": (steps, 5), "notice": (notice, 3), "pause": (flag("2.1 s pause", True), 5), "um": (flag("um", False), 5), "start": (flag("the answer", False), 5),
    "p_collision": (pin("Hash collisions", "“the second one just overwrites the first one”", "weak"), 4), "p_hash": (pin("Hash maps", "“a key goes in, a bucket number comes out”", "ok"), 4), "p_arrays": (pin("Arrays", "“the index is just an offset”", "ok"), 4),
    "p_lists": (pin("Linked lists", "“each node knows the next one”", "ok"), 4), "p_trees": (pin("Balanced trees", "", "new"), 4), "p_load": (pin("Load factor", "", "new"), 4), "p_index": (pin("Database indexes", "“it’s a sorted copy of the column”", "ok"), 4), "p_cache": (pin("Caching", "“until the menu changes”", "weak"), 4), "p_bigo": (pin("Big O", "“how it grows, not how long it takes”", "ok"), 4),
}

if __name__ == "__main__":
    only = sys.argv[1:] or list(PRINTS)
    with sync_playwright() as p:
        b = p.chromium.launch(channel="msedge")
        for k in only:
            make, scale = PRINTS[k]
            w, h, html = make()
            page = b.new_page(viewport={"width": w, "height": h}, device_scale_factor=scale)
            f = OUT / f"{k}.html"                                  # a file, so that the fonts beside it may load
            f.write_text(f'<!doctype html><meta charset="utf-8"><style>{CSS} body{{width:{w}px;height:{h}px}}</style>{html}', encoding="utf8")
            page.goto(f.as_uri())
            page.evaluate("document.fonts.ready")
            page.wait_for_timeout(150)
            page.screenshot(path=str(OUT / f"{k}.png"), omit_background=True)
            page.close()
            f.unlink()
            print(k, round(w * scale), "x", round(h * scale), flush=True)
        b.close()
