import { site } from "../site.config.mjs";
import { figures } from "../data/figures.mjs";
import { clips } from "../data/story.mjs";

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
  return `<figure class="clip"><video${c.dark ? ' class="is-dark"' : ""} controls playsinline preload="${eager ? "metadata" : "none"}" width="${c.width}" height="${c.height}" poster="/assets/img/poster-${c.file}.webp" aria-label="${esc(c.title)}">
<source src="/assets/video/${c.file}.mp4" type="video/mp4"><track kind="captions" srclang="en" label="English" src="/assets/video/${c.file}.vtt"></video>
<figcaption>${c.title}. ${c.seconds} seconds, with sound. Varun is a sample student, and every face and voice is AI-generated.</figcaption>
${transcript ? `<details class="transcript"><summary>Read what is said</summary><dl>${lines.map((l) => `<div><dt>${l.who}</dt><dd>${l.who === "Varun" ? said(l.text) : `“${l.text}”`}</dd></div>`).join("")}</dl></details>` : ""}</figure>`;
}

/** A still in both themes. CSS shows one; the hidden one is lazy, so it is never downloaded. */
const pair = (light, dark, w, h, alt, attrs = "") =>
  [["light", light], ["dark", dark]].map(([t, src]) => `<img class="on-${t}" src="${src}" width="${w}" height="${h}" alt="${esc(alt)}" loading="lazy" decoding="async" ${attrs}>`).join("");

const SCREENS = {
  room: [2140, 1110, "The interview room. Dr. Narayan, Professor Murthy and Farah are on screen beside the student's own tile, with the conversation written out on the right."],
  note: [1472, 710, "Notes on one question. Under what was missing or incorrect: claimed that the second key overwrites the first. You said, the second one just overwrites the first one. Then the fix."],
  graph: [1310, 940, "Part of a knowledge graph for a backend developer goal. Hashing and time complexity are marked as in progress; arrays and linked lists are not started."],
};

/** A picture of the room, in the morning and at night. */
export const still = (name, w, h, alt = "", attrs = "") => `<span class="pic">${pair(`/assets/walk/${name}-light.webp`, `/assets/walk/${name}-dark.webp`, w, h, alt, attrs)}</span>`;

/** A figure's value as plain text, for where it is the headline. It links to its method nearby. */
export const figureValue = (key) => {
  if (!figures[key]) throw new Error(`unknown figure: ${key}`);
  return `<a href="/how-we-measure/#${key}">${figures[key].value}</a>`;
};

/** A real capture of the app, taken in its light and its dark theme. */
export function screen(name, caption = "") {
  const s = SCREENS[name];
  if (!s) throw new Error(`unknown screen: ${name}`);
  const [w, h, alt] = s;
  return `<figure class="screen screen-${name}">${pair(`/assets/img/${name}-light.webp`, `/assets/img/${name}-dark.webp`, w, h, alt)}${caption ? `<figcaption>${caption}</figcaption>` : ""}</figure>`;
}
