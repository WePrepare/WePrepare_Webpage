import { qa, steps, table, list, link } from "../components.mjs";

export default {
  path: "/colleges/pilot/",
  tone: "powder",
  title: "How a WePrepare pilot works for a placement cell",
  ogTitle: "How a pilot works",
  description: "How a placement cell pilots WePrepare: which colleges it suits, how six weeks run, how results are judged, what it needs from you, and how it ends.",
  section: "How a pilot works",
  parent: ["/colleges/", "For colleges"],
  crumbs: [["/", "Home"], ["/colleges/", "For colleges"], ["/colleges/pilot/", "How a pilot works"]],
  body: (ctx) => `<div class="page-head"><div class="wrap"><h1>How a pilot works</h1>
<p class="lead">You don’t decide for the whole college. You pick one batch, one question to answer, and a date to decide on. Everything else is written on one page before it starts.</p></div></div>
<div class="wrap qas">
${qa(ctx, "Which colleges is it for?", "We expect it to suit a placement cell with more students than mock panellists, preparing for drives with technical, HR or group discussion rounds in English. The first pilots will tell us whether that’s right.",
  table(["Likely a good fit", "Likely a poor fit, today"], [
    ["Students who know their subjects but freeze on follow-up questions", "Drives decided mostly by aptitude cut-offs"],
    ["A drive season coming in the next few months", "Students who need to practise in Hindi"],
    ["Laptops or a lab with microphones", "A need for batch reports or staff marking this season"],
  ], { caption: "Our expectation, not yet tested with a college" }))}
${qa(ctx, "How does a pilot run?", "Six weeks, one group of students, and a decision on an agreed date.",
  steps([
    ["Agree one page.", "The decision to be made, the question the pilot answers, which students, what is measured, who checks it, and the end date."],
    ["Teachers review the questions", "for their subjects, and take out any they don’t like."],
    ["Students practise,", "as many sessions as you agree."],
    ["Teachers check a sample of notes", "against their own judgement, before students see any number."],
    ["You decide:", "widen it, extend it to test one more thing, or stop."],
  ]))}
${qa(ctx, "How will we know if it worked?", "By what you agreed to measure before it started: how many students practised and how often, whether their first week’s notes named something specific to fix, and whether your staff found the notes accurate.",
  `<p>It must also pass three conditions: no security or privacy incident, students can sign in and finish a session on your network, and teachers have checked the questions and a sample of notes.</p><p><b>It can’t show placement results.</b> Six weeks is too short, so we don’t measure it by them. Fewer students than agreed completing sessions makes the result inconclusive, not a pass or a fail.</p>`)}
${qa(ctx, "What does it need from us?", "One person to run it, one teacher per subject to check it, a group of students, and computers with microphones.",
  list(["Laptops or a lab with a current Chrome or Edge.", "Permission to use the microphone, and a steady internet connection for spoken practice.", "Students sign in with an email address. There is no college sign-on or student-list upload yet.", "A limit on the placement officer’s time each week, agreed before it starts."]))}
${qa(ctx, "Where does student data go?", "It is stored on the server WePrepare runs on. Answers and recorded speech are sent to outside AI services to run the panel, and the agreement names them.",
  `<p>${link("/your-data/", "Exactly what goes where")}</p>`)}
${qa(ctx, "What happens at the end?", "On the agreed date the person who decides chooses to widen it, extend it, or stop. Access closes on a set date, and student data is deleted, returned, or kept with consent, as agreed. We confirm it in writing.", "")}
${qa(ctx, "What does it cost?", "We agree terms with each college directly. No price is published, and none is needed to start the conversation.", "")}
</div>
<section class="onward"><div class="wrap"><h2>Start with a conversation</h2><div><p>Tell us when your drives are, roughly how many students, and how you run mock rounds today.</p><p class="pair"><a class="btn btn-main" href="/contact/">Write to the founders</a> ${link("/brief/", "Get one page to forward")}</p></div></div></section>`,
};
