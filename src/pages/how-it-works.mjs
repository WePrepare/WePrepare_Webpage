import { qa, steps, table, list, link, said, figure, tryButton, pillars, shot } from "../components.mjs";
import { feature } from "../../data/features.mjs";
import { story } from "../../data/story.mjs";

export default {
  path: "/how-it-works/",
  tone: "green",
  title: "How the WePrepare interview panel works",
  ogTitle: "How the panel works",
  description: "How a WePrepare mock interview is planned, who sits on the panel, how it decides the next question, and how a missed question comes back later.",
  section: "How the panel works",
  crumbs: [["/", "Home"], ["/how-it-works/", "How the panel works"]],
  body: (ctx) => `<div class="page-head toned"><div class="wrap"><h1>How the panel works</h1>
<p class="lead">You’ve answered a question. What the interviewer does next decides whether that was practice or just a quiz. This page is about that part.</p></div></div>
<div class="outer head-shot">${shot(feature("technical-interview"), "(max-width: 84rem) 100vw, 84rem", 'fetchpriority="high"').replaceAll('loading="lazy" ', "")}</div>
<div class="wrap pillars-wrap"><h2>What you get from it</h2>${pillars()}</div>
<div class="wrap qas">
${qa(ctx, "How is a session planned?", "Before the first question, WePrepare splits your time into parts, gives each part to one interviewer, and shows you the plan. You can remove a part before you start.",
  steps([
    ["You pick a starting point.", "One subject, your resume, a pasted job description, or a goal such as backend developer."],
    ["You pick a length.", "10, 15, 30 or 45 minutes."],
    ["The plan sets the parts.", "A warm-up, the subjects, and time at the end for your own questions."],
    ["Each part gets an interviewer", "whose subject matches it. One leads and introduces the others."],
  ]))}
${qa(ctx, "Who sits on the panel?", `Up to three of ${figure("interviewers")} AI interviewers. Each has a name, a job title, a subject, and a manner: how warm, how patient, how formal, and how hard they push.`,
  `<p>Their faces and voices are generated, and the room labels each of them AI. They share eight generated voices, and a panel never seats two who sound alike.</p>`)}
${qa(ctx, "How does it decide what to ask next?", "From what you just said. It looks at how the answer went, then picks one move. The move becomes the next question.",
  table(["If your answer was", "The next question will usually"], [
    ["Wrong", "Challenge the claim, using your words"],
    ["Right, but missing a part", "Ask for the missing part"],
    ["Vague", "Ask for exact steps or an example"],
    ["About something else", "Say so, and ask the question again once"],
    ["Strong", "Go one level deeper"],
    ["Stuck", "Step down to a simpler question, or offer a hint where the mode allows one"],
  ], { caption: "The moves the interviewer chooses between" }) + `<p>Another panellist can come in with a follow-up of their own (“Let me come in here”), and an answer that runs long is moved on, as a real panel would.</p>`)}
${qa(ctx, "What does that look like?", "In one recorded session the sample student said the second key overwrites the first. The next question went straight at that sentence.",
  `<p class="say"><cite>Varun, a sample student</cite>${story.saidLead} ${said(story.said)}</p><p class="say"><cite>Rohit, an AI interviewer</cite>“${story.challenge}”</p><p>${link("/demo/", "Watch it happen")}</p>`)}
${qa(ctx, "What happens to a question I got wrong?", "It is kept. A later session can ask it again, and the interviewer tells you that’s what is happening.",
  `<p class="say"><cite>Rohit, a later session</cite>“${story.again}”</p><p>The notes and your skill graph record whether it held the second time.</p>`)}
${qa(ctx, "Can I speak, type or interrupt?", "Yes to all three. You can speak or type each answer, ask for a question again, skip one, and talk over the interviewer, who stops.",
  list(["Live captions show what was heard while you speak.", "You can pause a set number of times per interview, as a real panel would allow a moment."]))}
${qa(ctx, "What runs it?", "Open AI models, each with one job. The interviewer’s words come from GPT-OSS models run by Groq, your speech is turned into text by Whisper, and the interviewers’ voices are made on our own server.",
  `<p>The notes after a session are written by a model on NVIDIA’s service. ${link("/your-data/", "What each one receives")}</p>`)}
${qa(ctx, "What can’t it do?", "It can’t see you, so it doesn’t judge your face, clothes or body language, and it only works in English.",
  list(["Speech recognition sometimes mishears a term. The transcript is on screen, so you’ll see when it happens.", "It sounds like a panel. It doesn’t know how one particular company’s interviewers behave.", "No student outside our team has used it yet, so how much it helps is still unmeasured."]))}
</div>
<section class="onward"><div class="wrap"><h2>Try it on your own answers</h2><div><p>Fifteen minutes on one subject is enough to see the follow-ups.</p>${tryButton()}<p class="others">Next: ${link("/how-answers-are-judged/", "how your answers are judged")}</p></div></div></section>`,
};
