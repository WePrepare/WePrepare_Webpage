// Small things the pages can live without. With this file missing, every word is still there.
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement;
const calm = matchMedia("(prefers-reduced-motion: reduce)");
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
root.classList.add("js");

// ---- light and dark: morning and night ----
const lamp = $("[data-lamp]"), system = matchMedia("(prefers-color-scheme: dark)");
const isDark = () => (root.dataset.theme ? root.dataset.theme === "dark" : system.matches);
const themeChanged = () => { lamp?.setAttribute("aria-pressed", isDark()); dispatchEvent(new Event("themechange")); };
if (lamp) {
  lamp.hidden = false;
  lamp.setAttribute("aria-pressed", isDark());
  system.addEventListener("change", themeChanged);
  const ready = () => $$(isDark() ? "img.on-light" : "img.on-dark").forEach((i) => {
    const box = i.parentElement.getBoundingClientRect();
    if (box.top < innerHeight * 1.5 && box.bottom > -innerHeight) new Image().src = i.src;
  });
  lamp.addEventListener("pointerenter", ready, { once: true });
  lamp.addEventListener("focus", ready, { once: true });
  lamp.addEventListener("click", () => {
    const next = isDark() ? "light" : "dark";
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

// ---- the header is clear over a picture, paper everywhere else ----
const top_ = $("[data-top]"), walk = $("[data-walk]");
const header = () => top_.classList.toggle("over", !!walk && walk.getBoundingClientRect().bottom > 90);

// ---- the walk: scroll moves you from the door to your chair, then down to the sheet ----
if (walk && !calm.matches) {
  walk.classList.add("live");
  const canvas = $("[data-room]"), ctx = canvas.getContext("2d", { alpha: false }), N = +walk.dataset.frames;
  const size = innerWidth * Math.min(devicePixelRatio, 2) > 1000 ? "l" : "s";
  const sets = { light: [], dark: [] };
  const lines = $$("[data-at]", walk).map((el) => ({ el, at: el.dataset.at.split(" ").map(Number) }));
  const beats = $$("[data-beat]", walk).map((el) => ({ el, at: +el.dataset.beat }));
  const sheet = $(".sheet", walk);
  const WALK_ENDS = 0.62;              // the camera stops here; the rest happens on the paper
  let want = 0, now = 0, drawn = -1, running = false;

  const theme = () => (isDark() ? "dark" : "light");
  const load = (t) => {                // every eighth frame first, then the gaps, so it can be scrubbed early
    if (sets[t].asked) return;
    sets[t].asked = true;
    const order = [];
    for (const step of [8, 4, 2, 1]) for (let i = 0; i < N; i += step) if (!order.includes(i)) order.push(i);
    if (!order.includes(N - 1)) order.push(N - 1);
    const next = () => {
      const i = order.shift();
      if (i === undefined) return;
      const im = new Image();
      im.onload = () => { sets[t][i] = im; drawn = -1; tick(); next(); };
      im.onerror = next;
      im.src = `/assets/walk/${t}-${size}-${String(i).padStart(2, "0")}.webp`;
    };
    for (let k = 0; k < 4; k++) next();
  };
  const nearest = (set, i) => { for (let d = 0; d < N; d++) { if (set[i - d]) return set[i - d]; if (set[i + d]) return set[i + d]; } };

  const fit = () => {
    const w = walk.firstElementChild.clientWidth, h = walk.firstElementChild.clientHeight, r = size === "l" ? Math.min(devicePixelRatio, 1.5) : 1;
    canvas.width = w * r; canvas.height = h * r;
    // where the sheet of paper is in the last frame, as a share of the picture
    const s = Math.max(w / 16, h / 9), iw = 16 * s, ih = 9 * s, x = (w - iw) / 2, y = (h - ih) / 2;
    const l = Math.max(0, x + iw * 0.152), t = Math.max(0, y + ih * 0.069), rr = Math.min(w, x + iw * 0.848), b = Math.min(h, y + ih * 0.937);
    sheet.style.cssText = `left:${l}px;top:${t}px;width:${rr - l}px;height:${b - t}px`;
    drawn = -1;
  };
  // On a narrow screen the picture is cropped at the sides: follow the chair, then settle in the middle.
  let side = 0.5;
  const paint = (im, alpha) => {
    const s = Math.max(canvas.width / im.width, canvas.height / im.height), w = im.width * s, h = im.height * s;
    ctx.globalAlpha = alpha;
    ctx.drawImage(im, (canvas.width - w) * side, (canvas.height - h) / 2, w, h);
  };
  const draw = () => {
    const f = clamp(now / WALK_ENDS) * (N - 1), i = Math.floor(f), set = sets[theme()];
    side = 0.5 + 0.1 * (1 - clamp(f / (N * 0.4)));
    if (Math.abs(f - drawn) > 0.004) {
      const a = nearest(set, i), b = set[i + 1];
      if (a) { paint(a, 1); if (b && set[i]) paint(b, f - i); canvas.classList.add("ready"); drawn = f; }
    }
    for (const { el, at: [from, to] } of lines) {
      const inn = clamp((now - from) / 0.045), out = clamp((to - now) / 0.045), o = Math.min(inn, out);
      el.style.opacity = o;
      el.style.visibility = o > 0.01 ? "visible" : "hidden";
      if (el !== sheet) { el.style.filter = o < 1 ? `blur(${((1 - o) * 14).toFixed(1)}px)` : "none"; el.style.translate = `0 ${((inn < 1 ? 1 - inn : -(1 - out)) * 22).toFixed(1)}px`; }
    }
    for (const { el, at } of beats) el.classList.toggle("on", now >= at);
    walk.classList.toggle("on-sheet", now > 0.49);
    top_.classList.toggle("glass", now > 0.49);
  };
  const tick = () => {
    if (running) return;
    running = true;
    const step = () => {
      now += (want - now) * 0.14;
      if (Math.abs(want - now) < 0.0004) now = want;
      draw();
      if (now !== want) requestAnimationFrame(step); else running = false;
    };
    requestAnimationFrame(step);
  };
  const read = () => {
    const r = walk.getBoundingClientRect();
    want = clamp(-r.top / (r.height - innerHeight));
    if (r.bottom > 0) tick();
    header();
  };
  fit(); read(); now = want;
  addEventListener("scroll", read, { passive: true });
  addEventListener("resize", () => { fit(); read(); });
  addEventListener("themechange", () => { load(theme()); drawn = -1; draw(); tick(); });
  const start = () => load(theme());
  document.readyState === "complete" ? start() : addEventListener("load", start);
} else { addEventListener("scroll", header, { passive: true }); }
header();

// ---- things arrive once, quietly ----
if (!calm.matches && "IntersectionObserver" in window) {
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -12% 0px" });
  $$(".split-head, .row, .head, .cells, .slab, .view-words > *, .fig-big, .fig-side > div, .close h2, .close .outer > div, .head-pic").forEach((el) => {
    if (el.getBoundingClientRect().top < innerHeight) return;   // never hide what is already on screen
    el.classList.add("arrive");
    io.observe(el);
  });
}

// ---- one clip at a time ----
const videos = $$("video");
videos.forEach((v) => v.addEventListener("play", () => { v.classList.add("played"); videos.forEach((o) => o !== v && o.pause()); }));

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
const form = $("[data-enquiry]");
form?.addEventListener("submit", (e) => {
  e.preventDefault();
  const f = new FormData(form);
  const body = [...f].filter(([k, v]) => v && k !== "Message").map(([k, v]) => `${k}: ${v}`).join("\n") + `\n\n${f.get("Message")}`;
  location.href = `${form.getAttribute("action")}?subject=${encodeURIComponent(`WePrepare: ${f.get("I am")}`)}&body=${encodeURIComponent(body)}`;
});
