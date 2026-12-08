import { qa, steps, list, table, link, figure, tryButton, shot, featureTable, screen } from "../components.mjs";
import { features, groups, inGroup, feature } from "../../data/features.mjs";

// One entry per feature that has no page elsewhere (the rounds and the notes do). Every claim was checked against the app's code.
const pages = {
  "roadmap": {
    title: "A roadmap from your career goal to your first interview",
    description: "Pick one of 63 career roles and a date, and get the topics in the order they build on each other, with hours, dates and interviews aimed at the goal.",
    lead: "“I want to be a backend developer by March.” It is a good sentence, and on Monday morning it doesn’t tell you what to open first.",
    sections: (ctx) => [
      qa(ctx, "What is the roadmap?", `An ordered list of what to learn for one role, worked out from what depends on what. You choose from ${figure("roles")} roles, your tools, a date, and the hours you have.`,
        `<p>In the picture, the sample student Varun is aiming to be a backend developer by 1 March, on 14 hours a week. The stops come from his plan in the app. The ticks are drawn in to show how a route looks partway.</p>`),
      qa(ctx, "How do I set a goal?", "Write it in your own words or look through the roles. Before you commit, you see how much work it is and whether the date is realistic.",
        steps([
          ["Say what you want to become.", "For example: a backend developer using FastAPI, by March."],
          ["Choose your tools.", "For each choice you see why you’d pick it and what to watch for."],
          ["Set the date and the hours.", "The preview compares the hours needed with the hours you have."],
          ["Start.", "You get the first milestones, and an interview that fits them."],
        ])),
      qa(ctx, "What does it show me each week?", "What to do first and what comes next, with dates that follow the pace you’re really keeping.",
        table(["View", "What it answers"], [
          ["What first, what next", "Which topic now, how many hours, and by when"],
          ["Topics", "Which are strong, average or weak, and which haven’t been asked about yet"],
          ["Problem solving", "Which patterns you’ve done, at easy, medium and hard"],
          ["Projects", "Which of the role’s tools your own repositories show, and which they don’t"],
          ["Timetable", "The next two weeks on your own days, which you can add to a calendar"],
        ], { caption: "The main views of a goal’s roadmap" })),
      qa(ctx, "What counts as progress?", "What you show in an answer. A topic that was never asked about isn’t counted as weak. It is marked “not yet assessed”.",
        table(["What happened", "How much it counts"], [
          ["You answered questions on it, and the answer held", "In full, at the level you showed"],
          ["It is on your resume", "A little, until an interview checks it"],
          ["You marked it as studied", "Less, and it asks you again after three days"],
          ["Nothing yet", "Nothing, and it isn’t held against you"],
        ])),
      qa(ctx, "What if I change my mind?", "You see what the change would do before you make it: what is new, what drops out, and which of your evidence still counts.",
        "<p>You can also hold more than one goal. A topic two goals share is learned once and counted for both.</p>"),
      qa(ctx, "How can I do this without WePrepare?", "Take one job description for the role you want. List what it asks for, then write under each item what you’d need to know first.",
        "<p>Start with whatever appears at the bottom of the most lists. That is the topic holding up the others.</p>"),
      qa(ctx, "What can’t it do?", "It can’t say whether a company will hire you, and it covers computing roles far better than other branches.", ""),
    ],
  },
  "resume": {
    title: "Find the resume lines an interviewer will ask about",
    description: "Upload your resume and see each claim you may have to defend, the one to fix first, likely questions and warning signs. There is no resume score.",
    lead: "You wrote “reduced response time by 75%” at two in the morning. Somebody is going to ask you how you measured it.",
    sections: (ctx) => [
      qa(ctx, "What does it do with my resume?", "It reads the file and lists the claims in it: the sentences that say you did something. Those are the ones an interviewer can ask you to defend.",
        table(["You get", "Which means"], [
          ["Your claims, in order", "Which lines are easy to defend and which are thin"],
          ["“Fix this first”", "The one line that would gain most from a rewrite"],
          ["Likely questions", "What a panel would ask about each line"],
          ["Warning signs", "Gaps, dates that don’t fit, the same thing said twice, big words with nothing behind them"],
        ])),
      qa(ctx, "How do I use it?", "Upload a PDF or a Word file, check that it was read correctly, and go through the claims from the top.",
        steps([
          ["Upload the file you send to companies.", "If it can’t be read, paste the text."],
          ["Correct what it got wrong.", "Rename a section, fix a date, or strike out a line with “that isn’t mine”."],
          ["Read the first claim it picked.", "Say aloud how you’d defend it."],
          ["Start an interview on your resume.", "The panel asks about the claims, with follow-ups."],
        ])),
      qa(ctx, "Will I get an ATS score?", "No. Companies set up their screening software differently and don’t publish how, so a number from us would be made up.",
        "<p>What you get instead is a short list of things you can fix tonight, each with its reason.</p>"),
      qa(ctx, "Will it rewrite my resume?", "It suggests a shape for a weak line and leaves the facts to you. It can also suggest changes to fit a job description, on a copy.",
        `<p>The resume you uploaded is never changed. ${link("/features/job-description/", "How a copy is fitted to a job")}</p>`),
      qa(ctx, "How can I do this without WePrepare?", "Underline every number and every verb on your resume. For each, write one line: how do I know, and what did I do myself?",
        "<p>If you can’t fill in a line, change the sentence before someone asks you about it.</p>"),
      qa(ctx, "What can’t it do?", "It can’t know whether a claim is true, and it won’t tell you that a company will shortlist you.",
        `<p>You can delete a resume, and the stored file goes with it. ${link("/your-data/", "Where your data goes")}</p>`),
    ],
  },
  "job-description": {
    title: "Practise for one particular job description",
    description: "Paste a job description to see what it asks for, what you've already shown and what's missing, then be interviewed on the gap and tailor your resume.",
    lead: "The posting asks for nine things. You have five, you think. The drive is on Thursday, and the evening you have left should go to the right one.",
    sections: (ctx) => [
      qa(ctx, "What does it do with a job description?", "It reads out what the job asks for and sets each item beside what you’ve shown in your own answers so far.",
        table(["Beside a requirement", "It means"], [
          ["Strong", "You’ve answered questions on it and the answers held"],
          ["Weak", "You’ve been asked, and it didn’t hold yet"],
          ["Not measured", "You haven’t been asked enough to say, so nothing is claimed either way"],
        ])),
      qa(ctx, "How do I use it before a drive?", "Paste the posting, look at what’s missing, and start an interview from it. The questions go where the gap is.",
        steps([
          ["Paste the job description.", "It is saved, so you can come back to it."],
          ["Read the gap.", "Start with what’s weak, then what’s not measured."],
          ["Start a 30-minute interview from it.", "The panel spends its time on the gap."],
          ["Redo the weakest two questions the next day.", ""],
        ])),
      qa(ctx, "Can it fit my resume to the job?", "Yes, on a copy. Each suggestion shows the line it would change, the words in the posting behind it, and why. You accept or refuse each one.",
        "<p>It never adds a fact. If the job asks for something your resume doesn’t show, it asks you about it instead of writing it in. You see the finished PDF beside the posting as you go.</p>"),
      qa(ctx, "How can I do this without WePrepare?", "Copy the posting into two columns. On the right, write the sentence you’d say to prove each line. The empty ones are your evening.",
        "<p>Watch the words the posting uses twice. Those are usually what the first question is about.</p>"),
      qa(ctx, "What can’t it do?", "It can’t tell you what that company’s interviewers will ask, and it can’t read what a posting leaves out.",
        "<p>It knows computing skills best. A posting full of requirements from another field will have items it can’t measure, and it says so.</p>"),
    ],
  },
  "github-projects": {
    title: "Interview questions about your own GitHub project",
    description: "Give it a GitHub project and it finds up to 12 decisions in your code, each with its file and line and four questions. It never runs or judges the code.",
    lead: "“Walk me through your project” is the easy part. Then they open a file, point at a number, and ask why it isn’t ten times bigger.",
    sections: (ctx) => [
      qa(ctx, "What does it look for in my code?", "Decisions: places where you could have done something else. It finds up to twelve and shows the file and line of each.",
        table(["A decision such as", "A question it invites"], [
          ["A cache that expires after 30 seconds", "Why 30 seconds? What breaks at 3, or at 300?"],
          ["An error caught and ignored", "Which error did you expect there? What does the user see?"],
          ["A threshold or a setting", "How did you arrive at that number?"],
          ["A table design", "What would you change if there were a hundred times more rows?"],
        ], { caption: "Examples written for this page. Yours come from your own files" })),
      qa(ctx, "What do I get for each decision?", "Four questions that go one step deeper each time, and an easier one to fall back on if you’re stuck.",
        "<p>It also draws the project’s parts and how they depend on each other, which is a good picture to have in your head when someone says “walk me through it”.</p>"),
      qa(ctx, "Is it safe to give it my project?", "It reads the code and never runs it. If it finds a password or a key you committed by mistake, it tells you privately to change it.", ""),
      qa(ctx, "Will it say whether I wrote the code?", "No. It never says a project is copied or original, and nothing it finds changes a mark anywhere in WePrepare.",
        "<p>It can show what share of the commits are yours, as a range. Where the history can’t tell, it says it can’t tell.</p>"),
      qa(ctx, "How can I do this without WePrepare?", "Open your largest file and mark every number, every “if” you hesitated over, and every error you swallowed. Explain each one aloud.",
        "<p>“I copied it and it worked” is an honest answer to find at home. Look up why it works before the interview.</p>"),
      qa(ctx, "What can’t it do?", "It doesn’t tell you whether the code is good, and it reads some languages in more depth than others.", ""),
    ],
  },
  "communication-coach": {
    title: "Fillers, pauses and pace: how your spoken answers sound",
    description: "A communication coach that counts the ums, long pauses and pace in your spoken interview answers, picks one habit, and gives short spoken drills for it.",
    lead: "You knew the answer. It began eleven seconds in, after two ums and a story about your second year.",
    sections: (ctx) => [
      qa(ctx, "What does the coach show me?", "Each spoken answer, laid out in time, with what you said and when you stopped saying anything.",
        table(["It counts", "Because"], [
          ["Filler words, such as “um”", "A few are human. One before every sentence is a habit"],
          ["Pauses longer than a second and a half", "Thinking is fine. Silence in the middle of a sentence loses people"],
          ["Pace", "Nerves speed you up, and you don’t notice"],
          ["When the answer started", "The first sentence should be the answer, then the reasons"],
        ])),
      qa(ctx, "What do I do with it?", "Work on one habit. The coach picks the one that costs you most and gives you short spoken drills for it, until it settles.",
        steps([
          ["Answer aloud in an interview.", "It needs three spoken answers before it says anything."],
          ["Open the coach.", "Look at one answer on the timeline."],
          ["Do a drill.", "They are short and spoken. One has you answer a question from your own interview again, then shows both versions side by side."],
          ["Go back to a real interview", "and see whether the habit changed."],
        ])),
      qa(ctx, "Does it judge my accent or my English?", "No. Accent and grammar aren’t counted at all, and mixing Hindi and English is never marked as a mistake.",
        "<p>It also gives no score. Everything it shows is a count from your own recording’s words and timing.</p>"),
      qa(ctx, "How can I do this without WePrepare?", "Record one answer on your phone. Count the seconds before you reach the answer, then record it again and start with that sentence.",
        "<p>Change one thing at a time. Trying to fix your pace, your ums and your structure in one go fixes none of them.</p>"),
      qa(ctx, "What can’t it do?", "It works from your words and their timing, so it can’t hear nervousness, warmth or how you come across in a room.",
        `<p>The speech recognition misses about one “um” in three, so the count is a little low. Typed answers have nothing to show. ${link("/your-data/", "What happens to your voice")}</p>`),
    ],
  },
  "mentor": {
    title: "An AI mentor who talks you through your last interview",
    description: "After your practice interviews, an AI mentor goes through what held, the one thing to fix and at most three steps, and asks next time whether you did them.",
    lead: "The notes are honest and there are twelve of them. What you want is somebody to say which one matters.",
    sections: (ctx) => [
      qa(ctx, "What is a talk with a mentor like?", "A short talk you watch like a video. The mentor quotes your best moment, names the one thing to fix, and leaves you with at most three steps.",
        steps([
          ["Hello.", "It opens with something you actually said."],
          ["How it’s going.", "Your interviews this week against your own goal, and whether you did what you said you would."],
          ["What went well, and what didn’t.", "One thing each, in your words."],
          ["The plan.", "At most three steps. Each has a time, and a button that starts it."],
          ["Your call.", "One thing you agree to do before next time."],
        ])),
      qa(ctx, "Who are the mentors?", "Kabir, Tara, Sunita and Prakash: four AI characters with the manner of people a few years ahead of you at work. You choose one, and can change.",
        "<p>Their faces and voices are generated. You can watch, listen or just read.</p>"),
      qa(ctx, "When does it happen?", "After every one, two or three interviews. You choose which. The mentor can also go through your notes with you, one weak answer at a time.", ""),
      qa(ctx, "Can I trust what it says?", "Every line has to rest on something from your own sessions. A line with no fact behind it is cut before you hear it.",
        list(["It can’t use a number that isn’t in your record.", "It can’t compare you with other students.", "It can’t promise a result. You won’t hear “you’re ready for” a company."])),
      qa(ctx, "How can I do this without WePrepare?", "After a mock interview, ask a senior one question: “If I fix only one thing before next week, what should it be?” Write it down.",
        "<p>Then ask them to check on the day you agree. Being asked is most of what makes a plan happen.</p>"),
      qa(ctx, "What can’t it do?", "It isn’t a person. If you’re struggling with more than interviews, talk to someone you trust or your college’s counsellor.", ""),
    ],
  },
  "skill-graph": {
    title: "A record of what you’ve shown, and questions that come back",
    description: "WePrepare keeps what you showed on 323 concepts with the answer behind each mark, brings weak ones back later, and keeps your questions to try again.",
    lead: "Three weeks ago you got hash collisions wrong, read about them once, and never thought of them again. Somebody should have.",
    sections: (ctx) => [
      qa(ctx, "What does it remember?", `What you showed on each idea, with the answer it was judged on. There are ${figure("concepts")} concepts in all, joined by what depends on what.`,
        "<p>Every round feeds the same record, so a technical interview can pick up something a coding round showed.</p>"),
      `<section class="band">${screen("graph", "Part of the sample student’s graph in the app. Hashing is in progress.")}</section>`,
      qa(ctx, "How does a weak topic come back?", "A later interview asks about it again, and the interviewer tells you so. If the answer holds this time, the record says that too.",
        table(["State", "What it means", "What happens next"], [
          ["Strong or solid", "Your answers on it held", "It is asked less often. The mark fades if it isn’t asked for a long time"],
          ["Needs work", "Something was missing or wrong", "It returns in a later session"],
          ["Just started", "One or two answers so far, which is too few to say", "Another question settles it"],
          ["Not tested", "Nobody has asked you", "Nothing is assumed, good or bad"],
        ], { caption: "The words the app uses. The cards in the picture say the same things in ours" })),
      qa(ctx, "What is the question library?", "The questions you’ve been asked, kept for you. You can star one, see which are worth another go, and practise them again.",
        "<p>You can also save it as a PDF to read on the way to a drive.</p>"),
      qa(ctx, "Can I see why a mark is what it is?", "Yes. Open any concept and you see the answers behind it. If there is no answer to show you, the mark doesn’t change.", ""),
      qa(ctx, "How can I do this without WePrepare?", "Keep a page titled “asked and missed”. After every mock, write the question and the sentence you got wrong. Read it a week later.",
        "<p>A week matters. If you reread it the same evening you’ll feel you know it, which isn’t the same thing.</p>"),
      qa(ctx, "What can’t it do?", "It covers computing subjects. It can only know what you’ve said in WePrepare, so a topic you know well may still be “not asked yet”.", ""),
    ],
  },
  "reports": {
    title: "A fortnight report on your interview practice",
    description: "Every second week WePrepare writes a short PDF: what you earned, one hard truth, and the next step. Every number has its evidence, and you choose who sees it.",
    lead: "You’ve practised for two weeks. Are you better? “I feel more confident” is a nice answer, but it isn’t one you can check.",
    sections: (ctx) => [
      qa(ctx, "What is in the report?", "Three pages. How you’re going, what is behind it, and where to go next.",
        table(["Page", "It answers", "You’ll find"], [
          ["1", "How am I going?", "One headline, four numbers, what you earned, and one hard truth with the way through"],
          ["2", "What is behind it?", "Your own words, where answers broke, and how far they held under follow-up"],
          ["3", "Where to next?", "The roles your evidence fits today, and one thing to do first"],
        ], { caption: "Every second report is a longer monthly edition" }) + "<p>The pages in the picture are the sample student’s real report. His first line is good news. The next one says that his plan is behind its deadline.</p>"),
      qa(ctx, "When does it come?", "On the second and fourth Monday of the month, at half past seven in the morning, unless you choose another day.",
        "<p>If you hardly practised, you get a short edition. If nothing is new, you get a note and no PDF. It is never padded.</p>"),
      qa(ctx, "Who can read it?", "You. A placement officer can read it only if you share it. An administrator must give a reason, and you can see that they opened it.",
        `<p>${link("/your-data/", "Where your data goes")}</p>`),
      qa(ctx, "Where do the numbers come from?", "From your own sessions, and each one can be traced to what it was counted from. Something that wasn’t measured says “not measured”. It is never shown as zero.", ""),
      qa(ctx, "How can I do this without WePrepare?", "Every second Sunday, answer three questions on one page: what can I explain now that I couldn’t, what still breaks, and what will I do about it?",
        "<p>Keep the pages. The fourth one is worth more than the first, because you can compare.</p>"),
      qa(ctx, "What can’t it do?", "It doesn’t rank you against other students, and it can’t say what will happen on the day.", ""),
    ],
  },
};

const near = (f) => [...inGroup(f.group), ...features].filter((o) => o !== f && !o.pic.dir).filter((o, i, a) => a.indexOf(o) === i).slice(0, 3);
export const tied = (f) => `<section class="tied-sec"><div class="wrap"><h2>${f.group === "rounds" ? "Other rounds and features" : "What goes with it"}</h2><div class="tied">${near(f).map((o) => `<a href="${o.href}">${shot({ ...o, alt: o.alt }, "(max-width: 40rem) 92vw, 24rem")}<span>${o.name}</span></a>`).join("")}</div></div></section>`;

const one = ([id, p]) => {
  const f = feature(id);
  return {
    path: f.href, title: p.title, ogTitle: f.promise, section: f.name, parent: ["/features/", "Features"], description: p.description, tone: f.tone,
    crumbs: [["/", "Home"], ["/features/", "Features"], [f.href, f.name]], pictures: [f],
    body: (ctx) => `<div class="page-head toned"><div class="wrap"><h1>${f.promise}</h1><p class="lead">${p.lead}</p></div></div>
<div class="outer head-shot">${shot(f, "(max-width: 84rem) 100vw, 84rem", 'fetchpriority="high"').replaceAll('loading="lazy" ', "")}</div>
<div class="wrap qas">${p.sections(ctx).join("")}</div>
${tied(f)}
<section class="onward"><div class="wrap"><h2>Try it</h2><div><p>Start with fifteen minutes. You can stop at any point and still get notes on what you answered.</p>${tryButton()}<p class="others"><a href="/features/">All ${features.length} features</a></p></div></div></section>`,
  };
};

const card = (f) => `<article class="fcard" id="${f.id}"><a href="${f.href}" tabindex="-1" aria-hidden="true">${shot(f, "(max-width: 56rem) 92vw, 42rem")}</a><div class="f-words"><p class="f-name">${f.name}</p><h3>${f.promise}</h3><p class="f-line">${f.line}</p><dl><div><dt>You get</dt><dd>${f.gets}</dd></div><div><dt>The limit</dt><dd>${f.not}</dd></div></dl>${link(f.href, `More about ${f.about}`)}</div></article>`;

const hub = {
  path: "/features/",
  title: "Everything WePrepare does, and what it doesn’t do",
  ogTitle: "Every feature, and what it won’t do",
  section: "Features",
  description: "All fifteen WePrepare features: roadmap, resume, job description and GitHub questions, six practice rounds, notes, coach, mentor, skill graph and reports.",
  crumbs: [["/", "Home"], ["/features/", "Features"]],
  pictures: features,
  list: features,
  body: (ctx) => `<div class="page-head"><div class="wrap"><h1>Fifteen ways to get ready for one day</h1>
<p class="lead">Before an interview, in it, and after it. Each one says what you get and what it can’t do.</p>
<nav class="toc" aria-label="Features">${features.map((f) => `<a href="#${f.id}">${f.name}</a>`).join("")}</nav></div></div>
${Object.entries(groups).map(([g, t]) => `<section class="fgroup" data-tone="${inGroup(g)[0].tone}"><div class="outer"><div class="chap-head"><p class="eyebrow">${t.label}</p><h2>${t.title}</h2></div><div class="fcards">${inGroup(g).map(card).join("")}</div></div></section>`).join("\n")}
<section class="ftable-sec"><div class="outer"><h2>All of it in one table</h2>${featureTable()}</div></section>
<div class="wrap qas">
${qa(ctx, "Where should I start?", "With whatever you’ll be asked about first. If a drive is close, start from its job description. If you have months, start from a goal.",
  table(["If you have", "Start with", "Then"], [
    ["A drive this week", link("/features/job-description/", "The job description"), "A 30-minute interview on the gap, and its notes"],
    ["A project on your resume", link("/features/github-projects/", "GitHub projects"), "Explain the first three decisions aloud"],
    ["A few months", link("/features/roadmap/", "A goal and its roadmap"), "One interview a week, and the fortnight report"],
    ["An answer you know but can’t say", link("/rounds/technical-interview/", "A spoken interview"), link("/features/communication-coach/", "The communication coach")],
  ]))}
${qa(ctx, "Do the features work together?", `Yes. They share one record of what you’ve shown: ${figure("concepts")} concepts, each with the answer behind it. What one round finds, the next can use.`,
  "<p>So the interview from a job description knows what your last interview missed, the roadmap moves when an answer holds, and the report is written from all of it.</p>")}
${qa(ctx, "Is there someone to show me around?", "Yes. Rovix, a small guide in the corner of every page, gives a tour on your first visit and tells you when something new is ready. You can switch him off.",
  "<p>In an interview or a discussion he stays quiet.</p>")}
${qa(ctx, "What isn’t there yet?", "A phone app, languages other than English, a batch report for placement officers, and a large library of aptitude and coding problems.",
  `<p>${link("/compare/", "Where another way to practise is better")}</p>`)}
</div>
<section class="onward"><div class="wrap"><h2>Pick one and begin</h2><div><p>Fifteen minutes is enough to find one thing to fix.</p>${tryButton()}</div></div></section>`,
};

export default [hub, ...Object.entries(pages).map(one)];
