// node tools/smooth.mjs [light|dark] [url] [scale]
// Scrolls a page from top to bottom with a mouse wheel, the way a person does, and times every frame.
// 16.7 ms is 60 frames a second. Run it plugged in, with nothing heavy open, on the weakest laptop you have.
// It uses the computer's real graphics card, through Edge or Chrome.
import { spawn } from "node:child_process";
import { existsSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const theme = process.argv[2] ?? "light", url = process.argv[3] ?? "http://localhost:4180/", scale = Number(process.argv[4] ?? 2);
const exe = [
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", "C:/Program Files/Microsoft/Edge/Application/msedge.exe",
  "C:/Program Files/Google/Chrome/Application/chrome.exe", "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/usr/bin/google-chrome",
].find(existsSync);
if (!exe) { console.error("Needs Edge or Chrome."); process.exit(1); }
const wait = (ms) => new Promise((r) => setTimeout(r, ms)), port = 9400 + (process.pid % 400);
const browser = spawn(exe, ["--headless=new", "--window-size=1600,1000", `--remote-debugging-port=${port}`, "--no-first-run", "--hide-scrollbars", `--user-data-dir=${mkdtempSync(join(tmpdir(), "smooth-"))}`, "about:blank"], { stdio: "ignore" });
let tab;
for (let i = 0; i < 80 && !tab; i++) { await wait(250); tab = await fetch(`http://127.0.0.1:${port}/json`).then((r) => r.json()).then((l) => l.find((t) => t.type === "page")).catch(() => null); }
const ws = new WebSocket(tab.webSocketDebuggerUrl);
await new Promise((r) => (ws.onopen = r));
let id = 0;
const open = new Map();
ws.onmessage = ({ data }) => { const m = JSON.parse(data); if (m.id) { open.get(m.id)?.(m.result ?? m); open.delete(m.id); } };
const cdp = (method, params = {}) => new Promise((r) => { open.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
const js = async (expression) => (await cdp("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true })).result?.value;

await cdp("Page.enable");
await cdp("Emulation.setDeviceMetricsOverride", { width: 1440, height: 900, deviceScaleFactor: scale, mobile: false });
await cdp("Emulation.setEmulatedMedia", { features: [{ name: "prefers-color-scheme", value: theme }] });
await cdp("Page.navigate", { url });
await wait(8000);                                   // as long as a visitor takes over the first screen
const card = await js(`(() => { const g = document.createElement("canvas").getContext("webgl2"), d = g?.getExtension("WEBGL_debug_renderer_info"); return d ? g.getParameter(d.UNMASKED_RENDERER_WEBGL) : "none"; })()`);
await js(`window.__f = []; window.__on = false; (function t(n) { if (__on) __f.push([n, scrollY]); requestAnimationFrame(t); })(0); __on = true; 0`);

const total = await js("document.documentElement.scrollHeight - innerHeight");
const walkEnd = await js(`(() => { const w = document.querySelector("[data-walk]"); return w ? w.offsetTop + w.offsetHeight - innerHeight : 0; })()`);
for (let y = 0, stuck = 0, last = -1; y < total - 4 && stuck < 40; ) {
  await cdp("Input.dispatchMouseEvent", { type: "mouseWheel", x: 720, y: 450, deltaX: 0, deltaY: 100 * scale });
  await wait(45);                                   // about 20 notches a second: a quick flick
  y = await js("scrollY");
  stuck = y === last ? stuck + 1 : 0;
  last = y;
}
await wait(1200);
const r = await js(`(() => {
  const gaps = __f.slice(1).map((t, i) => [t[0] - __f[i][0], t[1], t[1] - __f[i][1]]).filter((g) => g[0] > 0 && g[2] !== 0);
  const sum = (list) => { const d = list.map((g) => g[0]).sort((a, b) => a - b), q = (k) => +d[Math.min(d.length - 1, Math.floor(d.length * k))].toFixed(1);
    return d.length ? { frames: d.length, p50: q(.5), p95: q(.95), p99: q(.99), longest: +d.at(-1).toFixed(1), "over 25 ms": d.filter((x) => x > 25).length } : null; };
  const where = (y) => { const mid = y + innerHeight / 2; let name = "top"; for (const s of document.querySelectorAll("main > *")) { const b = s.getBoundingClientRect(); if (b.top + scrollY <= mid) name = s.id || s.className || s.tagName.toLowerCase(); } return name; };
  return { walk: sum(gaps.filter((g) => g[1] <= ${walkEnd})), rest: sum(gaps.filter((g) => g[1] > ${walkEnd})), reached: Math.round(scrollY), of: ${total},
    slow: gaps.filter((g) => g[0] > 25).map((g) => Math.round(g[0]) + " ms at " + Math.round(g[1]) + " px (" + where(g[1]) + ")") };
})()`);
console.log(`${theme}, ${scale}x, ${card}`);
console.log(`  scrolled ${r.reached} of ${r.of} px`);
if (r.walk) console.log("  the walk:        ", JSON.stringify(r.walk));
if (r.rest) console.log("  the rest of it:  ", JSON.stringify(r.rest));
if (r.slow.length) console.log("  slow frames:     ", r.slow.join("; "));
await cdp("Browser.close");
browser.kill();
process.exit(0);
