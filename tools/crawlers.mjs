// Can search engines and AI assistants read the live site?   node tools/crawlers.mjs [address]
// Fetches robots.txt, the sitemap and every page in it the way each crawler does: with its name, and without running
// any script. Each page must answer 200, carry its words in the HTML, and not ask to be left out.
// A host's firewall can turn a crawler away even when robots.txt welcomes it, and only this shows it.
const base = (process.argv[2] ?? "https://weprepare.onrender.com").replace(/\/$/, "");

const AGENTS = {
  Googlebot: "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)",
  Bingbot: "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; bingbot/2.0; +http://www.bing.com/bingbot.htm) Chrome/120.0.0.0 Safari/537.36",
  "OAI-SearchBot": "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; OAI-SearchBot/1.0; +https://openai.com/searchbot)",
  "ChatGPT-User": "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko); compatible; ChatGPT-User/1.0; +https://openai.com/bot",
  GPTBot: "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko); compatible; GPTBot/1.1; +https://openai.com/gptbot",
  "Claude-SearchBot": "Mozilla/5.0 (compatible; Claude-SearchBot/1.0; +https://www.anthropic.com)",
  ClaudeBot: "Mozilla/5.0 (compatible; ClaudeBot/1.0; +claudebot@anthropic.com)",
  PerplexityBot: "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; PerplexityBot/1.0; +https://perplexity.ai/perplexitybot)",
  Applebot: "Mozilla/5.0 (compatible; Applebot/0.1; +http://www.apple.com/go/applebot)",
  "meta-externalagent": "meta-externalagent/1.1 (+https://developers.facebook.com/docs/sharing/webmasters/crawler)",
  "WhatsApp link preview": "WhatsApp/2.23.20.0",
};
const get = (path, agent) => fetch(base + path, { headers: { "user-agent": agent }, redirect: "follow" }).then(async (r) => ({ status: r.status, text: await r.text() })).catch((e) => ({ status: e.message, text: "" }));
const words = (html) => html.replace(/<(script|style)[\s\S]*?<\/\1>/g, " ").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim().split(" ").length;

const map = await get("/sitemap.xml", AGENTS.Googlebot);
const pages = [...map.text.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname);
if (!pages.length) { console.error("No pages in the sitemap:", map.status); process.exit(1); }
console.log(`${base}: ${pages.length} pages in the sitemap`);
let bad = 0;
for (const [name, agent] of Object.entries(AGENTS)) {
  const robots = await get("/robots.txt", agent), problems = [];
  if (robots.status !== 200) problems.push(`robots.txt: ${robots.status}`);
  if (/^\s*disallow:\s*\/\s*$/im.test(robots.text)) problems.push("robots.txt turns someone away");
  let least = Infinity;
  for (const p of pages) {
    const r = await get(p, agent), n = words(r.text);
    least = Math.min(least, n);
    if (r.status !== 200) problems.push(`${p}: ${r.status}`);
    else if (/<meta name="robots"[^>]*noindex/i.test(r.text)) problems.push(`${p} asks not to be listed`);
    else if (!/<h1/i.test(r.text) || n < 150) problems.push(`${p} has only ${n} words without scripts`);
  }
  if (problems.length) bad++;
  console.log(`${problems.length ? "!" : " "} ${name.padEnd(22)} ${problems.length ? problems.slice(0, 3).join("; ") : `reads all ${pages.length} pages (the shortest has ${least} words)`}`);
}
console.log(bad ? `${bad} can't read everything` : "Everyone can read every page");
process.exit(bad ? 1 : 0);
