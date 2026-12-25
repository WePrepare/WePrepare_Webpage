import { site } from "../../site.config.mjs";
import { qa, list, link } from "../components.mjs";

// The privacy policy (website review W29, 22 December 2026). Written from what the site and the app do today:
// /your-data/ (checked in the app's code on 7 December 2026), the welcome (M04's profile), the coding round (M07),
// the aptitude round (M10) and the interviews (M06). The founders read it before it is published, and it changes
// whenever what the app does with data changes. Approved by the owner on 25 December 2026 and checked
// that day against the live server. Not legal advice: have it checked before the first college starts.
export default {
  path: "/privacy/",
  tone: "slate",
  title: "Privacy policy",
  section: "Privacy policy",
  description: "What WePrepare collects when you practise, why, which services receive it, who can see it, how long it is kept, and how to have it removed.",
  crumbs: [["/", "Home"], ["/privacy/", "Privacy policy"]],
  body: (ctx) => `<div class="page-head"><div class="wrap"><h1>Privacy policy</h1>
<p class="lead">This says what WePrepare collects, why, where it goes and what you can do about it. It covers the website and the app. For the same facts as a table, with what isn’t finished yet, see ${link("/your-data/", "where your data goes")}.</p></div></div>
<div class="wrap qas">
${qa(ctx, "Who is responsible for my data?", `WePrepare, run by its three founders. Write to ${site.teamEmail} about anything on this page.`,
  "<p>WePrepare is not a registered company yet. When it is, its legal name and address will be on this page.</p>")}
${qa(ctx, "What does the website collect?", "Nothing that identifies you. It has no tracking, no cookies and no account. Your browser keeps your light or dark setting, and, until you close the tab, the first page you opened, the site that sent you and any campaign tag.",
  "<p>Those three go into an email only if you write to us from the contact or early-access form, and you can delete them from the draft before sending. The site itself receives nothing.</p>")}
${qa(ctx, "What does the app collect?", "What you give it to practise: your email, your name, your resume, your answers, and the notes and records built from them.",
  list([
    "<b>To sign in:</b> your email address. You sign in with a one-time code sent to it, or, while we’re testing, with an invite code. An invite code belongs to the first email that uses it. We keep the email you sign in with on our sign-in list, so that your code works for you alone and we can remind you before an unused resume is deleted.",
    "<b>In the welcome:</b> your name, your resume and what is read from it (such as your degree and CGPA), your programme, semester, courses and the grades you choose to give, the role you are aiming for, your coding profiles and a GitHub repository, your drives, your pace, and three answers in your own words.",
    "<b>When you practise:</b> your answers as text, your spoken answers while they are turned into text, the code you write in a coding round, your choices in an aptitude section, and the notes, reports and skill graph built from them. If you paste text into a typed answer in a mock interview, we also keep how many characters were pasted.",
    "<b>Your recorded voice</b> is kept only if you switch on “Keep my answers”.",
    "<b>Your camera picture</b> is shown only to you. It is never sent anywhere.",
  ]))}
${qa(ctx, "Why do you use it?", "Only to run your practice: to ask you questions about your own resume, projects and weak spots, to write notes on your answers, and to remember what you have shown.",
  "<p>We don’t sell it, and we don’t use it for advertising. We read what you wrote in your own words, and messages you send us, to answer you and to improve WePrepare.</p>")}
${qa(ctx, "Which outside services receive it?", "The ones that run the practice panel. Each gets only what its part needs.",
  list([
    "<b>Groq</b> turns your recorded voice into text, and runs AI models on your answers.",
    "<b>NVIDIA</b> runs AI models on your answers and writes some notes.",
    "<b>Microsoft’s voice service</b> speaks the lines of AI participants in a group discussion. Those lines can repeat your point.",
    "<b>Your browser’s own speech service</b> writes the live captions while you talk, and speaks the interviewer’s lines.",
    "<b>GitHub, LeetCode, Codeforces, CodeChef and HackerRank</b> are read for the public profiles and the repository you link. We send them only your handle or link.",
  ]) + `<p>While we’re testing, your browser speaks the interviewer’s lines. Some browsers, Microsoft Edge among them, make that voice on their maker’s servers, so the text of the question goes there.</p><p>The app and everything it stores are on a server rented from Amazon Web Services in Sydney, Australia, so your data is kept outside India. Sign-in codes and reminders are sent through Google’s mail service. This website is hosted by Render.</p>`)}
${qa(ctx, "Do those services train on my answers?", "We haven’t finished checking each provider’s terms, so we won’t tell you they don’t. The answer will be here before the first college starts.", "")}
${qa(ctx, "Who can see my data?", "You can. Placement staff see weekly totals, and your own report only if you share it. An administrator can open a report by giving a reason, and you can see that reason.",
  "<p>Nobody outside WePrepare sees your answers, except the services above while they process them.</p>")}
${qa(ctx, "How long do you keep it?", "Until you delete it or ask us to. A resume also goes by itself once you haven’t used it for 12 months.",
  "<p>Opening a resume, changing it, uploading it again or being interviewed on it counts as using it. Before one is deleted we email you every week in the last month, and every day in the last week. If you open it, it stays for another 12 months. If our emails can’t reach you, we keep it until they do. The projects and skills we read from it stay in your library until you delete them. We haven’t set a time limit for anything else.</p><p>We also back up the app’s data. A backup keeps an older copy of what you deleted until newer ones replace it; we keep the last 14.</p>")}
${qa(ctx, "What can I do about my data?", "See it, correct it, take back a choice, and have it removed.",
  list([
    "Correct your profile at any time in Settings.",
    "Delete a single resume at any time from your list of resumes.",
    "Switch “Keep my answers” off at any time. Recordings made after that are not kept.",
    `Delete: the button in Settings removes your interviews, answers, notes, resumes, goals, vivas, aptitude tests, speaking-coach drills, integrity checks, reports, the GitHub repositories and coding profiles you linked, company reports you wrote, and skill graph. It shows which parts confirmed. If one doesn’t, ${link("/contact/", "write to us")} from the email you sign in with, and we will remove it by hand. Your email stays on our sign-in list until you ask us to remove it. The record of your consent stays, marked withdrawn, and material you shared with everyone stays for other students, without your name.`,
    `Ask for a copy of what we hold, or ask a question about it, at ${site.teamEmail}.`,
  ]))}
${qa(ctx, "How is it kept safe?", "It is stored on the server WePrepare runs on, and every request to it has to come from your own signed-in session.",
  "<p>No system is perfectly safe. If something goes wrong with your data, we will tell you, and say what happened.</p>")}
${qa(ctx, "Who is it for?", "Students preparing for campus placements, and the staff of colleges that run WePrepare. It isn’t meant for children.", "")}
${qa(ctx, "What if this policy changes?", "We change it when what the app does with your data changes, and the date at the foot of this page moves.",
  "<p>If a change affects data you have already given us, we will tell you by email before it applies.</p>")}
</div>`,
};
