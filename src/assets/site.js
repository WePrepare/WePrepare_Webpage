// Small things the pages can live without. With this file missing, every word is still there.
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement;
root.classList.add("js");

// One address (W21): a visitor who lands on Render's own address goes to the same page on weprepare.tech. Visitors who
// come through weprepare.tech never see the onrender.com host, so this does nothing for them.
if (/\.onrender\.com$/.test(location.hostname)) {
  const home = $('meta[property="og:url"]')?.content;      // this page on weprepare.tech; its origin is all we need
  if (home) location.replace(new URL(home).origin + location.pathname + location.search + location.hash);
}

// ---- smooth scrolling for wheels and trackpads (Lenis); touch keeps its own ----
if (window.Lenis && matchMedia("(hover: hover) and (pointer: fine)").matches) {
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
    if (!document.startViewTransition) return set();
    root.classList.add("switching");
    document.startViewTransition(set).finished.finally(() => root.classList.remove("switching"));
  });
}

// ---- the header is clear over the room, paper everywhere else ----
const top_ = $("[data-top]"), walk = $("[data-walk]"), colour = $("body[data-tone] .page-head");
let over = null;
const header = () => {
  const room = walk && (walk.classList.contains("live") ? walk : $(".walk-room", walk));      // without the walk, only the picture is dark
  const o = !!room && room.getBoundingClientRect().bottom > 90;
  if (o !== over) { over = o; top_.classList.toggle("over", o); }
  if (colour) top_.classList.toggle("past", colour.getBoundingClientRect().bottom < 60);      // a page that opens on a colour: the header leaves it with you
};
addEventListener("scroll", header, { passive: true });
header();

// ---- the walk into the room (walk.js, home page only) ----
if (walk && window.startWalk && !navigator.connection?.saveData) {
  walkReady = startWalk(walk, { isDark, onSheet: (on) => top_.classList.toggle("glass", on) }) ?? walkReady;
  addEventListener("scroll", () => walk.classList.add("moved"), { once: true, passive: true });      // the cue stops once you have scrolled
}

// ---- the page changes colour with what is in the middle of the screen ----
const toned = $$("main [data-tone]");
if (toned.length && "IntersectionObserver" in window) {
  const inMiddle = new Set();
  let now = "paper", from = null;
  const turn = (t) => {
    if (t === now) return;
    now = t;
    top_.dataset.tone = t;
    const sheet = document.createElement("div"), before = $$(".tone-bg");
    sheet.className = "tone-bg";
    sheet.dataset.tone = t;
    document.body.prepend(...before, sheet);
    const done = () => before.forEach((b) => b.remove());                    // the old colour stays underneath until the new one covers it
    sheet.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 900, easing: "cubic-bezier(.33, 0, .2, 1)" }).finished.then(done, () => {});
  };
  const watch = new IntersectionObserver((es) => {
    es.forEach((e) => (e.isIntersecting ? inMiddle.add(e.target) : inMiddle.delete(e.target)));
    const next = [...inMiddle].at(-1) ?? null;
    if (next && from && next.contains(from)) return;                           // in the gap between two rows of one section: keep the last row's colour
    from = next;
    turn(next?.dataset.tone ?? "paper");
  }, { rootMargin: "-52% 0px -47% 0px" });
  toned.forEach((el) => watch.observe(el));
}

// ---- the five tickets flip down from their line, once (W18) ----
// Side by side, the row starts when 60% of it is on screen and each ticket follows the one before. Stacked (70rem and
// below), each ticket starts on its own as it comes into view. Nothing is hidden unless it is about to be drawn.
const rings = $(".path-row");
if (rings && "IntersectionObserver" in window) {
  const items = $$("li", rings), stacked = matchMedia("(max-width: 70rem)").matches;
  const draw = (li, i) => { li.style.setProperty("--i", i); li.classList.add("drawn"); };
  if (rings.getBoundingClientRect().top > innerHeight * .4) {          // still below: draw it when it arrives
    rings.classList.add("draw-wait");
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (!e.isIntersecting) return;
      if (e.target === rings) items.forEach(draw); else draw(e.target, 0);
      io.unobserve(e.target);
    }), { threshold: .6, rootMargin: "99999px 0px 0px 0px" });      // above the screen counts as seen, so a quick scroll past never leaves one hidden
    (stacked ? items : [rings]).forEach((el) => io.observe(el));
  }
}

// ---- things arrive once, quietly ----
if ("IntersectionObserver" in window) {
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -12% 0px" });
  $$(".split-head, .row, .head, .cells, .cells3, .old-head, .old-lead, .pillars > li, .slab, .view-words > *, .fig-big, .fig-side > div, .close h2, .close .outer > div, .head-pic, .qgroup, .qa, .chap-head, .wait-head, .wall li, .aft .f-words, .fcard, .tied a").forEach((el) => {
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

// ---- a picture you click becomes the top of the page it opens, where the browser can do that between pages ----
addEventListener("click", (e) => {
  const a = e.target.closest?.("a[href^='/']");
  if (!a || e.defaultPrevented || e.ctrlKey || e.metaKey || e.shiftKey) return;
  const pic = $(".shot", a) ?? $(".shot", a.closest(".fcard, .st, .aft") ?? a), head = $(".head-shot .shot");
  if (!pic || pic === head) return;
  if (head) head.style.viewTransitionName = "none";
  $$("[data-flies]").forEach((p) => { p.style.viewTransitionName = ""; delete p.dataset.flies; });
  pic.dataset.flies = "";
  pic.style.viewTransitionName = "shot";
});

// ---- menu, print, enquiry ----
const menu = $(".menu");
if (menu) {
  addEventListener("keydown", (e) => { if (e.key === "Escape" && menu.open) { menu.open = false; $("summary", menu).focus(); } });
  addEventListener("click", (e) => { if (menu.open && !menu.contains(e.target)) menu.open = false; });
}
// ---- the app is up only in the evening: outside those hours, say so instead of opening a page that can't answer ----
const open = document.body.dataset.hours && JSON.parse(document.body.dataset.hours), signIn = $("[data-try]")?.href;
if (open && signIn && window.HTMLDialogElement) {
  const isOpen = () => { const h = (Date.now() / 36e5 + 5.5) % 24; return h >= open.from && h < open.to; };      // India time, wherever the visitor is
  const hours = Object.assign(document.createElement("dialog"), { className: "hours" });
  hours.setAttribute("aria-labelledby", "hours-title");
  hours.setAttribute("aria-describedby", "hours-text");
  hours.innerHTML = `<h2 id="hours-title">Testing is closed right now</h2>
<p id="hours-text">It is open only from ${open.words}, India time. Please come back then. If you want early access, you can email us.</p>
<p class="pair"><a class="btn btn-main" href="mailto:${open.email}?subject=${encodeURIComponent(`${open.name}: early access`)}">Email us for early access</a> <button class="btn btn-line" type="button" data-hours-close>Close</button></p>
<p class="form-copy"><span>${open.email}</span> <button class="btn-copy" type="button" data-copy="${open.email}" hidden>Copy address</button></p>`;
  document.body.append(hours);
  addEventListener("click", (e) => {
    if (e.target.closest?.("a")?.href !== signIn || isOpen()) return;
    e.preventDefault();
    if (menu) menu.open = false;
    window.lenis?.stop();
    hours.showModal();
  }, true);
  hours.addEventListener("click", (e) => {      // the button, or the dimmed page around the box
    const b = hours.getBoundingClientRect(), outside = e.target === hours && (e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom);
    if (outside || e.target.closest("[data-hours-close]")) hours.close();
  });
  hours.addEventListener("close", () => window.lenis?.start());
}
const print = $("[data-print]");
if (print) { print.hidden = false; print.addEventListener("click", () => window.print()); }

const shuffle = $("[data-shuffle]");   // so the first answer isn't chosen for being first
if (shuffle) {
  const last = $("[data-last]", shuffle), mid = $$("option", shuffle).slice(1, -1);
  mid.map((o) => [Math.random(), o]).sort((a, b) => a[0] - b[0]).forEach(([, o]) => shuffle.insertBefore(o, last));
}
// Where this visit started, kept only in this tab, and shown in the enquiry before it is sent.
// Campaign tags only: no click IDs such as gclid, which identify one ad click (the review of 22 December 2026, W32).
try {
  if (!sessionStorage.arrival) {
    const q = new URLSearchParams(location.search), ref = document.referrer ? new URL(document.referrer) : null;
    const from = ref && ref.host !== location.host ? ref.host : "";
    const camp = ["utm_source", "utm_medium", "utm_campaign"].map((k) => q.get(k) && `${k.replace("utm_", "")}=${q.get(k)}`).filter(Boolean).join(", ");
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
  const msg = f.get("Message");
  const body = [...f].filter(([k, v]) => v && k !== "Message").map(([k, v]) => `${k}: ${v}`).join("\n") + (msg ? `\n\n${msg}` : "") + (how ? `\n\n--\n${how}` : "");
  const subject = form.dataset.subject || `WePrepare: ${f.get("I am")}`;
  location.href = `${form.getAttribute("action")}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
});
// For people with no email program: the address, copied. Without the script the address is still there to select.
for (const b of $$("[data-copy]")) {
  b.hidden = false;
  b.addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(b.dataset.copy); b.textContent = "Copied"; }
    catch { getSelection().selectAllChildren(b.previousElementSibling); }
  });
}
