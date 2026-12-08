import { figures } from "../../data/figures.mjs";
import { longDate, qa, link } from "../components.mjs";

export default {
  path: "/how-we-measure/",
  tone: "sage",
  title: "How we measure: every number on this site",
  section: "How we measure",
  description: "Where each number on the WePrepare site comes from, how we counted it, when, and what it doesn't prove. No student outside our team is in them yet.",
  crumbs: [["/", "Home"], ["/how-we-measure/", "How we measure"]],
  body: (ctx) => `<div class="page-head"><div class="wrap"><h1>Every number on this site, and what it doesn’t prove</h1>
<p class="lead">All of these come from our own team’s sessions and test scripts. No student outside the team has used WePrepare yet, so nothing here is about results.</p></div></div>
<div class="wrap"><dl class="measures">${Object.entries(figures).map(([k, f]) => `<div id="${k}"><dt><b>${f.value}</b> ${f.label}</dt><dd><p class="kind">Capability, measured on the product. Not an outcome for students.</p><p>${f.method}</p><p class="limit">${f.limit}</p><p class="src">${f.source}, ${longDate(f.date)}</p></dd></div>`).join("")}</dl></div>
<div class="wrap qas">
${qa(ctx, "What haven’t you measured?", "Whether practising here helps anyone get placed, whether students find it useful, and how closely the marks agree with a teacher’s.",
  "<p>The last two are what the first college pilots are for. Until marks have been compared with human raters, students aren’t shown a score for an interview.</p>")}
${qa(ctx, "Are the recordings real?", "Yes. They are screen recordings of the app. The student in them is played by our team, and pauses were cut.",
  `<p>The panel’s lines and the notes are what the app produced, including the times it misheard him. ${link("/demo/", "Watch them")}</p>`)}
</div>`,
};
