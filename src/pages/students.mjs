import { site } from "../../site.config.mjs";
import { qa, steps, list, table, link, said, clip, tryButton, trialNote, figure, screen, shot, featureTable } from "../components.mjs";
import { feature, features, inGroup } from "../../data/features.mjs";
import { story } from "../../data/story.mjs";

export default {
  path: "/students/",
  tone: "green",
  title: "Placement interview practice for students",
  ogTitle: "Your first panel shouldn’t be on the day it counts",
  section: "For students",
  description: "Practise with an AI interview panel before your placement drive. What a session is like, what the notes say, what you need, and who sees your answers.",
  crumbs: [["/", "Home"], ["/students/", "For students"]],
  body: (ctx) => `<div class="page-head toned"><div class="wrap"><h1>Your first panel shouldn’t be on the day it counts</h1>
<p class="lead">You’ve read the notes and solved the problems. Then three people look at you, one asks why, and the answer you knew comes out in pieces. That part needs practice too.</p>${tryButton()}${trialNote()}</div></div>
<div class="outer head-shot">${shot(feature("technical-interview"), "(max-width: 84rem) 100vw, 84rem", 'fetchpriority="high"').replaceAll('loading="lazy" ', "")}</div>
<div class="wrap qas">
${qa(ctx, "What happens in a session?", "You pick what to practise, see a plan, and talk to up to three AI interviewers for 10, 15, 30 or 45 minutes. Then you get notes on every answer.",
  steps([
    ["Pick a starting point.", "A subject, your resume, a job description, or a goal such as backend developer."],
    ["Meet the panel.", "They introduce themselves and say who will ask about what."],
    ["Answer.", "Speak or type. They follow up on what you said, and hand over when the subject changes."],
    ["Read the notes,", "or let an AI mentor talk you through them."],
    ["Come back.", "A later session asks again about something you missed, and tells you so."],
  ]))}
${qa(ctx, "What do the notes say?", "For each question: what you got right, what was missing or wrong, the words you used, and how to fix it. There is no score.",
  `<p>In one session the sample student said ${said(story.noteQuote)}. This is the note he got back.</p>`)}
<section class="band band-note">${screen("note", "Part of a real set of notes. The last quote shows the speech service mishearing him, which happens.")}</section>
<section class="band">${clip(ctx, "mentor")}</section>
${qa(ctx, "What else is there besides the interview?", "Ways to aim it at your own goal beforehand, and ways to see what to fix afterwards. The rounds themselves are on their own page.",
  `${featureTable([...inGroup("before"), ...inGroup("after")])}<p>${link("/features/", `All ${features.length} features, with pictures`)}</p>`)}
${qa(ctx, "Where should I start?", "Start from what’s coming next for you. One short session on the right thing beats an evening of reading.",
  table(["What’s coming", "Start with", "Then"], [
    ["A drive in a few days", "A 30-minute interview from the company’s job description", "Redo the two weakest questions the next day"],
    ["A drive next month", "A goal for the role, and its first interview", site.trial ? "One interview a week, and one discussion with friends" : "One interview and one discussion a week"],
    site.trial ? ["A group discussion", `One with friends in the same room. ${link("/mock-panel-kit/#can-we-use-it-for-a-group-discussion", "How to run it")}`, "One with AI participants, once that round opens"] : ["A group discussion", "One discussion with AI participants", "One with friends in the same room"],
    ["A lab viva", "A viva on your slides, if your college’s courses are loaded", "Reread the pages it quoted"],
    ["Nothing yet", "Fifteen minutes on a subject you think you know", "See what the notes say"],
  ]))}
${qa(ctx, "What do I need?", "A laptop or desktop with an up-to-date Chrome or Edge, an email address, and a microphone if you want to speak. There is nothing to install.",
  list([...(site.trial ? [`<b>While we’re testing:</b> ${site.trial.need} ${site.trial.key} ${site.trial.hours}`] : []), "Typing works for everything in an interview.", "A headset helps: the panel can’t hear itself through your speakers.", "The camera is optional. Your picture is shown only to you.", "The panel speaks English. There is no Hindi version yet."]))}
${qa(ctx, "Who sees my answers?", "You do. Placement staff see totals, such as how many interviews happened this week. They see a report of yours only if you share it.",
  `<p>An administrator can open a student’s report, but must give a reason, and you can see that they did.</p><p>To run the panel, your answers are sent to outside AI services. ${link("/your-data/", "See which ones, and what they get")}</p>`)}
${qa(ctx, "Is using this cheating?", "No. It is practice, done before the interview. WePrepare has nothing that listens to a real interview and feeds you answers, and we won’t build it.", "")}
${qa(ctx, "When is WePrepare the wrong choice?", "When you need volume on aptitude or coding problems, practice in a language other than English, or a person’s view of how you come across.",
  `<p>For those, use a problem site, a friend, or your placement cell. You can also ${link("/mock-panel-kit/", "run a mock panel with three friends")}. ${link("/compare/", "Compare the ways to practise")}</p>`)}
</div>
<section class="onward"><div class="wrap"><h2>Sit down opposite them</h2><div><p>There are ${figure("interviewers")} interviewers. You won’t meet the same panel every time.</p>${tryButton()}</div></div></section>`,
};
