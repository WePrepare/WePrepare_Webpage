// A small local server: `npm run dev`, then http://localhost:4180. Rebuilds when a file changes.
import { spawnSync } from "node:child_process";
import { createReadStream, existsSync, statSync, watch } from "node:fs";
import { createServer } from "node:http";
import { dirname, extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const root = dirname(fileURLToPath(import.meta.url)), dist = join(root, "dist"), port = +(process.env.PORT ?? 4180);
const TYPES = { ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".svg": "image/svg+xml", ".webp": "image/webp", ".png": "image/png", ".woff2": "font/woff2", ".mp4": "video/mp4", ".vtt": "text/vtt; charset=utf-8", ".xml": "application/xml", ".txt": "text/plain; charset=utf-8" };
const build = () => spawnSync(process.execPath, [join(root, "build.mjs")], { stdio: "inherit" });
build();
let timer;
for (const d of ["src", "data"]) watch(join(root, d), { recursive: true }, (_, f) => { if (String(f).includes("dates.json")) return; clearTimeout(timer); timer = setTimeout(build, 150); });

createServer((req, res) => {
  const path = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname)).replace(/^(\.\.[/\\])+/, "");
  let file = join(dist, path);
  if (existsSync(file) && statSync(file).isDirectory()) file = join(file, "index.html");
  const found = file.startsWith(dist) && existsSync(file);
  if (!found) file = join(dist, "404.html");
  if (!existsSync(file)) { res.writeHead(503).end("Building"); return; }
  const size = statSync(file).size, type = TYPES[extname(file)] ?? "application/octet-stream";
  const range = /^bytes=(\d+)-(\d*)$/.exec(req.headers.range ?? "");   // video seeking needs this
  if (found && range) {
    const a = +range[1], b = range[2] ? +range[2] : size - 1;
    res.writeHead(206, { "content-type": type, "content-range": `bytes ${a}-${b}/${size}`, "accept-ranges": "bytes", "content-length": b - a + 1 });
    createReadStream(file, { start: a, end: b }).pipe(res);
    return;
  }
  res.writeHead(found ? 200 : 404, { "content-type": type, "content-length": size, "accept-ranges": "bytes", "cache-control": "no-cache" });
  createReadStream(file).pipe(res);
}).listen(port, () => console.log(`http://localhost:${port}`));
