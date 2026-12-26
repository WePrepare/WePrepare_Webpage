import { site } from "../../site.config.mjs";
import { qa, steps, list, table, link, clip, figure, tryButton, screen, shot, featureTable } from "../components.mjs";
import { feature, inGroup } from "../../data/features.mjs";
import { tied } from "./features.mjs";
import { story } from "../../data/story.mjs";

// One entry per round. `sections` is the page; a round with no sections can't be published.
export const rounds = [
  {
    slug: "technical-interview",
    name: "Technical interview",
    line: "A panel on your subjects, your resume or a job description. It follows up on your answer, and gets harder when you do well.",
    title: "Technical interview practice for campus placements",
    description: "How to practise a technical interview with an AI panel: what it asks, how follow-ups work, what the notes say, and what it can't judge.",
    lead: "You know how a hash map works. Then someone asks what happens when two keys collide, and you hear yourself say something you’d never write down.",
    sections: (ctx) => [
      qa(ctx, "What does a technical round test?",
        "It tests whether you can explain what you know to someone who keeps asking why. The first question is usually easy. The second and third, about your own answer, are the round.",
        `<p>Panels listen for three things: the right idea, the reason behind it, and what it costs. In one recorded session our panel asked:</p><p class="say"><cite>Rohit</cite> “${story.question}”</p><p>The last four words are the part many answers skip.</p>`),
      qa(ctx, "How does a practice session run?",
        "You choose what to practise and for how long, see the plan, then talk to a panel of up to three interviewers. Notes follow at the end.",
        steps([
          ["Choose the subject.", "Pick a track, upload your resume, paste a job description, or use a goal you’ve set."],
          ["Choose 10, 15, 30 or 45 minutes.", "Fifteen minutes is five to seven questions."],
          ["Read the plan.", "It shows who asks about what. Remove a part if you don’t want it."],
          ["Answer out loud or by typing.", "You can ask for a question to be repeated, or skip it and get a different one."],
          ["Read the notes.", "Each question shows what held, what was missing, your words, and a fix."],
        ])),
      `<section class="band">${clip(ctx, "challenge")}</section>`,
      qa(ctx, "What makes the questions change?",
        "Your answer does. A wrong claim gets challenged, a vague one gets a request for specifics, and a strong one gets a harder follow-up.",
        table(["If your answer is", "The panel is likely to"], [
          ["Wrong", "Challenge the sentence that was wrong"],
          ["Right but incomplete", "Ask for the missing part"],
          ["Vague", "Ask for exact steps or an example"],
          ["About something else", "Say so, and ask the question again"],
          ["Strong", "Go one level deeper"],
        ])),
      qa(ctx, "How can I prepare without WePrepare?",
        "Pick one topic, explain it aloud to a friend for two minutes, and let them ask “why?” three times. Where you stall is what to study.",
        "<p>Record it on your phone if nobody is around. You will hear the sentence that gives you away faster than you’ll spot it on paper.</p>"),
      qa(ctx, "What can’t it do?",
        "It can’t tell you whether a company would hire you, and it covers computing subjects far better than other branches.",
        list(["It knows what you said, as text. It doesn’t judge your face, accent or clothes.", "Speech recognition sometimes mishears a term. The transcript is on screen, so you’ll see when it happens.", "It sounds like a panel. It doesn’t know how one particular company’s interviewers behave."])),
    ],
  },
  {
    slug: "hr-interview",
    name: "HR interview",
    line: "Questions about you: a disagreement, a deadline, why this job. The panel asks for the part you left out.",
    title: "Practise an HR interview for campus placements",
    description: "How to practise HR and behavioural questions with an AI panel: what a good answer contains, how follow-ups work, and what can't be rehearsed.",
    lead: "“Tell me about a time you disagreed with a senior.” You have a story. It takes four minutes, and by the end nobody knows what you did.",
    sections: (ctx) => [
      qa(ctx, "What does an HR round test?",
        "It tests whether you can tell a true story briefly and say what you did in it. Most follow-ups are some form of “and what was your part?”",
        "<p>The questions are predictable: a conflict, a failure, a deadline, a reason for wanting this job. The stories are yours, so nobody can write the answers for you.</p>"),
      qa(ctx, "What should an answer contain?",
        "Four things, in under two minutes: the situation, what you had to do, what you did, and what came of it.",
        table(["Part", "Keep it to", "The follow-up if it’s missing"], [
          ["Situation", "One or two sentences", "“When was this?”"],
          ["Your task", "One sentence", "“Whose job was that?”"],
          ["What you did", "Most of the answer", "“What did you do yourself?”"],
          ["Result", "One or two sentences", "“How did it end?”"],
        ], { caption: "The shape of an answer to “tell me about a time…”" })),
      qa(ctx, "How does practising it here help?",
        "You say the story aloud to someone who asks about the gaps. The interviewers for this round have HR and hiring roles, and they follow up on what you left out.",
        "<p>Afterwards the notes quote the sentence that was thin, so you can fix that sentence and keep the rest.</p>"),
      qa(ctx, "How can I prepare without WePrepare?",
        "Write down five true stories, one line each. Match each one to two common questions, then tell each aloud with a two-minute timer.",
        "<p>Five good stories cover most HR questions. Memorising full answers doesn’t help: the second question is about a detail you didn’t script.</p>"),
      qa(ctx, "What can’t it do?",
        "It can’t check whether your story is true, and it shouldn’t be used to invent one. It also can’t judge warmth or body language the way a person can.",
        "<p>For that, ask a senior or a placement officer to sit with you once. It is worth their time after you’ve practised the stories.</p>"),
    ],
  },
  {
    slug: "group-discussion",
    name: "Group discussion",
    line: "AI participants who take a side and answer you by name. Your friends can join too.",
    title: "Group discussion practice for placements",
    description: "How to practise a group discussion with AI participants: how to come in, what the report shows about your part, and what differs from a real GD.",
    lead: "The topic is read out. Six people start at once. You have two good points, and when a gap comes the group has already moved on.",
    sections: (ctx) => [
      site.trial ? `<p class="trial-note">This round isn’t open during testing yet. The recording below shows it, and ${link("/mock-panel-kit/#can-we-use-it-for-a-group-discussion", "you can run one with friends today")}.</p>` : "",
      qa(ctx, "What does a group discussion test?",
        "It tests whether you can get a point into a conversation and help the group get somewhere. How often you spoke matters less than what your turns did.",
        table(["You can", "It looks like"], [
          ["Open", "Say what the topic means and give one side"],
          ["Build", "Name someone’s point and add to it"],
          ["Disagree", "Say which part you don’t accept, and why"],
          ["Bring in", "Ask someone quiet for their view"],
          ["Close", "Say what was agreed and what wasn’t"],
        ], { caption: "Five useful things to do with a turn" })),
      `<section class="band">${clip(ctx, "discussion")}</section>`,
      qa(ctx, "How does a practice discussion run?",
        "You join a room with a topic, a timer and AI participants who take sides. You speak when you have a point. They answer you, and argue with you, by name.",
        `<p>You can raise a hand to get in. Real discussions have no such button, so use it while you’re learning, then try coming in on your own. You can also open a room for friends.</p>`),
      qa(ctx, "What does the report show?",
        "It shows how you took part: how long you spoke, whose points you built on, where you interrupted, and moments when you could have come in.",
        "<p>Speaking time and interruptions are measured from the recording, so they aren’t an opinion.</p>"),
      qa(ctx, "How can I prepare without WePrepare?",
        "Get four friends, a topic and eight minutes. Give one person the job of counting who builds on someone else’s point. Then swap.",
        "<p>The counting is the useful part. Many people find they made points and never once joined two of them together.</p>"),
      qa(ctx, "What can’t it do?",
        "It can’t give you the noise of ten nervous people in one room. The AI participants are more polite than a real group.",
        "<p>Use it to learn how to come in and how to build. Do at least one discussion with real people before your drive.</p>"),
    ],
  },
  {
    slug: "course-viva",
    name: "Course viva",
    line: "Spoken questions from your own course slides, each with the page it came from.",
    title: "Practise a course or lab viva on your own slides",
    description: "How to practise a viva with questions from your own course slides and lab manual, each cited to its page, and which colleges it works for today.",
    lead: "The examiner opens your record at a page you copied at midnight and says, “Explain this.”",
    sections: (ctx) => [
      qa(ctx, "What does a viva test?",
        "It tests whether you understand the work with your name on it. Questions start from something you wrote or were taught, and go down until you stop.",
        "<p>That is also why generic question lists help so little. The questions that count come from your slides and your lab manual.</p>"),
      qa(ctx, "How does a practice viva run?",
        "You pick a course, choose which slides, notes or lab manual to be examined on, and answer out loud. Each question shows the page it came from.",
        steps([
          ["Open your course.", "Your syllabus is shown beside the material."],
          ["Add your material.", "PDF, Word, PowerPoint or images. It can stay private to you. Slides that are only pictures are read too."],
          ["Choose what to be asked on,", "and how many questions."],
          ["Answer aloud or by typing.", "Ask for a hint if you’re stuck."],
          ["Read the report.", "It quotes the page behind each question, so you know what to reread."],
        ])),
      qa(ctx, "Does it work for my college?",
        "Only if your college’s courses have been loaded. If you signed up on your own, you can’t add a course yourself yet, so vivas may not be open to you.",
        `<p>Everything else on this site works without your college. If you’d like your courses loaded, ${link("/contact/", "write to us")} and say which programme you’re in.</p>`),
      qa(ctx, "How can I prepare without WePrepare?",
        "Open your record at a random page, cover the explanation, and explain the diagram aloud. Do it for ten pages. Mark each one you couldn’t finish.",
        "<p>Then ask of each marked page: what would change if one part of this were removed? Examiners like that question, and it can’t be memorised.</p>"),
      qa(ctx, "What can’t it do?",
        "It can’t know what your examiner likes to ask, and it can only be as good as the material you add.",
        "<p>If the slides are wrong, the question will be too. The page is always shown, so you can check.</p>"),
    ],
  },
  {
    slug: "coding-round",
    name: "Coding round",
    line: "An editor, hidden tests, and an interviewer who asks about line 7.",
    title: "Coding round practice: explain as you type",
    description: "How to practise a coding interview with hidden tests and an interviewer who asks about your code as you write it, plus the languages it can run.",
    lead: "You’ve solved two hundred problems in silence. In the interview someone says, “Talk me through it,” and your fingers stop.",
    sections: (ctx) => [
      qa(ctx, "What does a coding interview test that practice sites don’t?",
        "It tests how you get to the answer: what you say while you think, what you do when a test fails, and whether the cost you claim is the cost you wrote.",
        "<p>Passing the tests is the start of the conversation.</p>"),
      qa(ctx, "How does a practice round run?",
        "You write code in an editor and run it against visible tests. Submitting runs hidden ones. An interviewer reads along and asks about your code.",
        list([
          "The interviewer’s questions point at your code, such as “what makes the loop on line 4 stop?”",
          "If you say it runs in linear time and it doesn’t, you’ll be asked about the difference.",
          "A compile error never counts as a failed run.",
          "You can write your own tests. One that catches your own bug counts in your favour.",
          "The report ends with a replay of how you worked.",
        ])),
      qa(ctx, "How long is a round, and how is it scored?",
        "One problem, with an expected time of 10 to 20 minutes. Nothing is scored while you work. The report scores the round out of 100.",
        list([
          "Correctness is 50 of the 100, efficiency 15, code quality 15, and how you worked 20: what you said, how you tested, how you recovered.",
          "The hidden tests include large inputs with a time limit for each language, and one tricky case you only see in the report.",
          "There are about twenty problems, from Two sum and Valid brackets to Merge intervals. Each has its own hidden tests and follow-ups.",
          "It needs a laptop or desktop screen. On a screen narrower than 768 pixels the coding round is skipped.",
        ])),
      qa(ctx, "What does one round look like?",
        "Say you take Two sum, tell the interviewer your plan runs in linear time, and then write two nested loops. The three visible tests pass. After the run, the code is timed on bigger inputs.",
        `<p>The interviewer then says: “You said O(n), but this ran about 4.0x slower when I doubled the input. Want to look at line 3 again?” You switch to a hash map, and the large tests pass.</p>
<p>The report shows the cost three ways: what you said, what the code reads as, and what the runs measured. The replay marks the moment you changed approach, from nested loops to a hash map, and how long you were silent before it.</p>`),
      qa(ctx, "Which languages can I use?",
        "Python, JavaScript, Java and C++ run against the tests. Go, Rust, TypeScript and C# can be written but not run, so that code is only read.", ""),
      qa(ctx, "How do I practise for a coding round in a week?",
        "One problem a day, aloud, and say the cost before you run anything. Volume matters less this week than explaining.",
        steps([
          ["Days 1 and 2:", "two easy problems you have solved before. Say the plan before the first line of code."],
          ["Days 3 and 4:", "a medium problem a day. Write one test of your own before you submit."],
          ["Day 5:", "a full round, as if it were the drive. Don’t open the hints."],
          ["Day 6:", "redo the problem that went worst, and watch its replay first."],
          ["Day 7:", "rest. Read your notes from the week, not new problems."],
        ])),
      qa(ctx, "How can I prepare without WePrepare?",
        "Solve a problem you’ve already solved, aloud, to an empty chair. Say the plan before the code, and the cost before you’re asked.",
        "<p>It feels silly for about three minutes. After that you notice how often you type without a plan.</p>"),
      qa(ctx, "What can’t it do?",
        "It won’t replace a large problem site. There are about twenty problems here, because each has its own hidden tests, time limits and follow-ups.",
        "<p>Keep using the site you use for volume. Come here to practise explaining.</p>"),
    ],
  },
  {
    slug: "aptitude-test",
    name: "Aptitude test",
    line: "Timed sections, one area at a time. Only questions with a checked answer are used.",
    title: "Practise aptitude tests for campus placements",
    description: "How to practise the aptitude and online test that opens many campus drives, with timed sections, and why this part of WePrepare is still small.",
    lead: "The first round isn’t a conversation at all. It is a clock, and the question you spent four minutes on was worth the same as the one you skipped.",
    sections: (ctx) => [
      qa(ctx, "What does an aptitude test measure in a drive?",
        "It measures speed and judgement under a clock. Companies often use it to shorten a long list, so the aim is to clear a cut-off.",
        "<p>That changes how to practise: learning which questions to leave is as useful as learning to solve them.</p>"),
      qa(ctx, "How does practice run here?",
        "You choose an area and work through a timed section. The clock is kept on the server, so refreshing the page doesn’t stop it.",
        "<p>Afterwards you see each question with its answer. A question found to be wrong is taken out and the section is marked again.</p>"),
      qa(ctx, "What is in a section?",
        "Ten questions in ten minutes, from one of four areas: verbal ability, logical reasoning, quantitative ability and data interpretation.",
        list([
          "It runs one way, as many real tests do: once you move on, you can’t go back to a question.",
          "One mark for each right answer. Nothing is taken off for a wrong answer or a blank, so a guess never costs you here. Check whether the test you are facing has negative marking before you carry that habit over.",
          "Logical reasoning covers syllogisms, seating, ranking, relations, directions and number series.",
          "Quantitative ability and data interpretation use new numbers each time. A data interpretation section is two sets of made-up figures, each with a chart, a table and five questions.",
          "When the ten minutes end, the section is submitted, even if your laptop went to sleep.",
        ])),
      qa(ctx, "What does one section look like?",
        "Say you open quantitative ability. The third question is a time-and-work problem, and you spend three minutes on it. By the sixth minute you have answered four questions, with six left.",
        `<p>That is the moment to choose. Two of the six look quick, so you answer those, and you guess the rest, because a blank and a wrong answer both score nothing here. At ten minutes the section closes.</p>
<p>Afterwards you see every question with its answer. The lesson from that section is the three minutes on question 3, not the guesses.</p>`),
      qa(ctx, "How do I practise for an aptitude test in a week?",
        "One timed section a day, and spend as long on the review as on the section.",
        steps([
          ["Day 1:", "one section in each of two areas, to find the weaker one."],
          ["Days 2 to 4:", "a section a day in the weaker area. Mark each question right, wrong or slow."],
          ["Day 5:", "only the slow ones: the kinds of question that took you over a minute."],
          ["Day 6:", "a section in each area, back to back, as the drive will be."],
          ["Day 7:", "rest, and find out whether the real test takes marks off for wrong answers."],
        ])),
      qa(ctx, "How much is there to practise?",
        "Less than on a dedicated aptitude site. An area opens only when it has questions with checked answers, so some areas are closed today.",
        "<p>If aptitude is your weak round, use a site built for it and come here for the rounds where you have to speak.</p>"),
      qa(ctx, "How can I prepare without WePrepare?",
        "Take one full timed paper and mark each question right, wrong or slow. Then practise only the slow ones, because they cost you the most.", ""),
    ],
  },
];

const crumbs = (r) => [["/", "Home"], ["/rounds/", "Rounds"], [`/rounds/${r.slug}/`, r.name]];

const roundPage = (r) => ({
  path: `/rounds/${r.slug}/`,
  title: r.title,
  ogTitle: r.name,
  section: r.name,
  parent: ["/rounds/", "Rounds"],
  description: r.description,
  crumbs: crumbs(r),
  tone: feature(r.slug).tone,
  pictures: [feature(r.slug)],
  body: (ctx) => {
    if (!r.sections) throw new Error(`round has no sections: ${r.slug}`);
    const others = rounds.filter((o) => o !== r);
    const f = feature(r.slug);
    return `<div class="page-head toned"><div class="wrap"><h1>${r.name}</h1><p class="lead">${r.lead}</p></div></div>
<div class="outer head-shot">${shot(f, "(max-width: 84rem) 100vw, 84rem", 'fetchpriority="high"').replaceAll('loading="lazy" ', "")}</div>
<div class="wrap qas">${r.sections(ctx).join("")}</div>
${tied(f)}
<section class="onward"><div class="wrap"><h2>Try it</h2><div><p>Start short. You can stop at any point and still get notes on what you answered.</p>${tryButton()}<p class="others">Other rounds: ${others.map((o) => `<a href="/rounds/${o.slug}/">${o.name}</a>`).join(", ")}.</p></div></div></section>`;
  },
});

const hub = {
  path: "/rounds/",
  title: "Every placement round, and how to practise it",
  ogTitle: "Every round of a campus placement drive",
  section: "Rounds",
  description: "Technical and HR interviews, group discussions, vivas, coding and aptitude: what each round of a campus placement drive tests and how to practise it.",
  crumbs: [["/", "Home"], ["/rounds/", "Rounds"]],
  body: (ctx) => `<div class="page-head"><div class="wrap"><h1>Six rounds, and which one to practise first</h1><p class="lead">Few drives use all six. Find out which rounds yours has, then start with the one you’ve done least.</p></div></div>
<div class="outer wall-wrap"><ul class="wall">${rounds.map((r) => `<li data-tone="${feature(r.slug).tone}"><a href="/rounds/${r.slug}/">${shot(feature(r.slug), "(max-width: 56rem) 92vw, 50vw")}<h2>${r.name}</h2><p>${(site.trial && feature(r.slug).trialLine) || r.line}</p></a></li>`).join("")}</ul></div>
<div class="wrap qas">
${qa(ctx, "Which round should I practise first?", "The one you have never done aloud. For many students that is the panel interview or the group discussion, because both need other people.",
  table(["If this is you", "Start with"], [
    ["You’ve never faced a panel", `<a href="/rounds/technical-interview/">Technical interview</a>, 15 minutes, on your strongest subject`],
    ["You know it but can’t say it", `<a href="/rounds/technical-interview/">Technical interview</a>, spoken, one topic`],
    ["You go quiet in groups", site.trial ? `<a href="/mock-panel-kit/#can-we-use-it-for-a-group-discussion">A discussion with friends</a>, until our AI one opens` : `<a href="/rounds/group-discussion/">Group discussion</a> with AI participants`],
    ["Your stories run long", `<a href="/rounds/hr-interview/">HR interview</a>`],
    ["You solve problems in silence", `<a href="/rounds/coding-round/">Coding round</a>`],
    ["A lab exam is near", `<a href="/rounds/course-viva/">Course viva</a>, if your college’s courses are loaded`],
  ]))}
${qa(ctx, "How do the six rounds compare?", "They test different things and end in different kinds of feedback. This table is every round on one screen.", featureTable(inGroup("rounds")))}
${qa(ctx, "Do the rounds know about each other?", "Yes, through your skill graph. What an interview shows about a topic is saved with its evidence, and a later session can come back to a topic that was weak.", `<p>The graph holds ${figure("concepts")} concepts. Each one shows the answer it was judged on, so you can check it.</p><p>You can also set a goal from ${figure("roles")} career roles. It becomes a list of what to learn, in order, and interviews aimed at the gaps.</p>`)}
<section class="band">${screen("graph", "Part of the sample student’s graph after a few sessions. Hashing is in progress.")}</section>
</div>
<section class="onward"><div class="wrap"><h2>Try one</h2><div><p>Fifteen minutes is enough to find one thing to fix.</p>${tryButton()}</div></div></section>`,
};

export default [hub, ...rounds.map(roundPage)];
