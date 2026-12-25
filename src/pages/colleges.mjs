import { site } from "../../site.config.mjs";
import { qa, steps, list, table, link, shot } from "../components.mjs";

export default {
  path: "/colleges/",
  title: "Mock interviews for a whole placement batch",
  ogTitle: "Run more mock panels than you have panellists",
  section: "For colleges",
  description: "For placement officers: what WePrepare gives a batch, what you can and can't see today, what setup takes, and how a pilot would run.",
  crumbs: [["/", "Home"], ["/colleges/", "For colleges"]],
  tone: "powder",
  body: (ctx) => `<div class="page-head toned"><div class="wrap"><h1>Run more mock panels than you have panellists</h1>
<p class="lead">A mass recruiter’s drive is three weeks away. The whole batch wants a mock interview, and the few people who can run one have classes to teach. So a handful of students get a real mock, and the rest get a talk about confidence.</p>
<p class="pair"><a class="btn btn-main" href="/contact/">Write to the founders</a> ${link("/brief/", "Get one page to forward")}</p></div></div>
<div class="outer head-shot">${shot("waiting", "(max-width: 84rem) 100vw, 84rem", 'fetchpriority="high"').replaceAll('loading="lazy" ', "")}</div>
<div class="wrap glance-wrap"><h2>At a glance</h2>${table(["", "Today"], [
  ["Who it’s for", "Students preparing for campus placements, run for a batch by the placement cell"],
  ["Rounds", `Technical and HR interviews, ${site.trial ? "" : "group discussion, "}coding, aptitude, and course vivas once your courses are loaded${site.trial ? ". Group discussion isn’t open during testing yet" : ""}`],
  ["How students sign in", "An email address and a one-time code. No college single sign-on yet"],
  ["Student list", "Each student signs in. No roster upload yet"],
  ["What the placement officer (TPO) sees", "Two weekly totals, and reports students choose to share"],
  ["Language", "English"],
  ["Devices", "Laptop or desktop with a current Chrome or Edge, and a microphone for spoken practice"],
  ["Where data is stored", "On the server WePrepare runs on"],
  ["Who processes answers", "Groq and NVIDIA run the AI models; Groq turns recorded speech into text"],
  ["Connections", "None yet: no ERP or learning-system link, no staff export"],
  ["Support in a pilot", "The founders directly, at hours agreed in writing"],
  ["Price", "Agreed with each college. None published"],
], { cls: "glance", caption: "Checked against the app on 7 December 2026" })}</div>
<div class="wrap qas">
${qa(ctx, "What does WePrepare give a batch?", "An interview panel each student can practise with on their own time, with notes that quote their answers. It also covers vivas, coding and aptitude, and group discussions once that round opens.",
  `<p>Your own panellists can then spend their hours on students who have already practised. ${link("/features/", "See every feature, with a table you can forward")}</p>`)}
${qa(ctx, "What can a placement officer see?", "Today, two weekly totals, and any report a student chooses to share. There is no batch report yet.",
  table(["You can see today", "You can’t see today"], [
    ["How many students practised this week", "Which topics are weak across the batch"],
    ["How many interviews took place this week", "A list of students and their progress"],
    ["A student’s report, if that student shares it", "A report the student hasn’t shared"],
  ]) + `<p>The last row is deliberate and will stay: students answer more honestly when staff aren’t reading over their shoulder. The first two are things we want to build with our first partner colleges.</p>`)}
${qa(ctx, "What do we need to set up?", "Students need a laptop or a lab computer, a current browser, a microphone and an email address. You need one person to run it and a teacher to check it.",
  list([
    "<b>To invite students:</b> they sign in with their email. There is no roster upload and no single sign-on with college accounts yet.",
    "<b>For vivas:</b> we load your course list, then students or teachers add slides and lab manuals.",
    "<b>For the network:</b> spoken practice needs a steady connection. Typing works on a slow one.",
    "<b>Not needed:</b> nothing is installed on a student’s machine, and it doesn’t connect to your learning system.",
  ]))}
${qa(ctx, "How would a pilot run?", "Six weeks, one group of students, and a decision on an agreed date. We write down what counts as success before it starts.",
  steps([
    ["Agree one page.", "Which students, which rounds, what we measure, and who decides at the end."],
    ["Teachers review.", "They look through the questions for their subjects and take out any they don’t like."],
    ["Students practise.", "We agree how many sessions each is expected to do."],
    ["Teachers check.", "They compare a sample of the notes with their own judgement."],
    ["Decide.", "Extend it, widen it, or stop. “Not enough students used it” is a valid result."],
  ]) + `<p>A six-week pilot can’t show a change in placement results, so we don’t measure it by them. ${link("/colleges/pilot/", "How a pilot works, in full")}</p>`)}
${qa(ctx, "Can we use it to shortlist students?", "No. It is for practice. Interview scores are hidden until they’ve been checked against human raters, and they shouldn’t decide who sits a drive.",
  "<p>Students who think practice is being marked stop practising. That would remove the reason to have it.</p>")}
${qa(ctx, "Where does student data go?", "It is stored on the server WePrepare runs on. To run the panel, answers and recorded speech are sent to outside AI services.",
  `<p>If your college can’t allow that, tell us early. ${link("/your-data/", "Read exactly what goes where")}</p>`)}
${qa(ctx, "What does it cost?", "We agree terms with each college directly, because it depends on how many students practise and how often. Write to us with a rough batch size.", "")}
${qa(ctx, "Who else is using it?", "No college yet. We’re choosing our first partner colleges now, so you’d be working with the three founders, and you’d shape what gets built.",
  `<p>If you need a product that other colleges have already run for a year, we aren’t that yet. ${link("/compare/", "Compare your options")}</p>`)}
</div>
<section class="onward"><div class="wrap"><h2>Tell us about your drive</h2><div><p>When it is, how many students, and what you did last year. That is enough for a useful first reply.</p><p class="pair"><a class="btn btn-main" href="/contact/">Write to the founders</a> <a class="more" href="/demo/">See it work first</a></p><p>Not ready to write? ${link("/mock-panel-kit/", "Print our mock panel kit")} and run one this week without us.</p></div></div></section>`,
};
