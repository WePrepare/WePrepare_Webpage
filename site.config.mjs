// The one place for what the site calls itself and where it points.
// Every title, link preview, schema, footer and llms.txt reads from here,
// and so does the messaging: positioning, the old way, and the three pillars.

import { story } from "./data/story.mjs";

// The address this copy is served from. Set SITE_URL for a real build; Render sets its own.
const address = process.env.SITE_URL ?? process.env.RENDER_EXTERNAL_URL;
// A copy on this computer always has the app beside it; a hosted copy has it once APP_SIGNIN_URL is set.
const appOnline = !address || !!process.env.APP_SIGNIN_URL;

export const site = {
  name: "WePrepare",
  category: "Interview practice for campus placements",
  headline: "Meet the panel before the panel.",
  // The canonical description. Keep it under 160 characters: it is also the meta description.
  description:
    "WePrepare is interview practice for students preparing for campus placements, with an AI panel that follows up on what you actually said.",

  url: (address ?? "http://localhost:4180").replace(/\/$/, ""),

  // Where the one main action goes: the app's sign-in page. Set APP_SIGNIN_URL once the app is online.
  // Until then a hosted copy sends the button to /try/, where a student asks for early access.
  signIn: process.env.APP_SIGNIN_URL ?? (address ? "/try/" : "http://localhost:5173/signin"),
  appOnline,

  // Search engines and AI assistants may read and list every page (the team's decision, 8 December 2026).
  // HIDE_FROM_SEARCH=1 is for a copy that only people with the link should find.
  hidden: process.env.HIDE_FROM_SEARCH === "1",

  // Proves to Bing, and the engines that share with it, that a "this page changed" message is ours (tools/tell_search.mjs).
  indexNowKey: "5f0c7a9b1d3e4c62a8b47e90d1f2c3a6",

  // The main action's name follows where it goes: a button has to do what it says (the review of 22 December 2026, W1).
  tryLabel: appOnline ? "Try an interview" : "Ask for early access",

  // The app's server runs only in these hours, India time (24 is midnight). Outside them, a click on the main action
  // opens a pop-up that says so and offers early access by email. Set to null once the app is up all day.
  openHours: appOnline ? { from: 18, to: 24, words: "6 pm to 12 midnight" } : null,

  // What a student needs while we test, said before the button is pressed and not after (the review of 25 December 2026).
  // Every page that mentions it reads it from here. Set to null when anyone can sign in at any hour without a key of their own.
  trial: appOnline ? {
    hours: "While we’re testing, the interview room is open from 6 pm to 12 midnight, India time.",
    need: "You need an invite code from us, and your own key from Groq, the service that runs the AI.",
    key: "You make the key on Groq’s site with an email address, and paste it into Settings once. We check it with Groq and keep it encrypted, and you can take it away whenever you like.",
  } : null,

  // The one address the whole team reads. The contact form, the footer, /brief/ and the structured data all use it,
  // and the build refuses any other address on a page. When there is an address on weprepare.tech, change it here only.
  teamEmail: "weprepare.ai@gmail.com",

  // The positioning sentence (who, what they struggle with, unlike what). Decided before the copy.
  positioning:
    "WePrepare is interview practice for students preparing for campus placements who know their subjects but have never faced a panel’s follow-up questions, unlike question lists and chatbots, which ask but never push back.",

  // The old way, in one line, and why it breaks now. The home page says these, then the pillars.
  oldWay: "For many students, the first panel they face is the real one.",
  whyNow: "A placement cell can’t run a mock panel for every student before every drive, and the tools students use on their own ask questions. They don’t question answers.",

  // Level 2: three pillars. Each is an outcome, and none ships without proof (the build checks).
  pillars: [
    {
      label: "The panel",
      title: "Practise against follow-up questions, not a question list",
      line: "Up to three interviewers listen, come back at the sentence that was weak, and hand over when the subject changes.",
      proof: { quote: story.challenge, who: "Rohit, an AI interviewer, to a sample student" },
      href: "/how-it-works/",
    },
    {
      label: "The notes",
      title: "Know exactly which sentence to fix",
      line: "Every note quotes the words it is about, says what was missing, and gives the fix.",
      proof: { figure: "quotes" },
      href: "/how-answers-are-judged/",
    },
    {
      label: "The memory",
      title: "Weak spots come back until they hold",
      line: "What one session gets wrong, a later one asks again. Every round feeds one record of what you’ve shown.",
      proof: { quote: story.again, who: "The same interviewer, in a later session" },
      href: "/how-it-works/#what-happens-to-a-question-i-got-wrong",
    },
  ],

  founders: [
    // `bio` is one line each, used as the author credential on every page they write. Still to be written by them.
    // `built` and `thinks` are one line each on /about/: what they build at WePrepare, and what WePrepare means to them.
    // Each founder writes their own. Until then /about/ shows a placeholder (the owner's decision, 22 December 2026).
    // `linkedin` and `github` are each founder's own profiles. They go on their Person in the structured data, not on the Organization.
    // No personal email addresses on a public page: people write to `teamEmail`.
    { name: "Ansh Bajpai", title: "Co-founder", bio: "", built: "", thinks: "", linkedin: "https://www.linkedin.com/in/ansh-bajpai-95237232b/", github: "https://github.com/AnshBajpai05" },
    { name: "Abhinav Nair", title: "Co-founder", bio: "", built: "", thinks: "", linkedin: "https://www.linkedin.com/in/abhinav2825/", github: "https://github.com/Ohyesabhi28" },
    { name: "GS Adithya Krishna", title: "Co-founder", bio: "", built: "", thinks: "", linkedin: "https://www.linkedin.com/in/gsadithyakrishna/", github: "https://github.com/ADI-KRISH" },
  ],
  profiles: ["https://github.com/WePrepare"],
  locale: "en-IN",
};
