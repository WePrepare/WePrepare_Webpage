// Everything WePrepare does, once. The home page, /features/, the tables, the picture captions and llms.txt all read this.
// Each line was checked against the app's code on 8 December 2026. Claim nothing here that the app doesn't do today,
// and keep `not` honest: it is the column people trust the rest by.
//
// about  how a link to its page ends: “More about …”
// pic    the picture in tools/feature_scenes.py (or { dir, name } for a picture from another folder)
// tone   the colour the page turns to while the picture is on screen (site.css, "the page changes colour")
// alt    what the picture shows, for people who can't see it and for search engines

export const features = [
  // ---------------------------------------------------------------- before you practise
  {
    id: "roadmap", about: "the roadmap", group: "before", name: "Goal and roadmap", href: "/features/roadmap/", pic: "goal", tone: "ochre",
    promise: "Your goal, drawn as a route",
    line: "Pick a role and a date. You get the topics in the order they build on each other, with hours and dates that follow your own pace.",
    proof: "A stop is reached when you’ve shown it in an answer, not when you’ve read about it.",
    does: "Turns one of 63 career roles and a deadline into an ordered plan", gets: "Topics in order, hours, dates, a timetable, and interviews aimed at the goal", not: "It can’t say whether a company will hire you",
    alt: "A paper map of the way to “Backend Developer by 1 March 2027”. The stops are topics: relational model, SQL queries and transactions are ticked, and HTTP, API design, caching and others are still ahead. A brass compass lies on the corner.",
  },
  {
    id: "resume", about: "your resume", group: "before", name: "Resume", href: "/features/resume/", pic: "resume", tone: "terracotta",
    promise: "The line they’ll ask about",
    line: "Upload the resume you send to companies. You get every claim you may have to defend, the one to fix first, and the questions each one invites.",
    proof: "There is no resume score. Nobody can honestly give you one.",
    does: "Reads your resume and finds the claims in it", gets: "Claims to defend, the one to fix first, likely questions and warning signs", not: "It gives no score and doesn’t guess how a company’s software will read it",
    alt: "A resume on a clipboard under a magnifying glass. One line says API response time fell from 800 to 200 milliseconds. Beside it, in red pencil: “How did you measure this?”",
  },
  {
    id: "job-description", about: "job descriptions", group: "before", name: "Job description", href: "/features/job-description/", pic: "posting", tone: "navy",
    promise: "A job advert, held up against you",
    line: "Paste the job description. You see what it asks for, what you’ve already shown, and what’s missing. Then you can be interviewed on the gap.",
    proof: "It can suggest changes to a copy of your resume, each with its reason. It never adds a fact.",
    does: "Compares a job description with what you’ve shown so far", gets: "What you have, what’s missing, an interview on the gap, and a tailored copy of your resume", not: "It never invents experience, and never changes the resume you uploaded",
    alt: "The jobs page of a newspaper with one advertisement circled in red: Backend Engineer. SQL and REST APIs have a tick beside them. Beside caching with Redis someone has written “not yet, ask me!”",
  },
  {
    id: "github-projects", about: "GitHub projects", group: "before", name: "GitHub projects", href: "/features/github-projects/", pic: "code", tone: "slate",
    promise: "Questions about your own code",
    line: "Give it a project on GitHub. It finds up to twelve decisions you made, such as a number you picked or an error you ignored, and asks about each one at its line.",
    proof: "It never runs your code, and never gives a verdict on it.",
    does: "Finds up to 12 decisions in a GitHub project", gets: "For each one: the file and line, and four questions that go deeper", not: "It doesn’t run your code, judge it, or say who wrote it",
    alt: "Code printed on striped listing paper. The number 30 and a bare “except” are circled in red. Two sticky notes ask “Why 30 seconds?” and “Which error did you expect?”",
  },

  // ---------------------------------------------------------------- the rounds (each has its own page under /rounds/)
  {
    id: "technical-interview", about: "technical interviews", group: "rounds", name: "Technical interview", href: "/rounds/technical-interview/", pic: { dir: "room", name: "seat" }, tone: "green",
    promise: "Three people, and one of them asks why",
    line: "Up to three interviewers on your subjects, your resume or a job description. They follow up on your answer.",
    does: "Runs a 10, 15, 30 or 45 minute panel interview, spoken or typed", gets: "Follow-up questions about what you said, then notes on every answer", not: "It doesn’t judge your face, accent or clothes",
    alt: "The view from the student’s chair: three empty leather chairs across a table, with a name card in front of the middle one.",
  },
  {
    id: "hr-interview", about: "HR interviews", group: "rounds", name: "HR interview", href: "/rounds/hr-interview/", pic: "stories", tone: "plum",
    promise: "Five true stories, told briefly",
    line: "A disagreement, a deadline, why this job. The panel asks for the part you left out.",
    does: "Asks about you, with interviewers in HR and hiring roles", gets: "Follow-ups on the gap in your story, and the thin sentence quoted back", not: "It can’t check that a story is true, and won’t write one for you",
    alt: "Index cards on dark velvet, each with a true story in handwriting: the night the server fell, the deadline I missed, the time I was wrong. On one, in red: “What did YOU do?”",
  },
  {
    id: "group-discussion", about: "group discussions", group: "rounds", name: "Group discussion", href: "/rounds/group-discussion/", pic: "discussion", tone: "teal",
    promise: "A seat at a table that argues back",
    line: "AI participants who take a side and answer you by name. Your friends can join too.",
    // Said on the cards while `site.trial` is on: the round is closed until testing ends.
    trialLine: "Not open while we’re testing. Watch a recording, or run one with friends.",
    does: "Runs a timed discussion with AI participants, and friends if you like", gets: "How long you spoke, whose points you built on, and where you could have come in", not: "It isn’t as noisy as ten nervous people in one room",
    alt: "A round table from above with five different chairs. Name cards read Arjun, Bhavana, Farhan, Dev and You. The topic in the middle: “Will AI create more jobs than it takes?”",
  },
  {
    id: "coding-round", about: "coding rounds", group: "rounds", name: "Coding round", href: "/rounds/coding-round/", pic: "coding", tone: "forest",
    promise: "Someone asks about line 7",
    line: "An editor, hidden tests, and an interviewer who asks about your code while you write it.",
    does: "Runs Python, JavaScript, Java and C++ against hidden tests while an interviewer reads along", gets: "Questions about your lines, and a replay of how you worked", not: "It has a few problems, not hundreds",
    alt: "An old laptop with code on its screen and line 7 highlighted. Below it the interviewer asks: “What makes the loop on line 7 stop?” A sticky note on the edge says “Think aloud”.",
  },
  {
    id: "aptitude-test", about: "aptitude tests", group: "rounds", name: "Aptitude test", href: "/rounds/aptitude-test/", pic: "aptitude", tone: "saffron",
    promise: "The round that is a clock",
    line: "Timed sections, one area at a time. Only questions with a checked answer are used.",
    does: "Times you on one area at a time", gets: "Every question with its answer afterwards", not: "It is small today: some areas aren’t open yet",
    alt: "A round alarm clock standing behind an answer sheet with ten of its circles filled in, a pencil and an eraser.",
  },
  {
    id: "course-viva", about: "course vivas", group: "rounds", name: "Course viva", href: "/rounds/course-viva/", pic: "viva", tone: "blue",
    promise: "“Explain this.”",
    line: "Spoken questions from your own course slides, each with the page it came from.",
    does: "Asks from your slides, notes and lab manual", gets: "Questions with the page they came from, and what to reread", not: "It works only where a college’s courses have been loaded",
    alt: "A standing blackboard with a diagram of two processes and two resources waiting for each other. It asks “Is this a deadlock? Explain it. (Your slides, page 14)”. A school chair and a pile of books stand beside it.",
  },

  // ---------------------------------------------------------------- afterwards
  {
    id: "notes", about: "the notes", group: "after", name: "Notes", href: "/how-answers-are-judged/", pic: "notes", tone: "forest",
    promise: "The sentence to fix, in your own words",
    line: "For every question: what held, what was missing, the words you used, and the fix.",
    proof: "Every quote is checked against what you said, character for character.",
    does: "Writes notes on every answer, quoting you", gets: "What held, what was missing, your words, and the fix", not: "It gives an interview no score",
    alt: "A page of notes on green linen, with a highlighter on it. Under “You said”, the student’s own sentence is marked in green: “the second one just overwrites the first one”. Below it is the fix.",
  },
  {
    id: "communication-coach", about: "the coach", group: "after", name: "Communication coach", href: "/features/communication-coach/", pic: "coach", tone: "coral",
    promise: "See how your answer sounded",
    line: "Each spoken answer is laid out in time: the ums, the long pauses, the pace, and how long it took you to reach the answer. Then you get short drills for the one habit that costs you most.",
    proof: "It counts. It gives no score, and your accent is never a mistake.",
    does: "Counts fillers, long pauses and pace in your spoken answers", gets: "One habit to work on, and short spoken drills for it", not: "It doesn’t judge accent or grammar, and needs three spoken answers first",
    alt: "A row of wooden pegs standing like a sound wave. Two short groups at the start are labelled “um”. Then comes a gap labelled “2.1 s pause”, and only after it a long run of pegs labelled “the answer”.",
  },
  {
    id: "mentor", about: "the mentors", group: "after", name: "Mentor", href: "/features/mentor/", pic: "mentor", tone: "burgundy",
    promise: "Someone to talk it over with",
    line: "After your interviews, an AI mentor you chose goes through how it went. You leave with at most three steps, and next time you’re asked whether you did them.",
    proof: "Kabir, Tara, Sunita and Prakash each have their own manner. None of them will tell you that you’re ready when you aren’t.",
    does: "Talks you through your last interviews", gets: "What went well, the one thing to fix, and at most three steps", not: "It isn’t a person, and it never promises a result",
    alt: "Two armchairs at a marble table with a teapot and two cups. A notepad says: Before next time. 1, say the cost first. 2, draw the buckets, then explain them. 3, try the same question again.",
  },
  {
    id: "skill-graph", about: "the skill graph", group: "after", name: "Skill graph and question library", href: "/features/skill-graph/", pic: "memory", tone: "cork",
    promise: "It remembers what you said",
    line: "Every idea you’ve been asked about is kept with the answer you gave. What held stays held for a while. What was weak comes back in a later interview.",
    proof: "If it can’t show you the answer behind a mark, the mark doesn’t change.",
    does: "Keeps a record of 323 concepts, with the answer behind each mark", gets: "What you’ve shown, what depends on what, and your own questions to try again", not: "It doesn’t mark a topic weak because you haven’t been asked about it",
    alt: "Cards pinned to a woven board and joined with red string. Hash maps, arrays and linked lists are marked “held up”. Hash collisions and caching are marked “ask again”. Balanced trees and load factor are “not asked yet”.",
  },
  {
    id: "reports", about: "the reports", group: "after", name: "Fortnight and monthly report", href: "/features/reports/", pic: "report", tone: "sage",
    promise: "Two Mondays a month, the truth on paper",
    line: "A short report of what you earned, one hard truth, and what to do next. Every number in it has its evidence, and “not measured” is never shown as zero.",
    proof: "Your placement officer sees it only if you share it.",
    does: "Writes a designed PDF every second week, with a longer one each month", gets: "What you earned, one hard truth, and the next step", not: "It doesn’t rank you against anyone",
    alt: "Three pages of a printed report on green linen. The headline reads “You held up on NLP fundamentals, and your plan is behind its 1 March deadline.” A pen and a cup of tea lie beside it.",
  },
];

export const groups = {
  before: { label: "Before you practise", title: "Aim it at the job you want" },
  rounds: { label: "The rounds", title: "Then practise every round, out loud" },
  after: { label: "Afterwards", title: "And know exactly what to fix" },
};

export const feature = (id) => features.find((f) => f.id === id) ?? (() => { throw new Error(`unknown feature: ${id}`); })();
export const inGroup = (g) => features.filter((f) => f.group === g);

// Pictures that belong to no single feature.
export const scenes = {
  waiting: "Six mismatched chairs in a row outside a closed green door. A notice on it says “Interviews in progress. Please wait to be called”.",
};
