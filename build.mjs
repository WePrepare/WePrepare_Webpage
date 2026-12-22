// Builds the site into dist/. No packages: `node build.mjs`.
// It also refuses to build a page that breaks one of the site's own rules (see check()).
import { createHash } from "node:crypto";
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { site } from "./site.config.mjs";
import { figures } from "./data/figures.mjs";
import { clips, recorded } from "./data/story.mjs";
import { features } from "./data/features.mjs";
import { layout } from "./src/layout.mjs";
import { esc } from "./src/components.mjs";

const root = dirname(fileURLToPath(import.meta.url));
const live = join(root, "dist");
const dist = join(root, `.build-${process.pid}`);   // assembled here, then swapped in, so two builds can't collide
process.on("exit", () => { try { rmSync(dist, { recursive: true, force: true }); } catch { /* nothing left */ } });   // a failed build leaves nothing behind
const problems = [], warnings = [];
const today = new Date().toISOString().slice(0, 10);
const text = (html) => html.replace(/<(script|style)[\s\S]*?<\/\1>/g, " ").replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/\s+/g, " ").trim();
// A page as plain Markdown: headings, paragraphs, lists and tables, without menus, pictures or scripts.
const asText = (html) => html.slice(html.indexOf("<main"), html.indexOf("</main>")).replace(/<(script|style|svg|nav|video|button)[\s\S]*?<\/\1>/g, "").replace(/<img [^>]*>/g, "").replace(/<p class="walk-cue[\s\S]*?<\/p>/g, "").replace(/(<\/(?:dl|p|div|h3)>)<a class="more"[\s\S]*?<\/a>/g, "$1")
  .replace(/<caption>([\s\S]*?)<\/caption>/g, "").replace(/<tr>([\s\S]*?)<\/tr>/g, (_, r) => `\n| ${[...r.matchAll(/<t[hd][^>]*>([\s\S]*?)<\/t[hd]>/g)].map((m) => text(m[1])).join(" | ")} |`)
  .replace(/<\/thead>/g, (m, at, all) => "\n|" + " --- |".repeat((all.slice(all.lastIndexOf("<thead", at), at).match(/\|/g) ?? []).length - 1 || 1))
  .replace(/<h([1-4])[^>]*>([\s\S]*?)<\/h\1>/g, (_, n, t) => `\n\n${"#".repeat(+n)} ${text(t.replace(/<br>/g, " "))}\n\n`).replace(/<li[^>]*>(?=\s*<(a|h\d)[ >])/g, "\n").replace(/<li[^>]*>/g, "\n- ").replace(/<\/b>\s*<span>/g, ": ").replace(/(<\/(?:span|b|a|p|div)>)(?=<(?:span|b|a)[ >])/g, "$1 ").replace(/<dt[^>]*>([\s\S]*?)<\/dt>/g, (_, t) => `\n- **${text(t)}**: `).replace(/<(p|dd|blockquote|figcaption|cite|div|section|table|summary)[ >]/g, "\n$&").replace(/<br>/g, " ")
  .replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&nbsp;/g, " ").replace(/[ \t]+/g, " ").replace(/ ?\n ?/g, "\n").replace(/(\*\*:) ?\n+/g, "$1 ").replace(/\n- \n+/g, "\n- ").replace(/\n{3,}/g, "\n\n").trim();
const hash = (s) => createHash("sha256").update(s).digest("hex").slice(0, 12);

// ---- figures ----
for (const [k, f] of Object.entries(figures)) {
  for (const need of ["value", "label", "method", "limit", "source", "date"]) if (!f[need]) problems.push(`figure ${k} has no ${need}`);
  if ((Date.now() - Date.parse(f.date)) / 864e5 > 120) warnings.push(`figure ${k} was measured on ${f.date}: measure it again`);
}

// ---- messaging: a pillar cannot ship without proof ----
for (const p of site.pillars) {
  for (const need of ["label", "title", "line", "href"]) if (!p[need]) problems.push(`pillar ${p.label ?? "?"} has no ${need}`);
  if (!(p.proof?.quote?.trim() && p.proof?.who) && !figures[p.proof?.figure]) problems.push(`pillar ${p.label} has no proof (a quote with who said it, or a figure)`);
}
for (const f of site.founders) if (!f.bio) warnings.push(`${f.name} has no one-line bio yet, so pages are signed by the team`);
for (const f of site.founders) for (const [k, what] of [["built", "what they build"], ["thinks", "what WePrepare means to them"]]) if (!f[k]) warnings.push(`${f.name} has no line yet for ${what}, so /about/ shows a placeholder`);
if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(site.teamEmail ?? "")) problems.push("site.teamEmail is missing: the contact form, the footer and /brief/ would have nowhere to send to");

// ---- pages ----
const pages = (await Promise.all(readdirSync(join(root, "src/pages")).filter((f) => f.endsWith(".mjs")).map((f) => import(pathToFileURL(join(root, "src/pages", f)))))).flatMap((m) => m.default);

// A page's dates live in data/dates.json. "Last changed" moves only when its words change.
const datesFile = join(root, "data/dates.json");
const dates = existsSync(datesFile) ? JSON.parse(readFileSync(datesFile, "utf8")) : {};

mkdirSync(join(dist, "assets"), { recursive: true });
cpSync(join(root, "src/assets"), join(dist, "assets"), { recursive: true });
const version = hash(readFileSync(join(root, "src/assets/site.css"), "utf8") + readFileSync(join(root, "src/assets/site.js"), "utf8") + readFileSync(join(root, "src/assets/walk.js"), "utf8"));

// Captions, from the same timings as the transcripts.
const stamp = (s) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${(s % 60).toFixed(3).padStart(6, "0")}`;
for (const c of Object.values(clips))
  writeFileSync(join(dist, `assets/video/${c.file}.vtt`), "WEBVTT\n\n" + c.lines.map(([a, b, who, t]) => `${stamp(a)} --> ${stamp(b)}\n<v ${who}>${who}: ${t}`).join("\n\n") + "\n");

const org = { "@type": "Organization", "@id": site.url + "/#org", name: site.name, url: site.url + "/", description: site.description, logo: site.url + "/assets/img/icon-180.png", sameAs: site.profiles, contactPoint: { "@type": "ContactPoint", contactType: "customer support", email: site.teamEmail, url: site.url + "/contact/", availableLanguage: "English" }, founder: site.founders.map((f) => ({ "@type": "Person", name: f.name, jobTitle: f.title, ...(f.linkedin || f.github ? { sameAs: [f.linkedin, f.github].filter(Boolean) } : {}) })) };
const built = [];
// The address of a feature's picture, morning light, at a size search engines like.
const imageUrl = (f) => `${site.url}/assets/${f.pic.dir ?? "feature"}/${f.pic.name ?? f.pic}-light-${process.env.DRAFT_PICTURES && !f.pic.dir ? "900" : "1920"}.webp`;
for (const page of pages) {
  if (page.redirect) {      // an old address that now only forwards: no page, no schema, not in the sitemap
    const to = esc(page.redirect);
    const file = join(dist, page.path, "index.html");
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, `<!doctype html>\n<html lang="${site.locale}"><head><meta charset="utf-8"><title>${esc(site.name)}</title><meta name="robots" content="noindex"><link rel="canonical" href="${to}"><meta http-equiv="refresh" content="0; url=${to}"></head><body><p><a href="${to}">Go on to ${esc(site.name)}</a></p></body></html>\n`);
    if (!/localhost|127\.0\.0\.1/.test(site.url)) warnings.push(`${page.path} forwards to ${page.redirect} with a page. For a real 301, add the redirect route that render.yaml describes`);
    continue;
  }
  const ctx = { faqs: [], clips: [] };
  const body = page.body(ctx);
  const h = hash(text(body));
  const d = (dates[page.path] ??= { published: today, modified: today, hash: h });
  if (d.hash !== h) Object.assign(d, { hash: h, modified: today });

  const url = site.url + page.path;
  const ld = [];
  if (!page.noindex) {
    if (page.path === "/") ld.push({ "@context": "https://schema.org", "@graph": [org, { "@type": "SoftwareApplication", "@id": site.url + "/#app", name: site.name, applicationCategory: "EducationalApplication", applicationSubCategory: site.category, operatingSystem: "Web browser on a laptop or desktop", url: site.url + "/", description: site.description, inLanguage: "en", datePublished: d.published, dateModified: d.modified, author: { "@id": org["@id"] }, publisher: { "@id": org["@id"] }, audience: { "@type": "EducationalAudience", educationalRole: "student" }, featureList: features.map((f) => `${f.name}: ${f.does}`), screenshot: `${site.url}/assets/app/note-light-1920.webp` }, { "@type": "WebSite", name: site.name, url: site.url + "/", dateModified: d.modified, publisher: { "@id": org["@id"] } }] });
    else ld.push({ "@context": "https://schema.org", "@type": page.schema ?? "Article", headline: page.ogTitle ?? page.title, description: page.description, url, datePublished: d.published, dateModified: d.modified, image: page.pictures?.length ? page.pictures.slice(0, 3).map((f) => imageUrl(f)) : site.url + "/assets/img/og.jpg", author: page.author ? { "@type": "Person", name: page.author } : org, publisher: org });
    if (ctx.faqs.length) ld.push({ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: ctx.faqs.map((f) => ({ "@type": "Question", name: text(f.question), acceptedAnswer: { "@type": "Answer", text: text(f.answer) } })) });
    if (page.crumbs) ld.push({ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: page.crumbs.map(([p, n], i) => ({ "@type": "ListItem", position: i + 1, name: n, item: site.url + p })) });
    if (page.list) ld.push({ "@context": "https://schema.org", "@type": "ItemList", name: page.ogTitle ?? page.title, numberOfItems: page.list.length, itemListElement: page.list.map((f, i) => ({ "@type": "ListItem", position: i + 1, name: f.name, description: f.line, url: site.url + f.href, image: imageUrl(f) })) });
    for (const c of ctx.clips) ld.push({ "@context": "https://schema.org", "@type": "VideoObject", name: c.title, description: `${c.title}. A recording of ${site.name} with a sample student.`, uploadDate: recorded, duration: `PT${c.seconds}S`, thumbnailUrl: `${site.url}/assets/img/poster-${c.file}.webp`, contentUrl: `${site.url}/assets/video/${c.file}.mp4`, transcript: c.lines.map((l) => `${l[2]}: ${l[3]}`).join(" ") });
  }
  const html = layout(page, body, { version, jsonld: ld, dates: d, bare: page.bare });
  const file = page.path.endsWith("/") ? join(dist, page.path, "index.html") : join(dist, page.path);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, html);
  built.push({ page, html, ld, faqs: ctx.faqs });
}
writeFileSync(datesFile, JSON.stringify(dates, null, 1) + "\n");

// ---- files for crawlers ----
const open = built.filter((b) => !b.page.noindex);
writeFileSync(join(dist, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${open.map((b) => `<url><loc>${site.url}${b.page.path}</loc><lastmod>${dates[b.page.path].modified}</lastmod>${(b.page.pictures ?? []).map((f) => `<image:image><image:loc>${imageUrl(f)}</image:loc></image:image>`).join("")}</url>`).join("\n")}\n</urlset>\n`);
// Everyone may read the public pages: search engines, AI assistants, and the crawlers that collect text for
// training models (the team's decision, 8 December 2026). "*" already says so. Each is also named, because some
// hosts and tools look for the name. tools/crawlers.mjs checks that the live site really lets them in.
const CRAWLERS = {
  "Search engines": ["Googlebot", "Bingbot", "DuckDuckBot", "Applebot", "YandexBot"],
  "AI assistants, when they search or open a page to answer someone": ["OAI-SearchBot", "ChatGPT-User", "Claude-SearchBot", "Claude-User", "PerplexityBot", "Perplexity-User", "DuckAssistBot", "MistralAI-User"],
  "AI companies, for their models": ["GPTBot", "ClaudeBot", "Google-Extended", "Applebot-Extended", "meta-externalagent", "Amazonbot", "CCBot"],
};
writeFileSync(join(dist, "robots.txt"), site.hidden
  ? "# This copy is only for people with the link. Crawlers may read it, which is how link previews work, but every page asks not to be listed.\nUser-agent: *\nAllow: /\n"
  : `# Every page here is public and may be read, quoted with a link, and listed.\n\n${Object.entries(CRAWLERS).map(([what, names]) => `# ${what}\n${names.map((n) => `User-agent: ${n}`).join("\n")}\nAllow: /`).join("\n\n")}\n\n# Everyone else\nUser-agent: *\nAllow: /\n\nSitemap: ${site.url}/sitemap.xml\n`);
writeFileSync(join(dist, `${site.indexNowKey}.txt`), site.indexNowKey);

// ---- RSS feed: every public page, newest change first, so readers and AI tools can see what changed ----
if (!site.hidden) {
  const x = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const rfc = (d) => new Date(`${d}T00:00:00Z`).toUTCString();
  const items = [...open].sort((a, b) => dates[b.page.path].modified.localeCompare(dates[a.page.path].modified) || a.page.path.localeCompare(b.page.path));
  writeFileSync(join(dist, "feed.xml"), `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">\n<channel>\n<title>${x(site.name)}: pages and when they changed</title>\n<link>${site.url}/</link>\n<atom:link href="${site.url}/feed.xml" rel="self" type="application/rss+xml"/>\n<description>${x(site.description)}</description>\n<language>en</language>\n<lastBuildDate>${rfc(lastModifiedAll(items))}</lastBuildDate>\n${items.map((b) => `<item><title>${x(text(b.page.ogTitle ?? b.page.title))}</title><link>${site.url}${b.page.path}</link><guid isPermaLink="true">${site.url}${b.page.path}</guid><pubDate>${rfc(dates[b.page.path].modified)}</pubDate><description>${x(b.page.description)}</description></item>`).join("\n")}\n</channel>\n</rss>\n`);
}
function lastModifiedAll(list) { return list.map((b) => dates[b.page.path].modified).sort().at(-1); }
writeFileSync(join(dist, "llms.txt"), `# ${site.name}\n\n> ${site.description}\n\n${site.positioning}\n\nWePrepare is not a hiring or screening tool for employers, not an exam test series, and not an assistant for use during a real interview. It is new: no college has used it yet. The panel speaks English only.\n\n## What it does\n\n${features.map((f) => `- [${f.name}](${site.url}${f.href}): ${text(f.line)} Limit: ${text(f.not)}.`).join("\n")}\n\n## Pages\n\n${open.map((b) => `- [${text(b.page.title)}](${site.url}${b.page.path}): ${b.page.description}`).join("\n")}\n\n## Everything in one file\n\n- [The text of every page](${site.url}/llms-full.txt)\n`);
writeFileSync(join(dist, "llms-full.txt"), `# ${site.name}: the text of every page\n\n${site.positioning}\n\n${open.map((b) => `---\n\nAddress: ${site.url}${b.page.path}\n\n${asText(b.html)}`).join("\n\n")}\n`);

// ---- AI discovery files: the same facts as llms.txt, as data and as a one-line policy ----
const lastModified = open.map((b) => dates[b.page.path].modified).sort().at(-1);
const seenQ = new Set();
const allFaqs = open.flatMap((b) => b.faqs).map((f) => ({ question: text(f.question), answer: text(f.answer) })).filter((f) => !seenQ.has(f.question) && seenQ.add(f.question));
const json = (name, data) => { mkdirSync(join(dist, "ai"), { recursive: true }); writeFileSync(join(dist, "ai", name), JSON.stringify(data, null, 2) + "\n"); };
json("summary.json", { name: site.name, category: site.category, description: site.description, url: site.url + "/", language: "en", audience: "Students preparing for campus placements", notFor: ["Hiring or screening candidates for employers", "Exam test series", "Help during a real interview"], contact: site.url + "/contact/", fullText: site.url + "/llms-full.txt", lastModified });
json("faq.json", { name: site.name, url: site.url + "/questions/", lastModified, faqs: allFaqs });
json("service.json", { name: site.name, url: site.url + "/", description: site.description, capabilities: features.map((f) => ({ name: f.name, description: text(f.line), limit: text(f.not), url: site.url + f.href })) });
mkdirSync(join(dist, ".well-known"), { recursive: true });
writeFileSync(join(dist, ".well-known/ai.txt"), site.hidden
  ? "# This copy is only for people with the link. Please do not list, quote or train on it.\nUser-Agent: *\nDisallow: /\n"
  : `# ${site.name}: what AI assistants and crawlers may do here.\n# Every public page may be read, quoted with a link, and used to answer people's questions.\n# Training use follows the team's decision of 8 December 2026, the same as robots.txt.\nUser-Agent: *\nAllow: /\n\nSummary: ${site.url}/ai/summary.json\nFAQ: ${site.url}/ai/faq.json\nServices: ${site.url}/ai/service.json\nLlms: ${site.url}/llms.txt\nSitemap: ${site.url}/sitemap.xml\n`);

// ---- the site's own rules ----
const BANNED = [[/amrita/i, "a college's name"], [/final[- ]year project/i, "“final-year project”"], [/mnemos/i, "the old name"], [/₹|\brupees?\b|\bINR\b/i, "a price"], [/\bfree\b(?! up)/i, "“free”: student pricing isn't decided"], [/\bseamless|\bunlock|\bempower|\belevate|\brevolution|\bcutting-edge|\bleverage/i, "a filler word"], [/\bguaranteed?\b(?! one)/i, "a guarantee"], [/we ?prepare/i, null]];
const paths = new Set(pages.map((p) => p.path));
const links = new Map();
for (const { page, html, ld, faqs } of built) {
  const bad = (m) => problems.push(`${page.path}: ${m}`);
  const words = text(html);
  if ((html.match(/<h1[\s>]/g) ?? []).length !== 1) bad("needs exactly one h1");
  let last = 0;
  for (const m of html.slice(html.indexOf("<main")).split("<footer")[0].matchAll(/<h([1-6])[\s>]/g)) { if (+m[1] > last + 1) bad(`heading jumps from h${last} to h${m[1]}`); last = +m[1]; }
  const title = html.match(/<title>(.*?)<\/title>/)[1];
  if (text(title).length > 75) bad(`title is ${text(title).length} characters`);
  if (page.description.length < 70 || page.description.length > 160) bad(`description is ${page.description.length} characters (70 to 160)`);
  for (const [re, what] of BANNED) if (what && re.test(words)) bad(`contains ${what}: “${words.match(re)[0]}”`);
  for (const m of words.replace(/[\w-]+(\.[\w-]+)+/g, " ").matchAll(/\bwe ?prepare\b/gi)) if (m[0] !== "WePrepare") bad(`the name is written “${m[0]}”`);      // web addresses aside
  for (const m of html.matchAll(/<img [^>]*>/g)) if (!/ width="/.test(m[0]) || !/ height="/.test(m[0]) || !/ alt="/.test(m[0])) bad(`image without size or alt: ${m[0].slice(0, 80)}`);
  for (const m of html.matchAll(/(?:src|poster)="(\/[^"?]+)/g)) if (!existsSync(join(dist, m[1]))) bad(`missing file ${m[1]}`);
  for (const m of html.matchAll(/srcset="([^"]+)"/g)) for (const part of m[1].split(",")) { const f = part.trim().split(/\s+/)[0]; if (!existsSync(join(dist, f))) bad(`missing size ${f}`); }
  const out = new Set();
  for (const m of html.matchAll(/href="(\/[^"?]*)/g)) {
    const [p, anchor] = m[1].split("#");
    if (p.startsWith("/assets/") || p === "/feed.xml") { if (!existsSync(join(dist, p))) bad(`missing file ${p}`); continue; }
    if (!paths.has(p)) bad(`link to a page that doesn't exist: ${p}`);
    else if (anchor && !built.find((b) => b.page.path === p).html.includes(`id="${anchor}"`)) bad(`link to a missing part: ${m[1]}`);
    out.add(p);
  }
  links.set(page.path, out);
  for (const j of ld) JSON.parse(JSON.stringify(j));
  for (const f of faqs) if (!words.includes(text(f.answer))) bad(`answer in the schema isn't on the page: ${f.question}`);
  if (!page.noindex && !html.includes(site.signIn)) bad("no way to the sign-in page");
  for (const m of html.matchAll(/mailto:([^"?,]+)/g)) if (m[1] !== site.teamEmail) bad(`an address other than the team's: ${m[1]}`);      // no personal inboxes on a public page
}
// every page within three clicks of home
let reach = new Set(["/"]);
for (let i = 0; i < 3; i++) reach = new Set([...reach].flatMap((p) => [p, ...(links.get(p) ?? [])]));
for (const { page } of open) if (!reach.has(page.path)) problems.push(`${page.path}: more than three clicks from home`);
if (!/localhost|127\.0\.0\.1/.test(site.url) && /localhost|127\.0\.0\.1/.test(site.signIn)) problems.push("this copy is for the web, but APP_SIGNIN_URL points at this computer");
// The security headers live in render.yaml. Every inline script has to be listed in its policy, or a browser
// refuses the script once the policy is enforced.
const blueprint = readFileSync(join(root, "render.yaml"), "utf8");
const header = (name) => blueprint.match(new RegExp(`name: ${name}\\s+value: "?([^"\\n]+)"?`))?.[1] ?? "";
const policy = header("Content-Security-Policy(?:-Report-Only)?"), policyName = blueprint.includes("name: Content-Security-Policy-Report-Only") ? "Content-Security-Policy-Report-Only" : "Content-Security-Policy";
const inline = new Set(built.flatMap(({ html }) => [...html.matchAll(/<script(?![^>]*\b(?:src|type)=)[^>]*>([\s\S]*?)<\/script>/g)].map((m) => `'sha256-${createHash("sha256").update(m[1]).digest("base64")}'`)));
if (!policy) problems.push("render.yaml has no Content-Security-Policy");
for (const h of inline) if (!policy.includes(h)) problems.push(`an inline script isn't allowed by the Content-Security-Policy in render.yaml: add ${h} to its script-src`);

// Netlify and Cloudflare Pages read this file. Another host needs the same settings in its own way.
// Pictures keep their names when they are remade, so a browser may reuse one for a week and checks again after that.
writeFileSync(join(dist, "_headers"), `/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=()
  X-Frame-Options: SAMEORIGIN
  Strict-Transport-Security: ${header("Strict-Transport-Security")}
  ${policyName}: ${policy}
/assets/*
  Cache-Control: public, max-age=604800, stale-while-revalidate=2592000
/assets/fonts/*
  Cache-Control: public, max-age=31536000, immutable
`);

// Swap the new build in. The dev server may be reading the old one, so each step retries,
// and the old copy is moved aside first and cleared afterwards.
const nap = (ms) => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
const retry = (what, fn) => { for (let i = 0; ; i++) { try { return fn(); } catch (e) { if (i > 40) throw new Error(`${what}: ${e.message}`); nap(100); } } };
const aside = `${live}.old-${process.pid}`;
if (existsSync(live)) retry("moving the old build aside", () => renameSync(live, aside));
retry("putting the new build in place", () => renameSync(dist, live));
try { rmSync(aside, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 }); } catch { /* cleared on the next build */ }
for (const f of readdirSync(root)) if (f.startsWith("dist.old-") && f !== `dist.old-${process.pid}`) try { rmSync(join(root, f), { recursive: true, force: true }); } catch { /* still in use */ }

for (const w of warnings) console.warn("warning:", w);
if (problems.length) { console.error(`\n${problems.length} problem(s):\n` + [...new Set(problems)].map((p) => "  " + p).join("\n")); process.exitCode = 1; }
else console.log(`Built ${built.length} pages. “${site.tryLabel}” goes to ${site.signIn}`);
if (!site.appOnline) console.log(`For ${site.url}. The app isn't online, so the button says “${site.tryLabel}” and goes to /try/. Set APP_SIGNIN_URL when it is.`);
if (site.hidden) console.log("Hidden from search engines, because HIDE_FROM_SEARCH is set.");
