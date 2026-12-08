// Tell Bing, and the engines that share with it, that pages are new or changed.   node tools/tell_search.mjs [address]
// This is IndexNow: no account is needed. It sends only the public addresses in the sitemap, and the key file on the
// site proves the message is ours. Google doesn't take part; there the sitemap is submitted once, in Search Console.
import { site } from "../site.config.mjs";
const base = (process.argv[2] ?? "https://weprepare.onrender.com").replace(/\/$/, ""), host = new URL(base).host;
const map = await fetch(`${base}/sitemap.xml`).then((r) => r.text());
const urlList = [...map.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
const key = (await fetch(`${base}/${site.indexNowKey}.txt`).then((r) => r.text())).trim();
if (key !== site.indexNowKey || !urlList.length) { console.error("The site at that address isn't this version yet."); process.exit(1); }
const r = await fetch("https://api.indexnow.org/indexnow", { method: "POST", headers: { "content-type": "application/json; charset=utf-8" }, body: JSON.stringify({ host, key, keyLocation: `${base}/${key}.txt`, urlList }) });
console.log(`${urlList.length} addresses sent: ${r.status} ${r.status === 200 || r.status === 202 ? "accepted" : await r.text()}`);
process.exit(r.ok ? 0 : 1);
