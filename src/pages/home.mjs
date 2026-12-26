import { site } from "../../site.config.mjs";
import { story, plan, recorded } from "../../data/story.mjs";
import { tryButton, trialNote, link, said, figure, fold, clip, longDate, still, figureValue, walkShots, shot } from "../components.mjs";
import { features, groups, inGroup } from "../../data/features.mjs";
import { gap, milestones } from "../../data/journey.mjs";

const words = (f, level = 3) => `<div class="f-words"${f.group === "before" ? ` data-tone="${f.tone}"` : ""}><p class="f-name">${f.name}</p><h${level}>${f.promise}</h${level}><p class="f-line">${f.line}</p>${f.proof ? `<p class="f-proof">${f.proof}</p>` : ""}${link(f.href, `More about ${f.about}`)}</div>`;
const chapter = (g, text) => `<div class="chap-head"><p class="eyebrow">${groups[g].label}</p><h2>${groups[g].title}</h2><p>${text}</p></div>`;

export default {
  path: "/",
  title: site.headline,
  description: site.description,
  hero: true,
  bare: true,
  scripts: ["/assets/walk.js"],
  firstPicture: "door",
  body: (ctx) => `
<section class="walk" data-walk data-shots='${walkShots()}'>
  <div class="walk-pin">
    <div class="walk-room" aria-hidden="true">${still("door", "", 'fetchpriority="high"')}<canvas data-room></canvas></div>
    <h1 class="line line-h1" data-at="-1 .09">Meet the<br>panel before<br>the panel.</h1>
    <p class="line line-a" data-at=".14 .30">You know<br>the answer.</p>
    <p class="line line-b" data-at=".40 .55">Then someone<br>asks why.</p>
    <div class="sheet" data-at=".73 2">
      <p class="sheet-who">Rohit asks</p>
      <p class="sheet-q">${story.question}</p>
      <div class="sheet-a" data-beat=".80"><p class="sheet-who">Varun answers</p><p class="sheet-said">${story.saidLead} <mark>the second one just <span class="ring">overwrites<svg viewBox="0 0 300 90" preserveAspectRatio="none" aria-hidden="true"><path d="M18 52C12 20 92 6 160 7c76 1 130 17 128 41-2 25-72 37-146 36C66 83 6 70 20 41 28 25 70 12 118 9"/></svg></span> the first one.</mark></p></div>
      <div class="sheet-c" data-beat=".90"><p class="sheet-who">Rohit doesn’t let it go</p><p class="sheet-said">“${story.challenge}”</p></div>
    </div>
    <p class="walk-what" data-at="-1 .05">Interview practice for<br>campus placements</p>
    <p class="walk-cue" data-at="-1 .04" aria-hidden="true">Scroll to walk in</p>
  </div>
</section>

<section class="strip-cta"><div class="outer">
  <div><h2>Practise the follow-up before a real panel asks it.</h2><p>Up to three of our ${figureValue("interviewers")} AI interviewers follow up on what you actually said. Then the notes quote you.</p>${trialNote()}</div>
  <p class="pills">${tryButton()}<a class="btn btn-line" href="/colleges/">For colleges</a></p>
</div></section>

<section class="sec path" id="path" aria-labelledby="path-h"><div class="outer">
  <div class="path-head">
    <p class="eyebrow">The gap</p>
    <h2 id="path-h">${gap.problem}</h2>
    <p class="path-promise">${gap.promise}</p>
  </div>
  <ol class="path-row">${milestones.map((m, i) => `<li${i === 0 ? ' class="here"' : ""}${i === milestones.length - 1 ? ' class="goal"' : ""}>
    <div class="tick"><p class="tick-n">Step ${i + 1}</p><h3>${m.name}</h3><p class="path-line">${m.line}</p>${i === 0 ? '<p class="path-here">You are here</p>' : ""}</div></li>`).join("")}</ol>
</div></section>

<section class="sec wait" data-tone="powder"><div class="inner"><div class="wait-head"><p class="eyebrow">The old way</p><h2>${site.oldWay}</h2></div></div>
  <div class="wait-pic">${shot("waiting", "(max-width: 84rem) 100vw, 84rem")}</div>
  <div class="inner"><p class="old-lead">${site.whyNow}</p>
  <ul class="cells3">
    <li><em>Too few turns</em><b>Mock rounds with seniors and faculty</b><span>The closest thing to the day. But evenings are few, and many students get one turn, or none.</span></li>
    <li><em>No follow-up</em><b>Question lists and chatbots</b><span>They ask, and they answer. They don’t come back at the sentence you got wrong.</span></li>
    <li><em>No one asks why</em><b>Practising alone</b><span>You can’t hear the sentence that gives you away, or be asked why.</span></li>
  </ul>
  <p class="kit-link">Want to run one yourselves? ${link("/mock-panel-kit/", "A mock panel for four friends, ten minutes each")}</p></div>
</section>

<section class="chap" data-tone="${inGroup("before")[0].tone}"><div class="outer">
  ${chapter("before", "A practice interview is worth more when it is about your own goal, your own resume and your own code. Start from any of these.")}
  <div class="stack" style="--n:${inGroup("before").length}">${inGroup("before").map((f, i) => `<article class="st" style="--i:${i + 1}">${words(f)}<div class="st-pic" data-tint="${f.tone}">${shot(f, "(max-width: 56rem) 92vw, 60vw")}</div></article>`).join("")}</div>
</div></section>

<section class="chap rounds-chap" data-tone="green"><div class="outer">
  ${chapter("rounds", "Six rounds, the way a placement drive runs them. You speak or type, and somebody answers.")}
  <ul class="wall">${inGroup("rounds").map((f) => `<li data-tone="${f.tone}"><a href="${f.href}">${shot(f, "(max-width: 56rem) 92vw, 50vw")}<h3>${f.name}</h3><p>${(site.trial && f.trialLine) || f.line}</p></a></li>`).join("")}</ul>
</div></section>

<section class="sec" data-tone="blue"><div class="inner">
  <div class="head"><h2>Thirty minutes,<br>planned before you sit down</h2><p>You see who asks about what, and you can remove a part. This plan was made for a student aiming to be a backend developer. You can also choose 10, 15 or 45 minutes.</p></div>
  <ol class="cells">${plan.parts.map((p) => `<li style="--m:${p.minutes}"><span class="cell-n">${p.minutes} min</span><b>${p.part}</b><span>${p.who}</span></li>`).join("")}</ol>
</div></section>

<section class="sec" id="one-sentence"><div class="inner split">
  <div class="split-head"><p class="eyebrow">${groups.after.label}</p><h2>He said it wrong. Here is what happened next.</h2>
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

<section class="after" aria-label="${groups.after.label}">
${inGroup("after").map((f) => `<article class="aft" data-tone="${f.tone}"><div class="aft-pic">${shot(f, "(max-width: 56rem) 100vw, 62vw")}</div>${words(f)}</article>`).join("\n")}
<p class="outer all-link">${link("/features/", `All ${features.length} features, with what each one doesn’t do`)}</p>
</section>

<section class="view"><div class="view-pic" aria-hidden="true">${still("panel")}</div><div class="outer view-words">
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
  <div class="split-head"><h2>The answers, plainly</h2><p>What students and placement officers ask first.</p>${link("/questions/", "See all questions")}</div>
  <div class="folds">
    ${fold(ctx, "Do I need my college to sign up first?", site.trial ? `No. You sign in on your own, with an email address you can open. ${site.trial.need}` : "No. You can sign in on your own with any email address you can open. If your college runs WePrepare, use your college email.", site.trial ? `<p>${link("/questions/#getting-started", "How to get both")}</p>` : "")}
    ${fold(ctx, "Which rounds can I practise?", site.trial ? "Technical and HR interviews, coding and aptitude. Course vivas work when your college’s courses have been loaded. Group discussions aren’t open during testing yet." : "Technical and HR interviews, group discussions, coding and aptitude. Course vivas work when your college’s courses have been loaded.", `<p>${link("/rounds/", "What each round tests, and which to practise first")}</p>`)}
    ${fold(ctx, "Do you help with referrals?", "Yes, for the students who prepare hardest and rank at the top. We help them land referrals at top MNCs. A referral gets you into the room; the offer letter is still yours to win.")}
    ${fold(ctx, "Will I get a score?", "Not for an interview. The notes tell you what held, what was missing and how to fix it. Scores stay hidden until we have checked them against human raters. The coding round does show a mark, because tests either pass or fail.")}
    ${fold(ctx, "What happens to my voice?", "Your recorded answer is sent to a speech service to be turned into text, and we don’t keep the recording unless you ask us to.", `<p>The text goes to the AI models that run the panel. ${link("/your-data/", "See where everything goes")}</p>`)}
    ${fold(ctx, "What does it cost?", "We don’t publish a price yet. Nothing on this site or in the app asks for payment details today. Colleges agree terms with us directly.")}
    ${fold(ctx, "What can a placement officer see?", "Today, two weekly totals, and any report a student chooses to share. There is no batch report yet.", `<p>${link("/colleges/", "What a college gets, and what it doesn’t yet")}</p>`)}
  </div>
</div></section>

<section class="close"><div class="outer"><h2>The other chair<br>is yours.</h2><div><p>Start with fifteen minutes on one subject you think you know.</p>${tryButton()}</div></div></section>`,
};
