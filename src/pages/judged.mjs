import { qa, steps, table, list, link, said, figure, tryButton, shot } from "../components.mjs";
import { feature } from "../../data/features.mjs";
import { story } from "../../data/story.mjs";

export default {
  path: "/how-answers-are-judged/",
  tone: "forest",
  pictures: [feature("notes")],
  title: "How WePrepare judges your interview answers",
  ogTitle: "How your answers are judged",
  description: "What a WePrepare note judges, who does the judging, why every point quotes your words, why there is no interview score yet, and what it can't judge.",
  section: "How answers are judged",
  crumbs: [["/", "Home"], ["/how-answers-are-judged/", "How answers are judged"]],
  body: (ctx) => `<div class="page-head toned"><div class="wrap"><h1>How your answers are judged</h1>
<p class="lead">“Be more confident” isn’t something you can practise. A note is only useful if it points at a sentence you said and tells you what to say instead.</p></div></div>
<div class="outer head-shot">${shot(feature("notes"), "(max-width: 84rem) 100vw, 84rem", 'fetchpriority="high"').replaceAll('loading="lazy" ', "")}</div>
<div class="wrap qas">
${qa(ctx, "What is an answer judged on?", "Three things: whether it is correct, how deep it goes, and how clearly it is said. Each is checked against a short list of what a strong answer to that question covers.",
  table(["Checked", "What it means"], [
    ["Correctness", "Is what you said true, for this question?"],
    ["Depth", "Did you give the reason and the cost, not only the answer?"],
    ["Communication", "Could the panel follow it?"],
    ["Coverage", "Which points of a strong answer did you reach?"],
  ]))}
${qa(ctx, "Who does the judging?", "An AI marker. In a mock interview it marks each answer three separate times, keeps the middle mark, and sends any wide disagreement for a fourth look.",
  `<p>On today’s setting all three marks come from the same model, so they rarely disagree. That is one reason marks aren’t shown to students yet.</p>`)}
${qa(ctx, "Why does every point quote me?", "So you can check it. A judgement has to name the words it is based on, and the quote is checked against what you said before the note is saved.",
  `<p>In our test sessions, ${figure("evidence")} marks pointed to the student’s words, and ${figure("quotes")} quotes matched the transcript character for character. ${link("/how-we-measure/", "How we counted")}</p>`)}
${qa(ctx, "What does a note look like?", "What you got right, what was missing or wrong, the words you used, and the fix. This is from a real set of notes.",
  `<dl class="note"><div><dt>What was wrong</dt><dd>${story.noteGap}</dd></div><div><dt>You said</dt><dd>${said(story.noteQuote)}</dd></div><div><dt>Fix</dt><dd>${story.noteFix}</dd></div></dl><p class="cap">The student is a sample student. The note is the product’s own output.</p>`)}
${qa(ctx, "Why is there no score?", "Because nobody has checked the marks against human raters yet. Until teachers have compared a sample with their own judgement, a number would look more certain than it is.",
  `<p>The coding round is the exception: hidden tests pass or fail, so it shows a mark out of 100.</p>`)}
${qa(ctx, "What doesn’t it judge?", "Your tone, confidence, accent, face or clothes. It judges what you said, as text.",
  list(["Filler words such as “um” are counted from the speech recognition, which misses about one in three, so they are a little under-counted.", "If a word is misheard, the note can quote the mistake. You’ll see it, because the quote is shown."]))}
${qa(ctx, "What happens after the notes?", "Weak points become what you practise next, and a later session asks the question again to see if it held.",
  steps([
    ["Read the notes,", "or let an AI mentor talk you through the questions that went badly."],
    ["Practise the fix,", "one short session on the weak topic."],
    ["Meet it again.", "A later interview asks the same question and says so."],
  ]))}
</div>
<section class="onward"><div class="wrap"><h2>See what your notes would say</h2><div><p>Answer five questions and read the notes.</p>${tryButton()}<p class="others">Before: ${link("/how-it-works/", "how the panel works")}</p></div></div></section>`,
};
