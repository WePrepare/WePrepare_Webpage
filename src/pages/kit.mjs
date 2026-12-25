import { site } from "../../site.config.mjs";
import { qa, table, steps, list, link, tryButton, trialNote } from "../components.mjs";
import { story } from "../../data/story.mjs";

// A mock panel four students can run without us. It has to be worth printing by someone who never opens the app,
// so it asks for nothing and says where people do this better than we do. Written from Tendril's outline, 25 December 2026.
const cards = (name, rows, how = "") => `<div class="kit-card"><h3 class="kit-h">${name}</h3>${how ? `<p>${how}</p>` : ""}${table(["Ask", "Listen for", "If they get it, ask"], rows)}</div>`;

export default {
  path: "/mock-panel-kit/",
  tone: "green",
  title: "Mock interview panel kit: four friends, ten minutes each",
  ogTitle: "Four friends, ten minutes each: run your own mock interview panel",
  section: "Mock panel kit",
  description: "A printable mock interview kit: four friends take turns, ten minutes each, with a role for everyone, question cards and one rule for follow-ups.",
  crumbs: [["/", "Home"], ["/mock-panel-kit/", "Mock panel kit"]],
  body: (ctx) => `<div class="page-head"><div class="wrap"><h1>Four friends, ten minutes each: run your own mock interview panel</h1>
<p class="lead">One of you is interviewed while the other three are the panel. Then you swap. Everyone gets one turn, in about 45 minutes with the swaps, and nobody needs an account.</p>
<p class="pair no-print"><button class="btn btn-main" type="button" data-print hidden>Print or save as PDF</button> <a class="more" href="#which-questions-should-we-ask">Go to the questions</a></p></div></div>
<div class="wrap qas">
${qa(ctx, "What do we need?", "Four students, a room with a door, a timer, and one printed copy each. Pick the round and the subject before you sit down.",
  list(["Sit three on one side and one on the other. It feels silly for a minute, and then it feels like a panel.", "Phones face down, except the timer.", "No helping. If the student stops, the panel waits for ten seconds before saying anything."]))}
${qa(ctx, "Who does what?", "Four roles, and everyone does each of them once. Only two people ask questions, so the student isn’t talked over.",
  `<h3 class="kit-h">The four roles</h3>` + table(["Role", "What they do", "What they don’t do"], [
    ["Student", "Answers out loud, to the whole panel", "Explain afterwards what they meant"],
    ["Lead", "Opens, asks the questions on the card, and closes on time", "Teach the answer"],
    ["Second", "Asks only follow-ups, about something just said", "Start a new subject"],
    ["Note keeper", "Keeps the time and writes down the student’s exact words", "Speak, until the notes"],
  ]) + `<h3 class="kit-h">Who sits where</h3><p>Each turn is ten minutes. Write your names over the letters.</p>` + table(["Turn", "Student", "Lead", "Second", "Note keeper"], [
    ["1", "A", "B", "C", "D"], ["2", "B", "C", "D", "A"], ["3", "C", "D", "A", "B"], ["4", "D", "A", "B", "C"],
  ], { cls: "kit-seats" }))}
${qa(ctx, "What happens in each ten-minute turn?", "One minute to settle, six of questions, and three for the notes. Stop on time, even in the middle of an answer. Real panels do.",
  steps([
    ["Minute 1: sit down.", "The lead greets the student, says which round this is, and asks the first question."],
    ["Minutes 2 to 7: questions.", "Two or three from the card are enough. The second asks a follow-up after every answer."],
    ["Minutes 8 to 10: notes.", "The note keeper reads out one sentence the student said. Together, find what was missing. The student then says it again, properly."],
  ]))}
${qa(ctx, "What is the one rule for follow-ups?", "After every answer, ask about something the student just said, before asking anything new.",
  `<p class="kit-say">Friends tend to skip this. Real panels don’t. If nothing comes to mind, use one of these:</p>${list(["“You said ___. Why?”", "“What would happen if that weren’t true?”", "“Give me an example you’ve seen yourself.”", "“What does that cost?”", "“Say that again, for someone who has never heard the word.”"])}<p>In one of our recorded sessions, a sample student said that a second key overwrites the first. The follow-up was: “${story.challenge}”</p>`)}
${qa(ctx, "Which questions should we ask?", "Take one card for each student. The first question is meant to be easy. The follow-up beside it is where the practice is.",
  `<p>If you all pick the technical round, use a different technical card for each student, so nobody is asked something they’ve just heard answered. HR and resume questions can be repeated, because each answer is the student’s own.</p>` + cards("Technical card 1", [
    ["Give me a problem that needs a stack, and one that needs a queue.", "Last in, first out for the stack; first in, first out for the queue", "What goes wrong if you swap the two?"],
    ["What is the difference between a process and a thread?", "Threads of one process share its memory; processes don’t", "Two threads add one to the same counter. What can go wrong?"],
    ["When would you add an index to a table?", "Faster lookups, paid for with slower writes and extra space", "Would it help a query that returns most of the table?"],
  ]) + cards("Technical card 2", [
    ["When would you use a linked list instead of an array?", "Cheap adding and removing once you’re at the spot, paid for with no jumping to an index", "How long does it take to reach the hundredth item in each?"],
    ["What does it mean for a transaction to be atomic?", "All of it happens, or none of it", "The power fails halfway through. What does the database do when it starts again?"],
    ["A multiplayer game sends every player’s position many times a second. TCP or UDP, and why?", "Usually UDP: a late position is useless, so waiting for a lost one costs more than losing it", "Which messages in the same game must never be lost?"],
  ]) + cards("Technical card 3", [
    ["What has to be true before you can use binary search?", "The items are in sorted order, and you can jump straight to the middle one", "You’ll search this list only once. Is sorting it first worth it?"],
    ["Two keys hash to the same bucket. What can a hash map do?", "Both keys are kept, in a chain or in another empty slot", "What happens to lookup time as that chain grows?"],
    ["What is the difference between an inner join and a left join?", "Inner keeps only the rows that match; left keeps every left row, with nulls where nothing matches", "When would picking the wrong one give a wrong answer and no error?"],
  ]) + cards("Technical card 4", [
    ["What is a base case, and what happens without one?", "The input answered without another call; without it the calls don’t stop until the stack runs out", "When would you use a loop instead?"],
    ["What happens after you type a web address and press Enter?", "Finding the address, connecting, the request, the response, drawing the page", "The page is slow. Which step do you check first, and how?"],
    ["When does a binary search tree stop being fast?", "When it’s lopsided, for example after adding items in sorted order; then it’s as slow as a list", "What can the tree do about it as items are added?"],
  ]) + cards("HR round", [
    ["Tell me about yourself.", "Under a minute, and it ends at why this role", "Pick one claim they made: “When did you last do that?”"],
    ["Tell me about a disagreement in a team.", "What they did, and not only what “we” did", "What would the other person say happened?"],
    ["Why this company?", "Something true of this company and not of its rivals", "Where did you find that out?"],
    ["Tell me about something that went wrong.", "Their own part in it, said plainly", "What did you do differently the next time?"],
  ]) + cards("Resume and projects", [
    ["Explain this project to someone who doesn’t write code.", "Who it is for and what it does, before any tool names", "Which part did you build yourself?"],
    ["Why did you choose this database, or this library?", "A reason, and one thing it was compared with", "What would make you change it?"],
    ["What breaks first if a thousand people use it at once?", "One specific part, and why that one", "How would you find out before they do?"],
  ], "Keep the student’s resume in front of you.") + cards("Aptitude, said aloud", [
    ["Talk me through how you’d solve this, before you calculate.", "What is given, what is asked, and the first step", "Is there a quicker way to rule out two of the options?"],
    ["Your answer looks wrong to me. Are you sure?", "Checking the working, and not giving in at once", "How would you check it in ten seconds?"],
  ], "Each student brings one question they’ve already solved."))}
${qa(ctx, "Where do these questions come from?", "They were written for WePrepare, some of them for our app’s question bank. None was collected from a company, so don’t read them as a prediction.",
  `<p>The best ones to add are your own: ask seniors what they were asked this year, and write those on a card.</p>`)}
${qa(ctx, "What should the note keeper write?", "Three lines for each student. Exact words matter more than opinions, because “be more confident” can’t be practised.",
  `<div class="kit-form"><p>The sentence they said, word for word</p><p>What was missing or wrong in it</p><p>The same sentence, fixed. Ask the question again next week</p></div>`)}
${qa(ctx, "Can we use it for a group discussion?", "Yes, with the same four people and the same four turns of ten minutes. Three discuss, and one counts. Swap the counter after each turn.",
  list(["Take a topic with two honest sides, such as: should attendance be compulsory in the final year?", "Discuss for seven minutes. The counter stays silent.", "The counter marks two things for each person: a new point, and a point built on somebody else’s.", "Use the last three minutes to read out the marks. Many people find they never once built on anyone.", `<a href="/rounds/group-discussion/">What a group discussion tests</a>`]))}
${qa(ctx, "What can’t it do?", "Friends go easy, and none of you is the examiner. If nobody at the table knows the right answer, look it up afterwards and don’t guess.",
  `<p>It won’t tell you whether you’d be selected. Ask a senior or a teacher to sit in for one round if you can: a person who knows the subject is better than any kit, and ${link("/compare/", "better than our app")}.</p>`)}
${qa(ctx, "Can we share it or change it?", `Yes. Print it, copy it, change the questions, and use it in a club or a class. We’d like it if you kept the line “From ${site.name}, ${site.url.replace(/^https?:\/\//, "")}”.`,
  `<p>If a question is wrong or unclear, ${link("/contact/", "tell us")} and we’ll fix the page.</p>`)}
</div>
<section class="onward"><div class="wrap"><h2>No three friends tonight?</h2><div><p>${site.name} is the same idea with an AI panel: it follows up on what you said, and its notes quote you.</p>${tryButton()}${trialNote()}</div></div></section>`,
};
