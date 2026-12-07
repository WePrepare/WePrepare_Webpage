// node look.mjs <url> [outDir]   needs Node 22+ and Chrome or Edge. No packages.
import { spawn } from "node:child_process";
import { mkdirSync, writeFileSync, existsSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const [url, out = "shots"] = process.argv.slice(2);
const exe = [process.env.BROWSER_PATH,
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome", "/usr/bin/chromium"].find(p => p && existsSync(p));
if (!url || !exe) throw new Error("usage: node look.mjs <url> [outDir]  (set BROWSER_PATH if no browser is found)");
mkdirSync(out, { recursive: true });

const port = 9300 + (process.pid % 600), wait = ms => new Promise(r => setTimeout(r, ms));
const browser = spawn(exe, ["--headless=new", "--window-size=1600,1000", `--remote-debugging-port=${port}`, "--hide-scrollbars", "--no-first-run",
  `--user-data-dir=${mkdtempSync(join(tmpdir(), "look-"))}`, "about:blank"], { stdio: "ignore" });
let tab;
for (let i = 0; i < 60 && !tab; i++) {
  await wait(250);
  tab = await fetch(`http://127.0.0.1:${port}/json`).then(r => r.json()).then(l => l.find(t => t.type === "page")).catch(() => null);
}
const ws = new WebSocket(tab.webSocketDebuggerUrl);
await new Promise(r => (ws.onopen = r));
let id = 0, log = [], bytes = 0; const open = new Map(), skip = new Set();
ws.onmessage = ({ data }) => {
  const m = JSON.parse(data);
  if (m.id) { open.get(m.id)?.(m.result ?? m); open.delete(m.id); }
  if (m.method === "Runtime.exceptionThrown") log.push("exception: " + (m.params.exceptionDetails.exception?.description ?? m.params.exceptionDetails.text).split("\n")[0]);
  if (m.method === "Runtime.consoleAPICalled" && m.params.type === "error") log.push("console: " + m.params.args.map(a => a.value ?? a.description).join(" "));
  if (m.method === "Network.responseReceived" && m.params.response.status >= 400) log.push(`${m.params.response.status} ${m.params.response.url}`);
  if (m.method === "Network.requestWillBeSent" && /kaspersky-labs|^chrome-extension:/.test(m.params.request.url)) skip.add(m.params.requestId);   // antivirus and extensions
  if (m.method === "Network.loadingFinished" && !skip.has(m.params.requestId)) bytes += m.params.encodedDataLength;
};
const cdp = (method, params = {}) => new Promise(r => { open.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
const js = async e => (await cdp("Runtime.evaluate", { expression: e, awaitPromise: true, returnByValue: true })).result?.value;
for (const d of ["Page", "Runtime", "Network"]) await cdp(d + ".enable");
await cdp("Network.setCacheDisabled", { cacheDisabled: true });
await cdp("Page.addScriptToEvaluateOnNewDocument", { source: `window.__v={lcp:0,cls:0};
  new PerformanceObserver(l=>l.getEntries().forEach(e=>__v.lcp=e.startTime)).observe({type:"largest-contentful-paint",buffered:true});
  new PerformanceObserver(l=>l.getEntries().forEach(e=>{if(!e.hadRecentInput)__v.cls+=e.value})).observe({type:"layout-shift",buffered:true});` });

const probe = `(()=>{const q=s=>[...document.querySelectorAll(s)],vis=e=>e.checkVisibility?.()&&e.getBoundingClientRect().width>0,W=document.documentElement.clientWidth;
  const name=e=>e.tagName.toLowerCase()+(e.id?"#"+e.id:e.classList[0]?"."+e.classList[0]:"");
  return {lcp_ms:Math.round(__v.lcp),cls:+__v.cls.toFixed(3),sideways_scroll:document.documentElement.scrollWidth>W,
  img_no_size:q("img").filter(i=>!(i.getAttribute("width")&&i.getAttribute("height"))&&getComputedStyle(i).aspectRatio==="auto").length,
  img_no_alt:q("img:not([alt])").length,h1:q("h1").length,
  unnamed_controls:q("button,a[href]").filter(e=>vis(e)&&!(e.innerText.trim()||e.getAttribute("aria-label")||e.getAttribute("aria-labelledby")||e.querySelector("img[alt]:not([alt=''])"))).map(name),
  small_targets:q("button,input:not([type=hidden]),select,nav a").filter(e=>{const r=e.getBoundingClientRect();return vis(e)&&(r.width<24||r.height<24)}).map(name),
  tiny_text:[...new Set(q("p,li,a,span,td,label,button").filter(e=>vis(e)&&e.childNodes.length&&[...e.childNodes].some(n=>n.nodeType===3&&n.data.trim())&&parseFloat(getComputedStyle(e).fontSize)<12).map(name))],
  bad_text:(document.body.innerText.match(/undefined|NaN|\\[object Object\\]|lorem ipsum/gi)||[]).length,
  fonts:[...document.fonts].filter(f=>f.status==="loaded").map(f=>f.family+" "+f.weight)}})()`;

async function visit(w, h, mobile, reduced) {
  log = []; bytes = 0;
  await cdp("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: 1, mobile });
  await cdp("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: reduced ? "reduce" : "no-preference" }] });
  await cdp("Page.navigate", { url });
  for (let i = 0; i < 80 && (await js("document.readyState")) !== "complete"; i++) await wait(125);
  await js("document.fonts.ready.then(()=>1)"); await wait(1800);
  const tag = `${w}${reduced ? "-reduced" : ""}`;
  const shot = async (name) => { const r = await cdp("Page.captureScreenshot", { format: "png" }); writeFileSync(join(out, name), Buffer.from(r.data, "base64")); };
  const H = await js("document.documentElement.scrollHeight");      // walk it like a visitor: one shot per screen
  for (let y = 0, n = 0; y < H && n < 24; y += h, n++) { await js(`scrollTo({top:${y},behavior:"instant"})`); await wait(350); await shot(`${tag}-${String(n).padStart(2, "0")}.png`); }
  console.log(tag, JSON.stringify({ kb: Math.round(bytes / 1024), screens: +(H / h).toFixed(1), ...(await js(probe)), problems: [...new Set(log)] }, null, 1));
}
for (const [w, h, m] of [[1440, 900], [1024, 768], [768, 1024, true], [390, 844, true]]) await visit(w, h, !!m, false);
await visit(1440, 900, false, true);
await cdp("Browser.close"); browser.kill(); process.exit(0);
