import { clip, link, tryButton } from "../components.mjs";

const chapter = (ctx, n, question, answer, key, more) => {
  ctx.faqs.push({ question, answer });
  return `<section class="chapter ${n % 2 ? "" : "flip"}" id="${key}"><div class="wrap"><div class="chapter-words"><h2>${question}</h2><p class="short">${answer}</p>${more}</div>${clip(ctx, key)}</div></section>`;
};

export default {
  path: "/demo/",
  title: "See WePrepare work: four short recordings",
  ogTitle: "Four moments from real sessions",
  description: "Four short recordings of WePrepare: a panel challenging a wrong answer, asking again later, an AI group discussion, and a mentor reading the notes.",
  crumbs: [["/", "Home"], ["/demo/", "See it work"]],
  body: (ctx) => `<div class="page-head"><div class="wrap"><h1>Four moments, just over a minute in all</h1>
<p class="lead">These are screen recordings of the app with its own sound, made in November 2026. Pauses are cut. Varun, the student, is a sample student whose answers our team wrote and voiced. Nothing the panel says was scripted.</p></div></div>
${chapter(ctx, 1, "What happens when an answer is wrong?", "The panel goes back to the sentence that was wrong and asks about it. It doesn’t give the answer away.", "challenge",
  "<p>Varun says one key overwrites the other. Listen for how Rohit’s question uses the word Varun used.</p>")}
${chapter(ctx, 2, "Does it remember what I got wrong?", "Yes. A later session can ask the same question again, and the interviewer tells you that’s what is happening.", "comeback",
  `<p>This is the same question, some sessions later. ${link("/#one-sentence", "Follow the whole story")}</p>`)}
${chapter(ctx, 3, "Do the people in a group discussion react to me?", "Yes. They name you, repeat your point in short, and argue with it. You can come in whenever you have something to say.", "discussion",
  `<p>They are more polite than a real group. ${link("/rounds/group-discussion/", "More about the group discussion")}</p>`)}
${chapter(ctx, 4, "Who explains the notes?", "You can read them, or an AI mentor can talk you through the questions that went badly, quoting what you said.", "mentor",
  "<p>Everything the mentor says comes from the notes on the right of the screen.</p>")}
<section class="onward"><div class="wrap"><h2>What the clips don’t show</h2><div><p>Waiting. A spoken answer is turned into text before the panel can reply, and on a slow connection you will notice it. We cut the pauses here to keep the clips short.</p><p>For a college, the questions a clip can’t answer are on the ${link("/colleges/", "college page")}.</p>${tryButton()}</div></div></section>`,
};
