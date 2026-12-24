import { site } from "../../site.config.mjs";
import { fold, link, figure, tryButton } from "../components.mjs";

// Every question here is real: asked by us of the product, or what a student or a placement officer asks first.
// Answers were checked against the app's code on 7 December 2026; sign-in, session length, rounds and deletion again on 25 December.
const groups = (ctx) => [
  ["Getting started", [
    ["Who is WePrepare for?", "Students preparing for campus placements who know their subjects but want to practise being questioned on them. Placement cells can run it for a batch."],
    ["Do I need my college to sign up first?", site.trial ? "No. You sign in on your own, with an email address you can open. While we’re testing you also need an invite code from us." : "No. You can sign in on your own with any email address you can open. If your college runs WePrepare, use your college email."],
    ...(site.trial ? [
      ["How do I get an invite code?", `Write to us at ${site.teamEmail} and say which college you’re at and when your next drive is. Each code works for one email address.`],
      ["Why do I need my own Groq key?", `Groq runs the AI that asks and marks. While we’re testing, each student’s sessions run on their own Groq account. ${site.trial.key}`],
      ["When can I practise?", `${site.trial.hours} Outside those hours the button tells you so.`],
    ] : []),
    ["What do I need to start?", "A laptop or desktop with a current Chrome or Edge, an email address, and a microphone if you want to speak. Nothing is installed."],
    ["Is there a phone app?", "No. Use a laptop or desktop for now."],
    ["Which languages does the panel speak?", "English only. There is no Hindi or Hinglish version yet."],
    ["How long is a session?", "You choose 10, 15, 30 or 45 minutes. Fifteen minutes is five to seven questions."],
  ]],
  ["In the interview", [
    ["Who are the interviewers?", `${figure("interviewers")} AI interviewers, each with a name, a job title, a subject and a manner. Their faces and voices are generated, and every one is labelled AI on screen.`],
    ["Do I have to speak?", "No. You can type every answer. Speaking is better practice, because saying an answer is what a real panel asks of you."],
    ["How does the panel decide what to ask next?", "From your answer. A wrong claim is challenged, a vague one gets a request for specifics, a strong one gets a harder follow-up.", `<p>${link("/how-it-works/", "How the panel works")}</p>`],
    ["Can it ask about my resume or a job description?", "Yes. You can start a session from your resume, a job description you paste, a goal such as backend developer, or one subject."],
    ["Can I pause, repeat or skip?", "Yes. You can ask for a question again, skip it and get a different one, or pause a set number of times per interview."],
    ["Which rounds can I practise?", site.trial ? "Technical and HR interviews, coding and aptitude. Course vivas work when your college’s courses have been loaded. Group discussions aren’t open during testing yet." : "Technical and HR interviews, group discussions, coding and aptitude. Course vivas work when your college’s courses have been loaded.", `<p>${link("/rounds/", "Every round, and which to practise first")}</p>`],
  ]],
  ["Before and after the interview", [
    ["Can it make a plan for the job I want?", `Yes. Pick one of ${figure("roles")} roles, a date and your hours. You get the topics in order, with dates that follow your own pace, and interviews aimed at the goal.`, `<p>${link("/features/roadmap/", "How the roadmap works")}</p>`],
    ["Will it check my resume?", "It lists the claims you may have to defend, which one to fix first, and the questions each invites. It gives no ATS score, because nobody outside a company can know one.", `<p>${link("/features/resume/", "What it does with your resume")}</p>`],
    ["Can it ask about my GitHub project?", "Yes. It finds up to twelve decisions in your code and asks about each at its line. It never runs the code and gives no verdict on it.", `<p>${link("/features/github-projects/", "What it looks for")}</p>`],
    ["Does it help with ums and long pauses?", "Yes, once you’ve given three spoken answers. The coach counts fillers, long pauses and pace, then gives you short drills for one habit. Accent is never counted.", `<p>${link("/features/communication-coach/", "How the coach works")}</p>`],
    ["Will I know whether I’m getting better?", "Every second week you get a short report with what you earned, one hard truth and the next step. Every number in it can be traced to your own sessions.", `<p>${link("/features/reports/", "What is in the report")}</p>`],
  ]],
  ["Notes and scores", [
    ["What do the notes say?", "For each question: what you got right, what was missing or wrong, the words you used, and how to fix it."],
    ["Will I get a score?", "Not for an interview. Scores stay hidden until we have checked them against human raters. The coding round does show a mark, because tests either pass or fail."],
    ["How are answers judged?", "On correctness, depth and communication, against a checklist of what a strong answer to that question covers. Every judgement has to quote your words.", `<p>${link("/how-answers-are-judged/", "How your answers are judged")}</p>`],
    ["How do I know a note is about what I actually said?", `It quotes you. In our test sessions, ${figure("quotes")} quotes in the notes matched the transcript character for character.`],
  ]],
  ["Your data", [
    ["What happens to my voice?", "Your recorded answer is sent to a speech service to be turned into text, and we don’t keep the recording unless you ask us to.", `<p>${link("/your-data/", "Where everything goes")}</p>`],
    ["Who sees my answers?", "You do. Placement staff see totals, and a report of yours only if you share it. An administrator can open a report by giving a reason, which you can see."],
    ["Can I delete my data?", "Yes, most of it yourself. The delete button in Settings removes your interviews, answers, notes, resumes, goals and skill graph, and shows which parts confirmed. The page on your data lists what it doesn’t reach yet."],
    ["Do you train AI models on my answers?", "We don’t train any model on them. Whether the outside services that run the panel keep what they receive is something we’re still checking, and the answer will be on the data page before the first college starts."],
  ]],
  ["For colleges", [
    ["What does a college get?", "A panel each student can practise with on their own time, notes that quote their answers, and group discussion, viva, coding and aptitude practice in one record.", `<p>${link("/colleges/", "The college page")}</p>`],
    ["What can a placement officer (TPO) see?", "Two weekly totals, and any report a student chooses to share. There is no batch report yet."],
    ["Can students use our college login?", "Not yet. Students sign in with an email address and a one-time code."],
    ["Can we upload our student list?", "Not yet. Each student signs in on their own."],
    ["Does it connect to our ERP or learning system?", "No. Nothing needs connecting, and nothing can be exported to one yet."],
    ["Can we export results?", "Not as staff. A student can download their own data."],
    ["What must our IT team provide?", "Laptops or a lab with a current Chrome or Edge, permission to use the microphone, and a steady internet connection for spoken practice. Typing works on a slow one."],
    ["Who helps when something breaks?", "During a pilot you deal with the founders directly. The hours and reply time are written into the pilot’s one-page agreement."],
    ["How does a pilot work?", "Six weeks, one group of students, and a decision on an agreed date. What counts as success is written down before it starts.", `<p>${link("/colleges/pilot/", "How a pilot works")}</p>`],
    ["What does it cost?", "We agree terms with each college directly, because it depends on how many students practise and how often. No price is published yet."],
  ]],
  ["About WePrepare", [
    ["Is it a tool for employers to screen candidates?", "No. It is practice for students. It isn’t a hiring tool, and it isn’t an exam test series."],
    ["Is using it cheating?", "No. It is practice, done before the interview. WePrepare has nothing that listens to a real interview and feeds you answers, and we won’t build it."],
    ["Has anyone used it yet?", "Only our own team, in test sessions. We’re choosing our first partner colleges now, so there are no reviews or results to show yet."],
    ["Who builds it?", `Three co-founders. ${link("/about/", "Who we are")}`],
  ]],
];

export default {
  path: "/questions/",
  tone: "blue",
  title: "Questions about WePrepare, answered plainly",
  ogTitle: "The answers, plainly",
  description: "What students and placement officers ask about WePrepare: getting started, the interview, notes and scores, your data, and running it for a college.",
  section: "Questions",
  crumbs: [["/", "Home"], ["/questions/", "Questions"]],
  body: (ctx) => {
    const list = groups(ctx);
    return `<div class="page-head"><div class="wrap"><h1>The answers, plainly</h1><p class="lead">Short answers first. Where there’s more to say, the link goes to the page that says it. Checked against the app on 25 December 2026.</p>
<p class="toc">${list.map(([g]) => `<a href="#${g.toLowerCase().replace(/[^a-z]+/g, "-")}">${g}</a>`).join("")}</p></div></div>
<div class="wrap">${list.map(([g, qs]) => `<section class="qgroup" id="${g.toLowerCase().replace(/[^a-z]+/g, "-")}"><h2>${g}</h2><div class="folds">${qs.map(([q, a, d = ""]) => fold(ctx, q, a, d)).join("")}</div></section>`).join("")}</div>
<section class="onward"><div class="wrap"><h2>Still have a question?</h2><div><p>Write to the founders. You’ll get an answer from one of the three people building it.</p><p class="pair"><a class="btn btn-main" href="/contact/">Write to us</a> ${link(site.signIn, `Or ${site.tryLabel.toLowerCase()}`)}</p></div></div></section>`;
  },
};
