import { site } from "../../site.config.mjs";
import { qa, table, list, link } from "../components.mjs";

export default {
  path: "/your-data/",
  tone: "slate",
  title: "Where your data goes when you practise",
  section: "Your data",
  description: "What WePrepare stores, which outside services receive your voice and answers, who can see them, and what our delete button covers.",
  crumbs: [["/", "Home"], ["/your-data/", "Your data"]],
  body: (ctx) => `<div class="page-head"><div class="wrap"><h1>Where your data goes</h1>
<p class="lead">A practice panel has to hear you, so some of what you say leaves our server. This page says what, where it goes, and what isn’t finished. It describes how the app works today. The ${link("/privacy/", "privacy policy")} and ${link("/terms/", "terms of use")} are on their own pages.</p></div></div>
<div class="wrap wide">${table(["What", "Where it goes", "When", "Do we keep it?"], [
  ["Your recorded voice in an interview", "Groq, to be turned into text", "Each time you answer by speaking", "No, unless you switch on “Keep my answers”"],
  ["Your live speech", "Your browser’s own speech service, for the captions", "While you talk", "No"],
  ["Your answers as text", "Groq and NVIDIA, whose computers run the AI models", "During the interview, and when notes are written", "Yes. They are your notes and history"],
  ["Your voice in a group discussion", "A speech-to-text service. Which one depends on how the server is set up", "During the discussion", "The transcript, for your report"],
  ["What AI participants say", "Microsoft’s voice service, to be spoken aloud. Their lines can repeat your point", "During the discussion", "In the transcript"],
  ["Your camera picture", "Nowhere. It is shown only to you", "If you switch it on", "No"],
], { caption: "Checked in the app’s code on 7 December 2026" })}${site.trial ? `<p>While we’re testing, what goes to Groq goes through your own Groq account, with the key you add. ${site.trial.key}</p>` : ""}</div>
<div class="wrap qas">
${qa(ctx, "What do you store about me?", "Your email, the name you give, your resume if you upload it, your answers, the notes on them, and the skill graph built from them.", "<p>All of it is stored on our server, which is rented from Amazon Web Services in Sydney, Australia. While we’re testing, your browser speaks the interviewer’s lines. Some browsers, Microsoft Edge among them, make that voice on their maker’s servers, so the text of the question goes there.</p>")}
${qa(ctx, "Who can see it?", "You can. Placement staff see weekly totals, and a report only if you share it. An administrator can open a report by giving a reason, which you can see.", "")}
${qa(ctx, "Can I delete it?", "Yes, yourself. You can delete one resume from your list, and we delete a resume you haven’t used for 12 months, after reminding you by email. The delete button in Settings removes your interviews, answers, notes, resumes, goals, vivas, aptitude tests, speaking-coach drills, integrity checks, reports, the GitHub repositories and coding profiles you linked, company reports you wrote, and skill graph, and shows which parts confirmed.",
  `<p>If a part doesn’t confirm, ${link("/contact/", "write to us")} from the email you signed in with and we’ll remove it by hand. Your email stays on our sign-in list until you ask us to remove it. The record of your consent stays, marked withdrawn, and material you shared with everyone stays for other students, without your name. Our backups keep an older copy until newer ones replace them; we keep the last 14.</p>`)}
${qa(ctx, "Can I practise without my voice going anywhere?", "Yes. Type your answers. The text still goes to the AI services that run the panel, but no recording is made.", "")}
${qa(ctx, "Do those services train on my answers?", "We haven’t finished checking each provider’s terms, so we won’t tell you they don’t. The answer will be on this page before the first college starts.", "")}
${qa(ctx, "What does this website collect?", "Nothing about you. It has no tracking, no cookies and no account. It remembers your light or dark setting, in your own browser. Until you close the tab, your browser also keeps the first page you opened, the site that sent you and any campaign tag. They go into the email draft, where you can delete them.",
  list([site.appOnline ? `“${site.tryLabel}” takes you to the app, where the table above applies.` : `“${site.tryLabel}” opens an email draft to the founders, like the contact form. Nothing is sent until you press send.`, "The contact form opens your own email program. The message includes the first page you opened here, the site that sent you and any campaign tag, where you can see and delete them before sending. The site itself receives nothing."]))}
</div>`,
};
