import { readFileSync } from "node:fs";
import { site } from "../site.config.mjs";
import { figures } from "../data/figures.mjs";
import { clips } from "../data/story.mjs";
import { features, scenes } from "../data/features.mjs";

export const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
export const slug = (s) => s.toLowerCase().replace(/&[a-z]+;/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
export const longDate = (iso) =>
  new Date(iso + "T00:00:00Z").toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

/** The mark: two speech bubbles, one with a voice in it. */
export const mark = (cls = "mark") => `<svg class="${cls}" viewBox="0 0 476 450" aria-hidden="true" focusable="false">
<path class="m-back" d="M103 50 305 8c28-6 53 14 53 43v140c0 20-13 37-32 43L80 366l-40-17C20 340 7 322 7 300V166C7 110 47 62 103 50Z"/>
<path class="m-fold" d="M214 154 160 166c-50 11-87 56-87 108v154l52-60V274c0-54 37-102 89-120Z"/>
<path class="m-front" d="m214 154 182-31c42-7 74 22 74 60v130c0 52-42 94-94 94H193c-30 0-57 12-84 32-20 15-36 4-36-13 0-32 52-40 52-96v-65c0-54 36-102 89-111Z"/>
<g class="m-voice"><rect x="204" y="260" width="25" height="41" rx="12.5"/><rect x="247" y="236" width="25" height="84" rx="12.5"/><rect x="290" y="205" width="25" height="142" rx="12.5"/><rect x="332" y="235" width="25" height="83" rx="12.5"/><rect x="375" y="256" width="25" height="41" rx="12.5"/></g></svg>`;

export const wordmark = `${mark()}<span class="name">WePrepare<span class="stop">.</span></span>`;

/** The one main action. It always has the same name and always goes to the app's sign-in page. */
export const tryButton = (cls = "") => `<a class="btn btn-main ${cls}" href="${site.signIn}" data-try>${site.tryLabel}</a>`;
/** What the test asks of a student, beside the button that starts it. Nothing once the test is over. */
export const trialNote = () => (site.trial ? `<p class="trial-note">${site.trial.hours} ${site.trial.need} <a href="/questions/#getting-started">How to get both</a></p>` : "");
export const link = (href, text) => `<a class="more" href="${href}">${text}</a>`;

/** Words a student said. The highlight is used for nothing else. */
export const said = (text) => `<q class="said">${text}</q>`;

/** A figure with its source and date. Unknown keys fail the build. */
export function figure(key) {
  const f = figures[key];
  if (!f) throw new Error(`unknown figure: ${key}`);
  return `<a class="fig" href="/how-we-measure/#${key}" title="How we measured this, ${longDate(f.date)}">${f.value}</a>`;
}

/** A question, a short answer that stands on its own, then the detail. Feeds the FAQ schema. */
export function qa(ctx, question, answer, detail = "") {
  if (!answer?.trim()) throw new Error(`no short answer for: ${question}`);
  ctx.faqs.push({ question, answer });
  return `<section class="qa" id="${slug(question)}"><h2>${question}</h2><div class="a"><p class="short">${answer}</p>${detail}</div></section>`;
}

/** The three pillars, each with its proof. The build has already refused a pillar without one. */
export function pillars() {
  const proof = (p) => p.figure
    ? `<p class="pillar-proof"><span class="pillar-n">${figures[p.figure].value}</span> ${figures[p.figure].label}. ${link(`/how-we-measure/#${p.figure}`, "How we counted")}</p>`
    : `<blockquote class="pillar-proof"><p>“${p.quote}”</p><cite>${p.who}</cite></blockquote>`;
  return `<ul class="pillars">${site.pillars.map((p) => `<li><p class="pillar-label">${p.label}</p><h3>${p.title}</h3><p class="pillar-line">${p.line}</p>${proof(p.proof)}<a class="more" href="${p.href}">How it works</a></li>`).join("")}
<li class="pillar-end"><p class="pillar-label">See it work</p><p class="pillar-end-line">Four short recordings of real sessions.</p><a class="more" href="/demo/">Watch them</a></li></ul>`;
}

/** The same content as a fold-out, for a page where the questions come last. */
export function fold(ctx, question, answer, detail = "") {
  ctx.faqs.push({ question, answer });
  return `<details class="fold" name="faq"><summary><h3>${question}</h3></summary><div><p>${answer}</p>${detail}</div></details>`;
}

export function table(head, rows, { caption = "", cls = "" } = {}) {
  return `<div class="scroller" tabindex="0" role="region" aria-label="${esc(caption || head.join(", "))}"><table class="${cls}">${caption ? `<caption>${caption}</caption>` : ""}<thead><tr>${head
    .map((h) => `<th scope="col">${h}</th>`)
    .join("")}</tr></thead><tbody>${rows
    .map((r) => `<tr>${r.map((c, i) => (i ? `<td data-label="${esc(head[i].replace(/<[^>]+>/g, ""))}">${c}</td>` : `<th scope="row">${c}</th>`)).join("")}</tr>`)
    .join("")}</tbody></table></div>`;
}

export const steps = (items) => `<ol class="steps">${items.map(([t, d]) => `<li><strong>${t}</strong> ${d}</li>`).join("")}</ol>`;
export const list = (items, cls = "plain") => `<ul class="${cls}">${items.map((i) => `<li>${i}</li>`).join("")}</ul>`;

/** A real recording. It never plays by itself, and its words are on the page. */
export function clip(ctx, key, { transcript = true, eager = false } = {}) {
  const c = clips[key];
  if (!c) throw new Error(`unknown clip: ${key}`);
  ctx.clips.push(c);
  const lines = c.lines.reduce((out, [, , who, text]) => {
    const last = out.at(-1);
    if (last && last.who === who) last.text += " " + text;
    else out.push({ who, text });
    return out;
  }, []);
  return `<figure class="clip"><div class="clip-frame"><video${c.dark ? ' class="is-dark"' : ""} controls playsinline preload="${eager ? "metadata" : "none"}" width="${c.width}" height="${c.height}" poster="/assets/img/poster-${c.file}.webp" aria-label="${esc(c.title)}">
<source src="/assets/video/${c.file}.mp4" type="video/mp4"><track kind="captions" srclang="en" label="English" src="/assets/video/${c.file}.vtt"></video><button class="play" type="button" hidden aria-label="Play: ${esc(c.title)}, ${c.seconds} seconds, with sound"><span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 4.9v14.2c0 .5.5.8.9.5l11-7.1c.4-.2.4-.8 0-1l-11-7.1c-.4-.3-.9 0-.9.5Z"/></svg></span></button></div>
<figcaption>${c.title}. ${c.seconds} seconds, with sound. Varun is a sample student, and every face and voice is AI-generated.</figcaption>
${transcript ? `<details class="transcript"><summary>Read what is said</summary><dl>${lines.map((l) => `<div><dt>${l.who}</dt><dd>${l.who === "Varun" ? said(l.text) : `“${l.text}”`}</dd></div>`).join("")}</dl></details>` : ""}</figure>`;
}

/* Pictures. tools/stills.py writes each one in several widths and lists them in assets/pictures.json;
   these helpers write both themes with every width, and the browser fetches the one its screen needs.
   The build refuses a room picture under 5K (8K for the opening view), and a feature picture or an app screen under 4K. */
const pictures = JSON.parse(readFileSync(new URL("./assets/pictures.json", import.meta.url), "utf8"));
const NEED = { room: (name) => (name === "door" ? 7680 : 5120), app: () => 3840, feature: () => 3840 };
export function pictureSet(dir, name) {
  const l = pictures[`${dir}/${name}-light`], d = pictures[`${dir}/${name}-dark`];
  if (!l || !d) throw new Error(`no ${dir} picture “${name}” in both themes: run tools/stills.py`);
  let widths = l.widths;
  if (l.widths.join() !== d.widths.join()) {
    if (!process.env.DRAFT_PICTURES) throw new Error(`${dir}/${name}: the light and dark sizes differ`);
    widths = l.widths.filter((w) => d.widths.includes(w));
  }
  const need = NEED[dir](name), has = widths.at(-1);
  if (has < need) {
    const msg = `${dir}/${name} is ${has}px wide; the site needs ${need}px`;
    if (process.env.DRAFT_PICTURES) console.warn(`draft only: ${msg}`); else throw new Error(msg);
  }
  return { widths, size: l.size };
}
function picture(dir, name, { alt = "", sizes = "100vw", attrs = "", cls = "pic" } = {}) {
  const { widths, size } = pictureSet(dir, name);
  const def = widths.find((w) => w >= 1920) ?? widths.at(-1);
  const one = (t) => `<img class="on-${t}" src="/assets/${dir}/${name}-${t}-${def}.webp" srcset="${widths.map((w) => `/assets/${dir}/${name}-${t}-${w}.webp ${w}w`).join(", ")}" sizes="${sizes}" width="${size[0]}" height="${size[1]}" alt="${esc(alt)}"${alt ? "" : ' role="presentation"'} loading="lazy" decoding="async" ${attrs}>`;
  return `<span class="${cls}">${one("light")}${one("dark")}</span>`;
}

/** A figure's value as plain text, for where it is the headline. It links to its method. */
export const figureValue = (key) => {
  if (!figures[key]) throw new Error(`unknown figure: ${key}`);
  return `<a href="/how-we-measure/#${key}">${figures[key].value}</a>`;
};

/** For the head of a page that opens with a picture: start fetching it, in the visitor's theme, before the styles have arrived. */
export const fetchFirst = (name) => {
  const { widths } = pictureSet("room", name);
  return `<script>(function(){var t=document.documentElement.dataset.theme||(matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"),l=document.createElement("link");l.rel="preload";l.as="image";l.fetchPriority="high";l.imageSrcset=${JSON.stringify(widths)}.map(function(w){return"/assets/room/${name}-"+t+"-"+w+".webp "+w+"w"}).join(", ");l.imageSizes="100vw";document.head.appendChild(l)})()</script>`;
};

/** The room, morning and night. */
export const still = (name, alt = "", attrs = "", sizes = "100vw") => picture("room", name, { alt, attrs, sizes });

/* The walk's viewpoints: how far into the scroll we reach each one, and the lens we look through there (mm).
   Where each still was taken from, and its shape, come from the 3D scene by way of pictures.json.
   "deep" is how much a still is enlarged where it is used, so each screen fetches a size that stays sharp. */
const WALK = [
  { n: "door", at: 0, view: 30, deep: 1.3 },
  { n: "hall", at: 0.24, view: 27.5, deep: 1.33 },
  { n: "chair", at: 0.41, view: 24.5, deep: 1.33 },
  { n: "seat", at: 0.555, view: 21.4, deep: 1.33 },
  { n: "turn", at: 0.655, view: 25, deep: 1.7 },
  { n: "paper", at: 0.74, view: 35, deep: 1.05 },
];
export const walkShots = () => {
  const shape = (name) => pictures[`room/${name}-shape`] ?? (() => { throw new Error(`no shape for ${name}: run tools/stills.py`); })();
  const stills = WALK.map((k) => {
    const out = { ...k, widths: pictureSet("room", k.n).widths, ...shape(k.n) };
    if (pictures[`room/${k.n}-patch-light`]) out.patch = pictures[`room/${k.n}-patch-light`].crop;
    return out;
  });
  const [l, d] = [pictures["room/paper-light"].sheet, pictures["room/paper-dark"].sheet];
  if (!l || !d) throw new Error("the paper still has no measured sheet: run tools/stills.py");
  // Your chair is a picture of its own, taken from four points on the way, because you pass so close to it.
  const chairs = ["door", "hall", "pass", "over"].map((n) => {
    if (!["light", "dark"].every((t) => pictures[`room/${n}-mine-${t}`])) throw new Error(`no picture of your chair from “${n}”: run tools/stills.py`);
    return { n, ...shape(`${n}-mine`) };
  });
  return JSON.stringify({ stills, chairs, sheet: l.map((v, i) => Math.round(((v + d[i]) / 2) * 1e4) / 1e4) });
};

const SCREENS = {
  note: "Notes on one question. Under what was missing or incorrect: claimed that the second key overwrites the first. You said, the second one just overwrites the first one. Then the fix.",
  graph: "Part of a knowledge graph for a backend developer goal. Hashing and time complexity are marked as in progress; arrays and linked lists are not started.",
};

/** A real capture of the app, taken in its light and its dark theme. */
export function screen(name, caption = "") {
  if (!SCREENS[name]) throw new Error(`unknown screen: ${name}`);
  return `<figure class="screen screen-${name}">${picture("app", name, { alt: SCREENS[name], sizes: "(max-width: 56rem) 92vw, 58rem" })}${caption ? `<figcaption>${caption}</figcaption>` : ""}</figure>`;
}

/** The picture of a feature, or one of the extra scenes. Its description comes from data/features.mjs. */
export function shot(f, sizes, attrs = "") {
  const pic = typeof f === "string" ? f : f.pic, alt = typeof f === "string" ? scenes[f] : f.alt;
  if (!alt) throw new Error(`no description for the picture “${f.id ?? f}”`);
  return picture(pic.dir ?? "feature", pic.name ?? pic, { alt, sizes, attrs, cls: "pic shot" });
}

/** Every feature with what it does, what you get and what it doesn't do, as a real table. */
export const featureTable = (list = features) => table(["Feature", "What it does", "What you get", "What it doesn’t do"],
  list.map((f) => [`<a href="${f.href}">${f.name}</a>`, f.does, f.gets, f.not]), { cls: "ftable", caption: "Checked against the app on 8 December 2026" });
