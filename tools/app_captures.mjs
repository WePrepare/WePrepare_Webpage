// Real captures of the app, light and dark, at five to six times screen resolution, so they are 4K and sharp.
//   node tools/app_captures.mjs <output folder>
// Needs the app running (Platform_Shell on 5173, with M04, M06, M13 and M22) and the sample student's sessions.
// Then: python tools/stills.py tools/room/masters <output folder>
import { spawn } from "node:child_process";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const out = process.argv[2];
if (!out) { console.error("Say where to save them: node tools/app_captures.mjs <output folder>"); process.exit(1); }
mkdirSync(out, { recursive: true });

const app = process.env.APP_URL ?? "http://localhost:5173";
const varun = { role: "student", subject: "22e2e000-0000-4000-8000-0000000000f8", name: "Varun" };   // the sample student
const report = "/mock/a2fc69e3-ded6-46a7-8ebb-609079be9291/report", goal = "/goals/c31a5a08-b6ec-4791-9aca-bd68d4675ae5";

const exe = process.env.BROWSER_PATH ?? "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe";
const port = 9450, wait = (ms) => new Promise((r) => setTimeout(r, ms));
const b = spawn(exe, ["--headless=new", "--window-size=1600,1000", `--remote-debugging-port=${port}`, "--hide-scrollbars", "--no-first-run", `--user-data-dir=${mkdtempSync(join(tmpdir(), "app-"))}`, "about:blank"], { stdio: "ignore" });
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

/** Open a page of the app as the sample student, at a scale, and wait until it shows some text. */
async function go(theme, path, scale, height, text) {
  await cdp("Emulation.setDeviceMetricsOverride", { width: 1440, height, deviceScaleFactor: scale, mobile: false });
  await cdp("Page.navigate", { url: `${app}/favicon.png` });
  await wait(400);
  await js(`localStorage.setItem("ai.session", ${JSON.stringify(JSON.stringify(varun))}); localStorage.setItem("ai.theme", "${theme}")`);
  await cdp("Page.navigate", { url: app + path });
  const there = () => js(`[...document.querySelectorAll("article, main")].some((a) => a.textContent.includes(${JSON.stringify(text)}))`);
  for (let i = 0; i < 120 && !(await there()); i++) await wait(500);
  if (!(await there())) throw new Error(`${path} never showed “${text}”. Is the app running with the sample student's data?`);
  await wait(2500);
  // the guide that floats over every page isn't part of these screens
  await js(`document.querySelectorAll("body *").forEach((e) => { if (getComputedStyle(e).position === "fixed" && e.getBoundingClientRect().left > 500) e.style.display = "none"; })`);
}
async function shoot(name, theme, clip) {
  await wait(1200);
  const r = await cdp("Page.captureScreenshot", { format: "png", clip: { ...clip, scale: 1 }, captureBeyondViewport: true });
  writeFileSync(join(out, `${name}_${theme}.png`), Buffer.from(r.data, "base64"));
  console.log(name, theme);
}

for (const theme of ["light", "dark"]) {
  await cdp("Emulation.setEmulatedMedia", { features: [{ name: "prefers-color-scheme", value: theme }, { name: "prefers-reduced-motion", value: "reduce" }] });

  await go(theme, report, 5.25, 1800, "Two keys hash to the same bucket");
  const card = await js(`(() => { const a = [...document.querySelectorAll("article")].find((a) => a.textContent.includes("Two keys hash to the same bucket")); const r = a.getBoundingClientRect(); return { x: r.x, y: r.y + scrollY, w: r.width }; })()`);
  await shoot("note", theme, { x: card.x, y: card.y + 290, width: card.w, height: 355 });

  await go(theme, goal, 6, 1000, "Knowledge graph");
  await js(`(async () => { [...document.querySelectorAll("a, button")].find((e) => e.textContent.includes("Knowledge graph"))?.click(); await new Promise((r) => setTimeout(r, 7000)); })()`);
  await shoot("graph", theme, { x: 345, y: 620, width: 655, height: 470 });
}
await cdp("Browser.close");
b.kill();
process.exit(0);
