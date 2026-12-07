// Small things the pages can live without. With this file missing, every word is still there.
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement;
const calm = matchMedia("(prefers-reduced-motion: reduce)");
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const inOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (2 - 2 * t) ** 3 / 2);
root.classList.add("js");

// ---- smooth scrolling for wheels and trackpads (Lenis); touch keeps its own ----
if (!calm.matches && window.Lenis && matchMedia("(hover: hover) and (pointer: fine)").matches) {
  window.lenis = new Lenis({ autoRaf: true, lerp: 0.085, wheelMultiplier: 0.95, anchors: { offset: -88 } });
}

// ---- light and dark: morning and night ----
const lamp = $("[data-lamp]"), system = matchMedia("(prefers-color-scheme: dark)");
const isDark = () => (root.dataset.theme ? root.dataset.theme === "dark" : system.matches);
const themeChanged = () => { lamp?.setAttribute("aria-pressed", isDark()); dispatchEvent(new Event("themechange")); };
let walkReady = () => [];
// Before switching, the other theme's pictures on screen are fetched and decoded, so the cross-fade has both.
const otherReady = (t) => Promise.race([
  Promise.all($$(`img.on-${t}`).filter((i) => { const b = i.parentElement.getBoundingClientRect(); return b.bottom > -200 && b.top < innerHeight + 200; })
    .map((i) => { i.loading = "eager"; return i.decode().catch(() => {}); }).concat(walkReady(t))),
  new Promise((r) => setTimeout(r, 1600)),
]);
if (lamp) {
  lamp.hidden = false;
  lamp.setAttribute("aria-pressed", isDark());
  system.addEventListener("change", themeChanged);
  const warm = () => otherReady(isDark() ? "light" : "dark");
  lamp.addEventListener("pointerenter", warm, { once: true });
  lamp.addEventListener("focus", warm, { once: true });
  lamp.addEventListener("click", async () => {
    const next = isDark() ? "light" : "dark";
    lamp.setAttribute("aria-busy", "true");
    await otherReady(next);
    lamp.removeAttribute("aria-busy");
    const set = () => {
      root.dataset.theme = next;
      try { localStorage.setItem("theme", next); } catch { /* still holds for this page */ }
      themeChanged();
    };
    if (!document.startViewTransition || calm.matches) return set();
    root.classList.add("switching");
    document.startViewTransition(set).finished.finally(() => root.classList.remove("switching"));
  });
}

// ---- the header is clear over the room, paper everywhere else ----
const top_ = $("[data-top]"), walk = $("[data-walk]");
let over = null;
const header = () => { const o = !!walk && walk.getBoundingClientRect().bottom > 90; if (o !== over) { over = o; top_.classList.toggle("over", o); } };
addEventListener("scroll", header, { passive: true });
header();

// ---- the walk: from the door to your chair, then down to the sheet of paper ----
// Three very large stills (8K and 5K). Each is decoded off the main thread, sent to the graphics card once
// with its smaller levels built there, and drawn with WebGL, so the zoom stays sharp and never stalls.
// Browsers without WebGL 2 draw the same thing on a 2D canvas.
function renderer(canvas) {
  const gl = canvas.getContext("webgl2", { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: "high-performance" });
  if (gl) {
    const shader = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
    const prog = gl.createProgram();
    gl.attachShader(prog, shader(gl.VERTEX_SHADER, `#version 300 es
      in vec2 a; uniform vec4 r; out vec2 uv;
      void main() { uv = a; vec2 p = r.xy + a * r.zw; gl_Position = vec4(p.x * 2.0 - 1.0, 1.0 - p.y * 2.0, 0.0, 1.0); }`));
    gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, `#version 300 es
      precision highp float; in vec2 uv; uniform sampler2D t; uniform float alpha; uniform vec3 seam; out vec4 o;
      void main() {
        float y = seam.z - gl_FragCoord.y;                       // pixels from the top
        float f = seam.y > 0.0 ? smoothstep(seam.x, seam.x + seam.y, y) : 1.0;
        o = vec4(texture(t, uv).rgb, alpha * f);
      }`));
    gl.linkProgram(prog);
    if (gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      gl.useProgram(prog);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
      const a = gl.getAttribLocation(prog, "a");
      gl.enableVertexAttribArray(a);
      gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
      const U = { r: gl.getUniformLocation(prog, "r"), alpha: gl.getUniformLocation(prog, "alpha"), seam: gl.getUniformLocation(prog, "seam") };
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      let W = 1, H = 1;
      return {
        gl: true,
        max: gl.getParameter(gl.MAX_TEXTURE_SIZE),
        resize(w, h) { W = w; H = h; gl.viewport(0, 0, w, h); },
        upload(bmp) {
          const tex = gl.createTexture();
          gl.bindTexture(gl.TEXTURE_2D, tex);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, bmp);
          gl.generateMipmap(gl.TEXTURE_2D);                       // smaller levels, built once on the card
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
          return { tex, w: bmp.width, h: bmp.height };
        },
        clear() { gl.clearColor(0.04, 0.06, 0.05, 1); gl.clear(gl.COLOR_BUFFER_BIT); },
        draw(img, x, y, w, h, alpha, seamTop = 0, seamLen = 0) {
          gl.bindTexture(gl.TEXTURE_2D, img.tex);
          gl.uniform4f(U.r, x / W, y / H, w / W, h / H);
          gl.uniform1f(U.alpha, alpha);
          gl.uniform3f(U.seam, seamTop, seamLen, H);
          gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        },
        free(img) { gl.deleteTexture(img.tex); },
      };
    }
  }
  const ctx = canvas.getContext("2d", { alpha: false }), seam = document.createElement("canvas"), sctx = seam.getContext("2d");
  let W = 1, H = 1;
  return {
    gl: false,
    max: 16384,
    resize(w, h) { W = seam.width = w; H = seam.height = h; for (const c of [ctx, sctx]) { c.imageSmoothingEnabled = true; c.imageSmoothingQuality = "medium"; } },
    upload(bmp) { ctx.drawImage(bmp, 0, 0, bmp.width, bmp.height); return { bmp, w: bmp.width, h: bmp.height }; },   // drawn once at full size
    clear() { ctx.globalAlpha = 1; ctx.fillStyle = "#0a0f0d"; ctx.fillRect(0, 0, W, H); },
    draw(img, x, y, w, h, alpha, seamTop = 0, seamLen = 0) {
      if (!seamLen) { ctx.globalAlpha = alpha; ctx.drawImage(img.bmp, x, y, w, h); return; }
      sctx.globalCompositeOperation = "source-over"; sctx.clearRect(0, 0, W, H); sctx.drawImage(img.bmp, x, y, w, h);
      const g = sctx.createLinearGradient(0, seamTop, 0, seamTop + seamLen);
      g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, "#000");
      sctx.globalCompositeOperation = "destination-in"; sctx.fillStyle = g; sctx.fillRect(0, 0, W, H);
      ctx.globalAlpha = alpha; ctx.drawImage(seam, 0, 0);
    },
    free(img) { img.bmp.close?.(); },
  };
}

if (walk && !calm.matches && "createImageBitmap" in window) {
  walk.classList.add("live", "settling");
  const canvas = $("[data-room]", walk), R = renderer(canvas);
  const shots = JSON.parse(walk.dataset.shots), sheet = $(".sheet", walk);
  const lines = $$("[data-at]", walk).map((el) => ({ el, at: el.dataset.at.split(" ").map(Number), on: null }));
  const beats = $$("[data-beat]", walk).map((el) => ({ el, at: +el.dataset.beat, on: null }));
  const DEEPEST = { door: 2.45, seat: 1.45, paper: 1.12 };      // how far in each shot is ever drawn
  const small = matchMedia("(max-width: 44rem)").matches;
  const store = { light: {}, dark: {} }, wanted = {};
  let W = 0, H = 0, p = 0, drawnAt = -1, dirty = true, visible = true, looping = false, onSheet = null, lastScroll = 0;
  const theme = () => (isDark() ? "dark" : "light");
  addEventListener("scroll", () => { lastScroll = performance.now(); }, { passive: true });
  const stillMoment = () => new Promise((done) => { const check = () => (performance.now() - lastScroll > 180 ? done() : setTimeout(check, 60)); check(); });

  const width = (name) => {     // the smallest size that stays sharp at this shot's deepest zoom
    const s = shots[name], across = Math.max(W / s.size[0], H / s.size[1]) * s.size[0] * DEEPEST[name];
    const list = s.widths.filter((w) => w <= R.max && (!small || w <= 5120));
    return list.find((w) => w >= across) ?? list.at(-1);
  };
  const load = (t, name) => {
    const w = width(name), key = `${t}/${name}`;
    if (wanted[key]?.w >= w) return wanted[key].job;
    const job = fetch(`/assets/room/${name}-${t}-${w}.webp`).then((r) => (r.ok ? r.blob() : Promise.reject(r.status)))
      .then((b) => createImageBitmap(b))
      .then(async (bmp) => {
        if (store[t][name]) await stillMoment();              // a sharper copy waits until the scrolling pauses
        const img = R.upload(bmp), old = store[t][name];
        if (R.gl) bmp.close();                                 // the card has it now
        store[t][name] = img;
        if (old) R.free(old);
        dirty = true; kick();
      }).catch(() => {});
    wanted[key] = { w, job };
    return job;
  };
  const needed = () => (p < 0.45 ? ["door", "seat"] : p < 0.7 ? ["seat", "paper"] : ["paper"]);
  walkReady = (t) => (visible ? needed().map((n) => load(t, n)) : []);

  // Drawing resolution: the screen's, up to 2x. If this computer can't keep 60 frames a second, it steps down;
  // only the photograph is affected, never the text, which is not on the canvas.
  let scale = Math.min(devicePixelRatio || 1, 2), slow = 0, timed = 0, lastT = 0;
  const fit = () => {
    const box = canvas.getBoundingClientRect();
    W = canvas.width = Math.round(box.width * scale);
    H = canvas.height = Math.round(box.height * scale);
    R.resize(W, H);
    // The sheet of text sits exactly on the paper in the last shot; its edges were measured from the render.
    const s = shots.paper, k = Math.max(box.width / s.size[0], box.height / s.size[1]), iw = s.size[0] * k, ih = s.size[1] * k;
    const x = (box.width - iw) / 2, y = (box.height - ih) / 2, [a, b, c, d] = s.sheet;
    const l = Math.max(0, x + iw * a), t = Math.max(0, y + ih * b), r = Math.min(box.width, x + iw * c), u = Math.min(box.height, y + ih * d);
    sheet.style.cssText = `left:${l}px;top:${t}px;width:${r - l}px;height:${u - t}px`;
    dirty = true;
  };
  const place = (img, name, z, dy) => {
    const [ox, oy] = shots[name].o, k = Math.max(W / img.w, H / img.h), iw = img.w * k, ih = img.h * k;
    return [(W - iw) / 2 + ox * iw * (1 - z), (H - ih) / 2 + oy * ih * (1 - z) + dy, iw * z, ih * z];
  };
  const draw = () => {
    const S = store[theme()];
    const Z = 1 + 2.1 * inOut(clamp(p / 0.62));            // the camera's zoom, counted in the door shot
    const toSeat = smooth(0.36, 0.44, p), down = inOut(clamp((p - 0.6) / 0.12));
    if (S.door) {
      if (R.gl || down > 0) R.clear();
      const rise = -down * H;                                  // looking down: the room rises, the table comes up
      if (down < 1) {
        if (toSeat < 1 || !S.seat) R.draw(S.door, ...place(S.door, "door", Math.min(Z, 3.1), rise), 1);
        if (S.seat && toSeat > 0) R.draw(S.seat, ...place(S.seat, "seat", Z / 2.2, rise), toSeat);
      }
      if (down > 0 && S.paper) {
        const top = (1 - down) * H;                            // a soft seam where the two meet, wood on wood
        R.draw(S.paper, ...place(S.paper, "paper", 1, top), 1, down < 1 ? top : 0, down < 1 ? H * 0.24 : 0);
      }
      if (!canvas.classList.contains("ready")) { canvas.classList.add("ready"); setTimeout(() => canvas.classList.add("done"), 500); }
    }
    for (const L of lines) { const on = p >= L.at[0] && p < L.at[1]; if (on !== L.on) { L.on = on; L.el.classList.toggle("is-on", on); } }
    for (const b of beats) { const on = p >= b.at; if (on !== b.on) { b.on = on; b.el.classList.toggle("on", on); } }
    const s = p > 0.6;
    if (s !== onSheet) { onSheet = s; walk.classList.toggle("on-sheet", s); top_.classList.toggle("glass", s); }
  };
  const progress = () => { const r = walk.getBoundingClientRect(); return clamp(-r.top / (r.height - innerHeight)); };
  const frame = () => {
    p = progress();
    if (dirty || Math.abs(p - drawnAt) > 0.00004) {
      draw(); drawnAt = p; dirty = false;
      const now = performance.now();
      if (lastT && now - lastT < 100) { timed++; if (now - lastT > 24) slow++; }
      lastT = now;
      if (timed >= 40) { if (slow > 8 && scale > 1.25) { scale = Math.max(1.25, scale - 0.5); fit(); } timed = slow = 0; }
    } else lastT = 0;
    if (visible) requestAnimationFrame(frame); else looping = false;
  };
  const kick = () => { if (!looping && visible) { looping = true; requestAnimationFrame(frame); } };
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; kick(); }).observe(walk);
  addEventListener("resize", () => { fit(); ["door", "seat", "paper"].forEach((n) => load(theme(), n)); kick(); });
  addEventListener("themechange", () => {
    const t = theme(), old = t === "dark" ? "light" : "dark";
    ["door", "seat", "paper"].forEach((n) => load(t, n));
    setTimeout(() => { for (const n in store[old]) { R.free(store[old][n]); delete wanted[`${old}/${n}`]; } store[old] = {}; }, 2500);
    dirty = true; kick();
  });
  canvas.addEventListener("webglcontextlost", (e) => { e.preventDefault(); canvas.classList.remove("ready", "done"); });   // the still underneath shows again
  fit(); p = progress(); draw();
  requestAnimationFrame(() => requestAnimationFrame(() => walk.classList.remove("settling")));   // no fade on the first paint
  load(theme(), "door").then(() => load(theme(), "seat")).then(() => load(theme(), "paper"));
  kick();
}

// ---- things arrive once, quietly ----
if (!calm.matches && "IntersectionObserver" in window) {
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -12% 0px" });
  $$(".split-head, .row, .head, .cells, .cells3, .old-head, .old-lead, .pillars > li, .slab, .view-words > *, .fig-big, .fig-side > div, .close h2, .close .outer > div, .head-pic, .qgroup, .qa").forEach((el) => {
    if (el.getBoundingClientRect().top < innerHeight) return;   // never hide what is already on screen
    el.classList.add("arrive");
    io.observe(el);
  });
}

// ---- clips: one at a time, with a plain play button until one starts ----
// The browser's own control bar covers the picture, and drawing it for the first time drops frames while
// you scroll past. It takes over once the clip is playing. Without this file it is there from the start.
const videos = $$("video");
videos.forEach((v) => {
  v.addEventListener("play", () => { v.classList.add("played"); videos.forEach((o) => o !== v && o.pause()); });
  const button = $(".play", v.parentElement);
  if (!button) return;
  v.controls = false;
  button.hidden = false;
  button.addEventListener("click", () => { v.controls = true; button.hidden = true; v.play().catch(() => {}); v.focus({ preventScroll: true }); });
});

// ---- menu, print, enquiry ----
const menu = $(".menu");
if (menu) {
  addEventListener("keydown", (e) => { if (e.key === "Escape" && menu.open) { menu.open = false; $("summary", menu).focus(); } });
  addEventListener("click", (e) => { if (menu.open && !menu.contains(e.target)) menu.open = false; });
}
const print = $("[data-print]");
if (print) { print.hidden = false; print.addEventListener("click", () => window.print()); }

const shuffle = $("[data-shuffle]");   // so the first answer isn't chosen for being first
if (shuffle) {
  const last = $("[data-last]", shuffle), mid = $$("option", shuffle).slice(1, -1);
  mid.map((o) => [Math.random(), o]).sort((a, b) => a[0] - b[0]).forEach(([, o]) => shuffle.insertBefore(o, last));
}
// Where this visit started, kept only in this tab, and shown in the enquiry before it is sent.
try {
  if (!sessionStorage.arrival) {
    const q = new URLSearchParams(location.search), ref = document.referrer ? new URL(document.referrer) : null;
    const from = ref && ref.host !== location.host ? ref.host : "";
    const camp = ["utm_source", "utm_medium", "utm_campaign", "gclid"].map((k) => q.get(k) && `${k.replace("utm_", "")}=${q.get(k)}`).filter(Boolean).join(", ");
    sessionStorage.arrival = JSON.stringify({ page: location.pathname, from, camp });
  }
} catch { /* private mode: nothing kept */ }
const form = $("[data-enquiry]");
form?.addEventListener("submit", (e) => {
  e.preventDefault();
  const f = new FormData(form);
  let a = {};
  try { a = JSON.parse(sessionStorage.arrival || "{}"); } catch { /* none kept */ }
  const how = [a.page && `First page on the site: ${a.page}`, a.from && `Came from: ${a.from}`, a.camp && `Campaign: ${a.camp}`].filter(Boolean).join("\n");
  const body = [...f].filter(([k, v]) => v && k !== "Message").map(([k, v]) => `${k}: ${v}`).join("\n") + `\n\n${f.get("Message")}` + (how ? `\n\n--\n${how}` : "");
  location.href = `${form.getAttribute("action")}?subject=${encodeURIComponent(`WePrepare: ${f.get("I am")}`)}&body=${encodeURIComponent(body)}`;
});
