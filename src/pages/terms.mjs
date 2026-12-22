import { site } from "../../site.config.mjs";
import { qa, list, link } from "../components.mjs";

// The terms of use (website review W29, 22 December 2026). Plain words, true to what WePrepare is today: a practice
// tool in testing, run by three founders, not a company yet. Approved by the owner on 25 December 2026. Not legal
// advice: have it checked before the first college starts.
export default {
  path: "/terms/",
  tone: "slate",
  title: "Terms of use",
  section: "Terms of use",
  description: "The terms for using WePrepare: what it is and isn't, what we ask of you, what stays yours, and what we can't promise while it is being tested.",
  crumbs: [["/", "Home"], ["/terms/", "Terms of use"]],
  body: (ctx) => `<div class="page-head"><div class="wrap"><h1>Terms of use</h1>
<p class="lead">By using WePrepare you agree to these terms. They are short, and written to be read. ${link("/privacy/", "The privacy policy")} says what happens to your data.</p></div></div>
<div class="wrap qas">
${qa(ctx, "What is WePrepare?", "Interview practice for students preparing for campus placements, with an AI panel that follows up on what you said. It is being tested, so it changes often.",
  "<p>It isn’t a hiring or screening tool, an exam test series, or an assistant for a real interview.</p>")}
${qa(ctx, "Who can use it?", "Students preparing for placements, and the staff of colleges that run it. You need an email address you can open, and you sign in with a code sent to it, or with an invite code from us.",
  "<p>While it is being tested, places are limited and we decide who gets one.</p>")}
${qa(ctx, "What do you ask of me?", "Use it to practise, and keep it fair for everyone else.",
  list([
    "Don’t use it during a real interview or test, or to help someone else cheat in one.",
    "Upload only your own resume and your own work, and link only profiles that are yours.",
    "Don’t try to break it, get around its limits, or reach anyone else’s data.",
    "Keep your sign-in and your invite code to yourself. The code belongs to the first email that uses it.",
  ]))}
${qa(ctx, "What stays mine?", "Your resume, your answers, your code and your own words stay yours. You let us use them only to run your practice, as the privacy policy says.", "")}
${qa(ctx, "Can I rely on the notes and scores?", "Use them as a coach’s opinion, not a verdict. The notes are written by AI models, and they can be wrong.",
  `<p>Every note quotes the words it is about, so you can check it yourself. ${link("/how-answers-are-judged/", "How answers are judged")} says how they are made and where they fall short.</p>`)}
${qa(ctx, "Will WePrepare get me a job?", "No one can promise that, and we don’t. Students who prepare hardest and rank at the top get help with referrals. The offer letter you win yourself.", "")}
${qa(ctx, "What can’t you promise while it is being tested?", "That it is always up, that a feature stays as it is, or that nothing is ever lost.",
  "<p>We will tell you before we remove something you rely on, and we keep your data as the privacy policy says. To the extent the law allows, WePrepare isn’t liable for losses that come from using it, or from not being able to.</p>")}
${qa(ctx, "Can my access end?", "You can stop at any time and ask us to delete your data. We can end access for anyone who breaks these terms, and we will say why.", "")}
${qa(ctx, "Which law applies?", "The law of India.", "")}
${qa(ctx, "What if these terms change?", "We will change this page and the date at its foot. If a change matters to how you use WePrepare, we will tell you by email first.",
  `<p>Questions about these terms: ${site.teamEmail}.</p>`)}
</div>`,
};
