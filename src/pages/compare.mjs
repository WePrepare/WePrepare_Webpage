import { qa, table, steps, link, longDate, tryButton } from "../components.mjs";
import { compareColumns, compareRows } from "../../data/compare.mjs";

for (const r of compareRows) for (const [i, x] of r.cells.entries())
  if (!x.text || !x.evidence || !x.date || !x.owner) throw new Error(`comparison cell without evidence, date or owner: ${r.name}, ${compareColumns[i]}`);
const checked = compareRows.flatMap((r) => r.cells.map((x) => x.date)).sort()[0];

export default {
  path: "/compare/",
  tone: "ochre",
  title: "Placement interview practice, compared",
  section: "Ways to practise",
  description: "Friends, human mock panels, AI mock tools and WePrepare compared: what each is best for and what each leaves out, including where we lose.",
  crumbs: [["/", "Home"], ["/compare/", "Compare"]],
  body: (ctx) => `<div class="page-head"><div class="wrap"><h1>Four ways to practise, and what each leaves out</h1>
<p class="lead">They all promise interview practice, so they sound alike. The last column is the useful one.</p></div></div>
<div class="wrap wide">${table(["", ...compareColumns], compareRows.map((r) => [r.name, ...r.cells.map((x) => x.text)]), { cls: "compare", caption: `Oldest check: ${longDate(checked)}. The row on AI tools is from public pages, and we did not test those products.` })}</div>
<div class="wrap qas">
${qa(ctx, "Which should a student choose?", "Use more than one. Practise alone or with an AI panel until the basics hold, then ask a person for the turn that’s hard to get.", `<p>${link("/mock-panel-kit/", "Run a mock panel with three friends")}, with the questions and roles worked out for you.</p>`)}
${qa(ctx, "Which should a college choose?", "Answer these in order, and stop at the first yes.",
  steps([
    ["Can your own staff and alumni give every student two mocks?", "Then do that. Nothing here is better."],
    ["Do you need batch reports or staff marking this season?", "Choose a product that already has them. WePrepare doesn’t."],
    ["Do your students need to practise in Hindi?", "Choose a product that supports it. WePrepare speaks English."],
    ["Is aptitude or coding volume the main gap?", "Choose a site built for that."],
    ["Do students know the subject but struggle with follow-ups and panels?", "That is what WePrepare is for."],
  ]))}
${qa(ctx, "What should we ask any vendor, including you?", "Ask to see one student’s full feedback, where the voice recordings go, and what a placement officer sees on the first day.",
  table(["Ask", "Our answer today"], [
    ["Show me feedback on one wrong answer", link("/#one-sentence", "Here it is")],
    ["Which companies receive a student’s voice and answers?", link("/your-data/", "Listed by name")],
    ["What does a placement officer see?", "Two weekly totals, and reports that students share"],
    ["Who has used it for a full season?", "Nobody yet"],
    ["How do you know the marks are right?", "We don’t yet, so students aren’t shown any for interviews"],
  ]))}
${qa(ctx, "How did we make this comparison?", "The descriptions are our own working definitions. Each cell has a source, a date and a person who keeps it up to date.",
  `<p>Found a mistake, or a product that does something we say is missing? ${link("/contact/", "Tell us")} and we’ll correct the page.</p>`)}
</div>`,
};
