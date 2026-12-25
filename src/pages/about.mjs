import { site } from "../../site.config.mjs";
import { qa, link, list } from "../components.mjs";

// One box in three cells (DESIGN.md: never separate cards). A line shows only once its founder has written it:
// visitors were reading "One line: what they build here." as finished text (the review of 25 December 2026).
const line = (text) => (text ? `<p>${text}</p>` : "");
const person = (f) => `<li><h3>${f.name}</h3><span class="role">${f.title}</span>${line(f.built)}${line(f.thinks)}<p class="people-links">${f.linkedin ? `<a href="${f.linkedin}">LinkedIn</a>` : ""}${f.github ? `<a href="${f.github}">GitHub</a>` : ""}</p></li>`;

export default {
  path: "/about/",
  tone: "terracotta",
  title: "Who builds WePrepare, and why",
  section: "Who we are",
  description: "WePrepare is built by three co-founders. Why we made a practice interview panel, what WePrepare is and isn't, and how far along it is.",
  crumbs: [["/", "Home"], ["/about/", "Who we are"]],
  schema: "AboutPage",
  body: (ctx) => `<div class="page-head"><div class="wrap"><h1>Placement season is decided in a room many students have never been in</h1>
<p class="lead">You can read about a panel interview for years. The first time you hear a follow-up question about your own answer is usually the day it matters. We are building the practice for that.</p></div></div>
<div class="wrap people"><h2>Three co-founders</h2><ul>${site.founders.map(person).join("")}</ul></div>
<div class="wrap qas">
${qa(ctx, "What is WePrepare?", site.description, `<p>${site.positioning}</p><p>It covers technical and HR interviews, group discussions, course vivas, coding and aptitude, and keeps one record across them.</p>`)}
${qa(ctx, "What is it not?", "It isn’t a hiring or screening tool for employers, a test series for exams, or an assistant that helps during a real interview.",
  "<p>The last one matters to us. A tool that whispers answers in a real interview would make practice pointless, and we won’t build it.</p>")}
${qa(ctx, "How far along is it?", "The app is built and runs. It has been used by our team, and we’re choosing the first partner colleges now.",
  list(["Built: the interview panel, notes, mentor, group discussion, viva, coding, aptitude, goals and the skill graph.", "Not built: a batch report for placement officers, Hindi, a phone app, and a way for students to add their own courses.", "Not yet known: how well it works for students we’ve never met."]))}
${qa(ctx, "Why are the interviewers AI?", "Because the thing students lack is repetition, and people who can run a mock panel are few. The interviewers are always labelled as AI.",
  `<p>Their faces are generated and belong to nobody. A good human panel is still better, and ${link("/compare/", "we say so")}.</p>`)}
</div>`,
};
