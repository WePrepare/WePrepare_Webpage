import { site } from "../site.config.mjs";
import { wordmark, tryButton, longDate, esc, fetchFirst } from "./components.mjs";

const NAV = [
  ["/students/", "For students"],
  ["/colleges/", "For colleges"],
  ["/features/", "Features"],
  ["/demo/", "See it work"],
  ["/questions/", "Questions"],
];

const FOOT = [
  ["Practise", [["/students/", "For students"], ["/features/", "Every feature"], ["/rounds/", "All rounds"], ["/how-it-works/", "How the panel works"], ["/how-answers-are-judged/", "How answers are judged"], ["/demo/", "See it work"]]],
  ["For colleges", [["/colleges/", "Running it for a batch"], ["/colleges/pilot/", "How a pilot works"], ["/brief/", "One page to forward"], ["/compare/", "Ways to practise, compared"], ["/contact/", "Write to us"]]],
  ["Check us", [["/questions/", "Questions, answered"], ["/your-data/", "Where your data goes"], ["/how-we-measure/", "How we measure"], ["/about/", "Who we are"]]],
];

// Shown by site.js when someone presses the main button outside the hours the app is up.
const hoursNote = site.openHours ? `<dialog class="hours" data-hours data-from="${site.openHours.from}" data-to="${site.openHours.to}" aria-labelledby="hours-title" aria-describedby="hours-text">
<h2 id="hours-title">Testing is closed right now</h2>
<p id="hours-text">It is open only from ${site.openHours.words}, India time. Please come back then. If you want early access, you can email us.</p>
<p class="pair"><a class="btn btn-main" href="mailto:${site.teamEmail}?subject=${encodeURIComponent(`${site.name}: early access`)}">Email us for early access</a> <button class="btn btn-line" type="button" data-hours-close>Close</button></p>
<p class="form-copy"><span>${site.teamEmail}</span> <button class="btn-copy" type="button" data-copy="${site.teamEmail}" hidden>Copy address</button></p>
</dialog>
` : "";

export function layout(page, body, { version, jsonld, dates, bare = false }) {
  // Every page opens by naming the category, then where you are in the site.
  if (!page.hero && page.section) {
    const parent = page.parent ? `<a href="${page.parent[0]}">${page.parent[1]}</a> · ` : "";
    body = body.replace("<h1", `<p class="eyebrow">${site.category} · ${parent}${page.section}</p><h1`);
  }
  const title = page.path === "/" ? `${site.name} | ${site.category}` : `${page.title} | ${site.name}`;
  const canonical = site.url + page.path;
  const here = (href) => (page.path === href || (href !== "/" && page.path.startsWith(href)) ? ' aria-current="page"' : "");
  const own = page.pictures?.length === 1 && typeof page.pictures[0].pic === "string" ? page.pictures[0] : null;      // a page about one thing is shared with its picture
  const author = page.author ? site.founders.find((f) => f.name === page.author) : null;
  return `<!doctype html>
<html lang="${site.locale}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(page.description)}">
${page.noindex || site.hidden ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${canonical}">\n<link rel="alternate" hreflang="${site.locale}" href="${canonical}">\n<link rel="alternate" type="application/rss+xml" title="${esc(site.name)}: pages and when they changed" href="/feed.xml">`}
<meta property="og:type" content="website">
<meta property="og:site_name" content="${site.name}">
<meta property="og:title" content="${esc(page.ogTitle ?? page.title)}">
<meta property="og:description" content="${esc(page.description)}">
<meta property="og:url" content="${canonical}">
<meta property="og:image" content="${site.url}/assets/${own ? `og/${own.pic}` : "img/og"}.jpg">
<meta property="og:image:type" content="image/jpeg">
<meta property="og:image:width" content="${own ? 1200 : 2400}">
<meta property="og:image:height" content="${own ? 630 : 1260}">
<meta property="og:image:alt" content="${own ? esc(own.alt) : `An empty chair facing a long table and three leather chairs, with the words: ${site.headline}`}">
<meta property="og:locale" content="${site.locale.replace("-", "_")}">
<meta name="twitter:card" content="summary_large_image">
<meta name="color-scheme" content="light dark">
<script>try{var t=localStorage.getItem("theme");if(t==="light"||t==="dark")document.documentElement.dataset.theme=t}catch(e){}</script>${page.firstPicture ? "\n" + fetchFirst(page.firstPicture) : ""}
<link rel="icon" href="/assets/img/icon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/assets/img/icon-180.png">
<link rel="preload" href="/assets/fonts/albert-sans.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/site.css?v=${version}">
<script src="/assets/vendor/lenis-1.3.30.min.js" defer></script>
${(page.scripts ?? []).map((f) => `<script src="${f}?v=${version}" defer></script>
`).join("")}<script src="/assets/site.js?v=${version}" defer></script>
${jsonld.map((j) => `<script type="application/ld+json">${JSON.stringify(j).replace(/</g, "\\u003c")}</script>`).join("\n")}
</head>
<body${page.tone ? ` data-tone="${page.tone}"` : ""} class="${page.hero ? "has-hero" : "no-hero"} p-${page.path === "/" ? "home" : page.path.split("/")[1] || "x"}">
<a class="skip" href="#main">Skip to the page</a>
<header class="top" data-top><div class="outer">
<a class="brand" href="/"${page.path === "/" ? ' aria-current="page"' : ""} aria-label="${site.name}, home">${wordmark}</a>
<nav class="nav" aria-label="Main">${NAV.map(([h, t]) => `<a href="${h}"${here(h)}>${t}</a>`).join("")}</nav>
<button class="lamp" type="button" data-lamp hidden aria-label="Dark mode" aria-pressed="false"><svg viewBox="0 0 24 24" aria-hidden="true"><circle class="sun" cx="12" cy="12" r="5"/><g class="rays"><path d="M12 1.8v3M12 19.2v3M1.8 12h3M19.2 12h3M4.8 4.8l2.1 2.1M17.1 17.1l2.1 2.1M4.8 19.2l2.1-2.1M17.1 6.9l2.1-2.1"/></g><path class="moon" d="M20.4 14.6A8.6 8.6 0 0 1 9.4 3.6a8.6 8.6 0 1 0 11 11Z"/></svg></button>
${tryButton("btn-small")}
<details class="menu"><summary aria-label="Menu"><span></span><span></span></summary><nav aria-label="Menu"><a class="menu-try" href="${site.signIn}" data-try>${site.tryLabel}</a>${NAV.concat([["/contact/", "Write to us"]]).map(([h, t]) => `<a href="${h}"${here(h)}>${t}</a>`).join("")}</nav></details>
</div></header>
<main id="main">
${body}
${bare && page.path !== "/" ? "" : `<div class="inner signed"><p>Written by ${author ? `${author.name}, ${author.title.toLowerCase()} of ${site.name}` : `the ${site.name} team`}. First published <time datetime="${dates.published}">${longDate(dates.published)}</time>. Last changed <time datetime="${dates.modified}">${longDate(dates.modified)}</time>. <a href="/contact/">Tell us if something here is wrong</a>.</p></div>`}
</main>
<footer class="foot"><div class="outer">
<div class="foot-lead"><p class="foot-name">${wordmark}</p><p>${site.description}</p><p>The interviewers, their faces and their voices are AI-generated. Students shown are sample students.</p></div>
${FOOT.map(([h, ls]) => `<nav aria-label="${h}"><h2>${h}</h2>${ls.map(([href, t]) => `<a href="${href}"${here(href)}>${t}</a>`).join("")}</nav>`).join("")}
<p class="foot-end"><span>© ${new Date().getFullYear()} ${site.name}</span> <a href="mailto:${site.teamEmail}">Email the founders</a> <a href="${site.profiles[0]}">GitHub</a></p>
</div></footer>
${hoursNote}</body>
</html>`;
}
