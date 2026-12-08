import { site } from "../../site.config.mjs";
import { clip, link, qa } from "../components.mjs";

const chapter = (ctx, n, question, answer, key, more, next) => {
  ctx.faqs.push({ question, answer });
  return `<section class="chapter ${n % 2 ? "" : "flip"}" id="${key}"><div class="wrap"><div class="chapter-words"><h2>${question}</h2><p class="short">${answer}</p>${more}${next ? `<p class="next">${next}</p>` : ""}</div>${clip(ctx, key)}</div></section>`;
};

export default {
  path: "/demo/",
  tone: "plum",
  title: "See WePrepare work: four short recordings",
  ogTitle: "Four moments from real sessions",
  section: "See it work",
  description: "Four short recordings of WePrepare: a panel challenging a wrong answer, asking again later, an AI group discussion, and a mentor reading the notes.",
  crumbs: [["/", "Home"], ["/demo/", "See it work"]],
  body: (ctx) => `<div class="page-head"><div class="wrap"><h1>Four moments, just over a minute in all</h1>
<p class="lead">These are screen recordings of the app with its own sound, made in November 2026. Pauses are cut. Varun, the student, is a sample student whose answers our team wrote and voiced. Nothing the panel says was scripted.</p></div></div>
${chapter(ctx, 1, "What happens when an answer is wrong?", "The panel goes back to the sentence that was wrong and asks about it. It doesn’t give the answer away.", "challenge",
  "<p>Varun says one key overwrites the other. Listen for how Rohit’s question uses the word Varun used.</p>", link("/how-it-works/#how-does-it-decide-what-to-ask-next", "How it decides the next question"))}
${chapter(ctx, 2, "Does it remember what I got wrong?", "Yes. A later session can ask the same question again, and the interviewer tells you that’s what is happening.", "comeback",
  "<p>This is the same question, some sessions later.</p>", link("/#one-sentence", "Follow the whole story"))}
${chapter(ctx, 3, "Do the people in a group discussion react to me?", "Yes. They name you, repeat your point in short, and argue with it. You can come in whenever you have something to say.", "discussion",
  "<p>They are more polite than a real group.</p>", link("/rounds/group-discussion/", "More about the group discussion"))}
${chapter(ctx, 4, "Who explains the notes?", "You can read them, or an AI mentor can talk you through the questions that went badly, quoting what you said.", "mentor",
  "<p>Everything the mentor says comes from the notes on the right of the screen.</p>", link("/how-answers-are-judged/", "How the notes are written"))}
<div class="wrap qas qas-after">
${qa(ctx, "What do the clips leave out?", "Waiting. A spoken answer is turned into text before the panel replies, and on a slow connection you will notice it. We cut those pauses to keep the clips short.", "")}
${qa(ctx, "What does a college need to run it?", "Computers with a current Chrome or Edge and microphones, a steady connection, one person to run it, and teachers to check the questions.", `<p>${link("/colleges/pilot/", "How a pilot works")}</p>`)}
${qa(ctx, "What will a placement officer see?", "Two weekly totals, and any report a student chooses to share. There is no batch report yet.", `<p>${link("/colleges/", "What a college gets, and what it doesn’t yet")}</p>`)}
${qa(ctx, "What doesn’t it do?", "It doesn’t promise a placement, help during a real interview, screen candidates for employers, or speak any language but English.", "")}
</div>
<section class="onward"><div class="wrap"><h2>Talk to a person</h2><div><p>The three founders answer every message themselves. Or see it on your own answers first.</p><p class="pair"><a class="btn btn-main" href="/contact/">Write to the founders</a> ${link(site.signIn, "Try an interview")}</p></div></div></section>`,
};
