// The link-preview picture (1200 x 630) and the touch icon, photographed from the site's own parts.
//   node tools/share_picture.mjs      (with `npm run dev` running)
import { spawn } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const out = join(dirname(fileURLToPath(import.meta.url)), "../src/assets/img");
const exe = process.env.BROWSER_PATH ?? "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe";
const port = 9850, wait = (ms) => new Promise((r) => setTimeout(r, ms));
const b = spawn(exe, ["--headless=new", `--remote-debugging-port=${port}`, "--hide-scrollbars", "--no-first-run", `--user-data-dir=${mkdtempSync(join(tmpdir(), "og-"))}`, "about:blank"], { stdio: "ignore" });
let tab;
for (let i = 0; i < 60 && !tab; i++) { await wait(250); tab = await fetch(`http://127.0.0.1:${port}/json`).then((r) => r.json()).then((l) => l.find((t) => t.type === "page")).catch(() => null); }
const ws = new WebSocket(tab.webSocketDebuggerUrl);
await new Promise((r) => (ws.onopen = r));
let id = 0; const open = new Map();
ws.onmessage = ({ data }) => { const m = JSON.parse(data); if (m.id) { open.get(m.id)?.(m.result); open.delete(m.id); } };
const cdp = (method, params = {}) => new Promise((r) => { open.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
const js = (expression) => cdp("Runtime.evaluate", { expression, awaitPromise: true });
const shoot = async (w, h, file) => { const r = await cdp("Page.captureScreenshot", { format: "png", clip: { x: 0, y: 0, width: w, height: h, scale: 1 } }); writeFileSync(join(out, file), Buffer.from(r.data, "base64")); console.log(file); };
await cdp("Page.enable");
await cdp("Emulation.setEmulatedMedia", { features: [{ name: "prefers-color-scheme", value: "light" }] });
await cdp("Emulation.setDeviceMetricsOverride", { width: 1200, height: 630, deviceScaleFactor: 1, mobile: false });
await cdp("Page.navigate", { url: "http://localhost:4180/" });
await wait(3500);
await js(`(()=>{const s=document.createElement("style");s.textContent=".nav,.lamp,.top .btn,.menu,.walk-cue{display:none!important}.line-h1{top:150px!important;font-size:96px!important}.top .outer,.line,.walk-what{width:auto}.walk-what{font-size:24px!important;bottom:44px!important}.brand .name{font-size:26px!important}.mark{width:38px!important;height:36px!important}.top{height:110px!important}";document.head.append(s);scrollTo(0,0)})()`);
await wait(1500);
await shoot(1200, 630, "og.png");
await cdp("Emulation.setDeviceMetricsOverride", { width: 180, height: 180, deviceScaleFactor: 1, mobile: false });
await js(`document.documentElement.innerHTML='<body style="margin:0;background:#12211c"><img src="/assets/img/icon.svg" style="width:180px;height:180px;display:block">'`);
await wait(600);
await shoot(180, 180, "icon-180.png");
await cdp("Browser.close"); b.kill(); process.exit(0);
