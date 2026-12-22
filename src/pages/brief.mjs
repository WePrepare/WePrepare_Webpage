import { site } from "../../site.config.mjs";
import { table, list, figure } from "../components.mjs";
import { figures } from "../../data/figures.mjs";

export default {
  path: "/brief/",
  title: "WePrepare in one page, for college management",
  ogTitle: "WePrepare in one page",
  section: "One page to forward",
  parent: ["/colleges/", "For colleges"],
  description: "One page a placement officer can forward or print: what WePrepare is, what students get, what staff see, where data goes, and what a pilot asks for.",
  crumbs: [["/", "Home"], ["/colleges/", "For colleges"], ["/brief/", "One-page brief"]],
  body: () => `<div class="wrap brief"><div class="brief-sheet">
<h1>WePrepare in one page</h1>
<p class="lead">${site.description}</p>
<div class="brief-cols">
<section><h2>The situation</h2><p>Before a drive the whole batch needs mock interviews, and few people can run them. Many students meet their first panel on the day it counts.</p></section>
<section><h2>What students get</h2>${list(site.pillars.map((p) => `${p.title}. <span class="brief-proof">${p.proof.figure ? `Measured: ${figures[p.proof.figure].value} ${figures[p.proof.figure].label}.` : `From a recorded session: “${p.proof.quote}”`}</span>`))}</section>
<section><h2>What staff see</h2><p>Two weekly totals: students who practised, and interviews held. A student’s own report only if that student shares it. A batch report isn’t built yet.</p></section>
<section><h2>Where data goes</h2><p>Stored on the server WePrepare runs on. Answers and recorded speech are sent to outside AI services (Groq and NVIDIA) to run the panel. Students can type instead of speaking.</p></section>
</div>
<section><h2>How a college starts</h2><p>Write to the founders, agree one page for a six-week pilot with one group of students, and decide on an agreed date. Details: ${site.url.replace(/^https?:\/\//, "")}/colleges/pilot/</p></section>
${table(["A pilot asks for", "Detail"], [
  ["Time", "Six weeks, with a decision on an agreed date"],
  ["Students", "One group, such as the final year of one department"],
  ["Staff", "One person to run it, and teachers to check the questions and a sample of notes"],
  ["Equipment", "Laptops or a lab, a current browser, microphones and an internet connection"],
  ["Measured by", "Whether students practise, and whether teachers agree with the notes. Placement results can’t be shown in six weeks"],
])}
<p class="brief-limits"><b>Know before you decide.</b> WePrepare is new. No college has used it yet, the panel speaks English only, and scores for interviews stay hidden until they’ve been checked against human raters.</p>
<p class="brief-foot">${site.founders.map((f) => f.name).join(", ").replace(/, ([^,]+)$/, " and $1")}, co-founders: <a href="mailto:${site.teamEmail}">${site.teamEmail}</a></p>
</div>
<p class="pair no-print"><button class="btn btn-main" type="button" data-print hidden>Print or save as PDF</button> <a class="more" href="/colleges/">Read the full college page</a></p></div>`,
};
