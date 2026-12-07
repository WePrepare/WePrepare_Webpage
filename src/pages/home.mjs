import { site } from "../../site.config.mjs";
import { story, plan, recorded } from "../../data/story.mjs";
import { tryButton, link, said, figure, fold, clip, longDate, screen, still, figureValue } from "../components.mjs";
import { rounds } from "./rounds.mjs";

const FRAMES = 61;

export default {
  path: "/",
  title: site.headline,
  description: site.description,
  hero: true,
  bare: true,
  body: (ctx) => `
<section class="walk" data-walk data-frames="${FRAMES}">
  <div class="walk-pin">
    <div class="walk-room" aria-hidden="true">${still("still-door", 1760, 990, "", 'fetchpriority="high"')}<canvas data-room></canvas></div>
    <h1 class="line line-h1" data-at="-1 .13">Meet the<br>panel before<br>the panel.</h1>
    <p class="line line-a" data-at=".16 .33">You know<br>the answer.</p>
    <p class="line line-b" data-at=".37 .54">Then someone<br>asks why.</p>
    <div class="sheet" data-at=".64 2">
      <p class="sheet-who">Rohit asks</p>
      <p class="sheet-q">${story.question}</p>
      <div class="sheet-a" data-beat=".74"><p class="sheet-who">Varun answers</p><p class="sheet-said">${story.saidLead} <mark>the second one just <span class="ring">overwrites<svg viewBox="0 0 300 90" preserveAspectRatio="none" aria-hidden="true"><path d="M18 52C12 20 92 6 160 7c76 1 130 17 128 41-2 25-72 37-146 36C66 83 6 70 20 41 28 25 70 12 118 9"/></svg></span> the first one.</mark></p></div>
      <div class="sheet-c" data-beat=".86"><p class="sheet-who">Rohit doesn’t let it go</p><p class="sheet-said">“${story.challenge}”</p></div>
    </div>
    <p class="walk-what" data-at="-1 .1">Interview practice for<br>campus placements</p>
    <p class="walk-cue" data-at="-1 .05" aria-hidden="true">Scroll to walk in</p>
  </div>
</section>

<section class="strip-cta"><div class="outer">
  <div><h2>${site.category}</h2><p>Up to three AI interviewers follow up on what you actually said. Then the notes quote you.</p></div>
  <p class="pills">${tryButton()}<a class="btn btn-line" href="/colleges/">For colleges</a></p>
</div></section>

<section class="sec" id="one-sentence"><div class="inner split">
  <div class="split-head"><h2>He said it wrong. Here is what happened next.</h2>
    <p>Varun is a sample student; our team wrote and voiced his answers. Everything the panel and the notes say is what WePrepare said, recorded on ${longDate(recorded)}.</p>${link("/demo/", "Watch it happen")}</div>
  <div class="rows">
    <div class="row"><p class="row-label">The notes</p><div><h3>They quote him, with the fix</h3><p>You said ${said(story.noteQuote)}</p><p>${story.noteFix}</p></div></div>
    <div class="row"><p class="row-label">A later session</p><div><h3>The question comes back</h3><p class="say">“${story.again}”</p></div></div>
    <div class="row"><p class="row-label">This time</p><div><h3>The second answer overwrites the first</h3><p class="say">${story.rightLead} ${said(story.right)}</p></div></div>
  </div>
</div></section>

<section class="sec sec-tight"><div class="outer"><div class="slab">
  <div class="slab-words"><h2>Hear the moment he’s challenged</h2><p>Speak or type. The panel waits while you think, cuts in when an answer wanders, and hands over when the subject changes.</p>${link("/demo/", "Three more moments")}</div>
  ${clip(ctx, "challenge")}
</div></div></section>

<section class="sec"><div class="inner">
  <div class="head"><h2>Thirty minutes,<br>planned before you sit down</h2><p>You see who asks about what, and you can remove a part. This plan was made for a student aiming to be a backend developer. You can also choose 15 or 45 minutes.</p></div>
  <ol class="cells">${plan.parts.map((p) => `<li style="--m:${p.minutes}"><span class="cell-n">${p.minutes} min</span><b>${p.part}</b><span>${p.who}</span></li>`).join("")}</ol>
</div></section>

<section class="sec sec-2"><div class="inner split">
  <div class="split-head"><h2>Every round of a placement drive</h2><p>Each one adds to a single record of what you have shown: ${figure("concepts")} concepts, with the answer behind each.</p>${link("/rounds/", "Which to practise first")}</div>
  <ul class="rows rows-link">${rounds.map((r) => `<li><a class="row" href="/rounds/${r.slug}/"><h3>${r.name}</h3><p>${r.line}</p></a></li>`).join("")}</ul>
</div></section>

<section class="view"><div class="view-pic" aria-hidden="true">${still("panel", 1760, 990, "")}</div><div class="outer view-words">
  <h2>The whole batch wants a mock interview.</h2>
  <div><h2>Few people can run one.</h2><p>We’re choosing our first partner colleges now.</p><a class="btn btn-light" href="/colleges/">Read the college page</a></div>
</div></section>

<section class="sec"><div class="outer figs">
  <div class="fig-big"><p class="fig-n">${figureValue("quotes")}</p><p>quotes in the notes match what the student said, character for character.</p></div>
  <div class="fig-side"><div><p class="fig-n">${figureValue("interviewers")}</p><p>interviewers, each with a subject and a manner.</p></div><div><p class="fig-n">${figureValue("roles")}</p><p>career roles you can set as a goal.</p></div></div>
  <p class="fig-src">Counted in our own test sessions. No student outside our team has used WePrepare yet. ${link("/how-we-measure/", "How we measure")}</p>
</div></section>

<section class="sec sec-2"><div class="inner split">
  <div class="split-head"><h2>What it doesn’t do</h2><p>Better to know now.</p></div>
  <dl class="rows rows-plain">
    <div class="row"><dt>Promise a placement</dt><dd>We have no placement results to show, and practice can’t guarantee one.</dd></div>
    <div class="row"><dt>Help in a real interview</dt><dd>There is no live assistant that feeds you answers, and there won’t be.</dd></div>
    <div class="row"><dt>Screen candidates</dt><dd>It isn’t a hiring tool for employers, or a test series for exams.</dd></div>
    <div class="row"><dt>Speak every language</dt><dd>English only for now, and there is no phone app.</dd></div>
    <div class="row"><dt>Come with reviews</dt><dd>It is new, so there are none to read yet.</dd></div>
  </dl>
</div></section>

<section class="sec"><div class="inner split">
  <div class="split-head"><h2>Before you sign in</h2></div>
  <div class="folds">
    ${fold(ctx, "Do I need my college to sign up first?", "No. You can sign in on your own with any email address you can open. If your college runs WePrepare, use your college email.")}
    ${fold(ctx, "Do I have to speak?", "No. You can type every answer. Speaking is better practice, because saying an answer is what a real panel asks of you.")}
    ${fold(ctx, "Will I get a score?", "Not for an interview. The notes tell you what held, what was missing and how to fix it. Scores stay hidden until we have checked them against human raters. The coding round does show a mark, because tests either pass or fail.")}
    ${fold(ctx, "What happens to my voice?", "Your recorded answer is sent to a speech service to be turned into text, and we don’t keep the recording unless you ask us to.", `<p>The text goes to the AI models that run the panel. ${link("/your-data/", "See where everything goes")}</p>`)}
    ${fold(ctx, "What does it cost?", "We don’t publish a price yet. Nothing on this site or in the app asks for payment details today. Colleges agree terms with us directly.")}
  </div>
</div></section>

<section class="close"><div class="outer"><h2>The other chair<br>is yours.</h2><div><p>Start with fifteen minutes on one subject you think you know.</p>${tryButton()}</div></div></section>`,
};
