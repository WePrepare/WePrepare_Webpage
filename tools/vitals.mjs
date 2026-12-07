// How quickly and steadily each page appears: the numbers Google calls Core Web Vitals, measured here.
//   node tools/vitals.mjs [address] [path path ...]        (with `npm run dev` running)
// Two visitors: a phone on ordinary 4G with a processor four times slower than this one, and a laptop on broadband.
// Ends with an error if a page misses Google's "good" limits: main content within 2.5 s, layout shift under 0.1.
// "Blocked" is how long scripts kept the page from answering a tap, in total; under 200 ms is good.
import { spawn } from "node:child_process";
import { existsSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const base = process.argv[2] ?? "http://localhost:4180";
const pages = process.argv.length > 3 ? process.argv.slice(3) : ["/", "/students/", "/colleges/", "/demo/", "/questions/", "/rounds/technical-interview/"];
const VISITORS = [
  { name: "phone, 4G ", width: 390, height: 844, scale: 3, mobile: true, delay: 170, mbps: 9, slower: 4 },
  { name: "laptop    ", width: 1440, height: 900, scale: 2, mobile: false, delay: 30, mbps: 50, slower: 1 },
];
const exe = [process.env.BROWSER_PATH, "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/usr/bin/google-chrome"].find((p) => p && existsSync(p));
if (!exe) { console.error("Needs Edge or Chrome."); process.exit(1); }
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
let missed = 0, port = 9500 + (process.pid % 300);

for (const path of pages) for (const v of VISITORS) {
  const b = spawn(exe, ["--headless=new", "--window-size=1600,1000", `--remote-debugging-port=${++port}`, "--no-first-run", "--hide-scrollbars", `--user-data-dir=${mkdtempSync(join(tmpdir(), "vitals-"))}`, "about:blank"], { stdio: "ignore" });
  let tab;
  for (let i = 0; i < 80 && !tab; i++) { await wait(250); tab = await fetch(`http://127.0.0.1:${port}/json`).then((r) => r.json()).then((l) => l.find((t) => t.type === "page")).catch(() => null); }
  const ws = new WebSocket(tab.webSocketDebuggerUrl);
  await new Promise((r) => (ws.onopen = r));
  let id = 0, bytes = 0;
  const open = new Map();
  ws.onmessage = ({ data }) => { const m = JSON.parse(data); if (m.id) { open.get(m.id)?.(m.result ?? m); open.delete(m.id); } if (m.method === "Network.loadingFinished") bytes += m.params.encodedDataLength; };
  const cdp = (method, params = {}) => new Promise((r) => { open.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
  await cdp("Page.enable");
  await cdp("Network.enable");
  await cdp("Emulation.setDeviceMetricsOverride", { width: v.width, height: v.height, deviceScaleFactor: v.scale, mobile: v.mobile });
  if (v.mobile) await cdp("Emulation.setTouchEmulationEnabled", { enabled: true });
  await cdp("Emulation.setCPUThrottlingRate", { rate: v.slower });
  await cdp("Network.emulateNetworkConditions", { offline: false, latency: v.delay, downloadThroughput: (v.mbps * 1e6) / 8, uploadThroughput: 1e6 });
  await cdp("Page.addScriptToEvaluateOnNewDocument", { source: `window.__v = { shift: 0, blocked: 0 };
    new PerformanceObserver((l) => { for (const e of l.getEntries()) __v.main = [Math.round(e.startTime), e.element ? e.element.tagName.toLowerCase() + (e.element.className ? "." + String(e.element.className).split(" ")[0] : "") : "?", e.url.split("/").pop()]; }).observe({ type: "largest-contentful-paint", buffered: true });
    new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) __v.shift += e.value; }).observe({ type: "layout-shift", buffered: true });
    new PerformanceObserver((l) => { for (const e of l.getEntries()) __v.blocked += Math.max(0, e.duration - 50); }).observe({ type: "longtask", buffered: true });
    new PerformanceObserver((l) => { for (const e of l.getEntries()) if (e.name === "first-contentful-paint") __v.first = Math.round(e.startTime); }).observe({ type: "paint", buffered: true });` });
  await cdp("Page.navigate", { url: base + path });
  await wait(v.mobile ? 9000 : 6000);
  const r = (await cdp("Runtime.evaluate", { expression: "JSON.stringify(__v)", returnByValue: true })).result.value;
  const { first, main = [0, "?", ""], shift, blocked } = JSON.parse(r);
  const bad = main[0] > 2500 || shift > 0.1;
  if (bad) missed++;
  console.log(`${bad ? "!" : " "} ${v.name} ${path.padEnd(30)} first ${String(first).padStart(4)} ms   main ${String(main[0]).padStart(4)} ms (${main[1]} ${main[2]})   shift ${shift.toFixed(3)}   blocked ${String(Math.round(blocked)).padStart(3)} ms   ${(bytes / 1e6).toFixed(1)} MB in all`);
  await cdp("Browser.close");
  b.kill();
}
console.log(missed ? `${missed} missed the limits` : "All within Google's limits");
process.exit(missed ? 1 : 0);
