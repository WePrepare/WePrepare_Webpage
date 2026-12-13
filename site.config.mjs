// The one place for what the site calls itself and where it points.
// Every title, link preview, schema, footer and llms.txt reads from here,
// and so does the messaging: positioning, the old way, and the three pillars.

import { story } from "./data/story.mjs";

// The address this copy is served from. Set SITE_URL for a real build; Render sets its own.
const address = process.env.SITE_URL ?? process.env.RENDER_EXTERNAL_URL;

export const site = {
  name: "WePrepare",
  category: "Interview practice for campus placements",
  headline: "Meet the panel before the panel.",
  // The canonical description. Keep it under 160 characters: it is also the meta description.
  description:
    "WePrepare is interview practice for students preparing for campus placements, with an AI panel that follows up on what you actually said.",

  url: (address ?? "http://localhost:4180").replace(/\/$/, ""),

  // Where "Try an interview" goes: the app's sign-in page. Set APP_SIGNIN_URL once the app is online.
  // Until then a hosted copy sends the button to /try/, which says the app isn't online yet.
  signIn: process.env.APP_SIGNIN_URL ?? (address ? "/try/" : "http://localhost:5173/signin"),
  appOnline: !address || !!process.env.APP_SIGNIN_URL,

  // Search engines and AI assistants may read and list every page (the team's decision, 8 December 2026).
  // HIDE_FROM_SEARCH=1 is for a copy that only people with the link should find.
  hidden: process.env.HIDE_FROM_SEARCH === "1",

  // Proves to Bing, and the engines that share with it, that a "this page changed" message is ours (tools/tell_search.mjs).
  indexNowKey: "5f0c7a9b1d3e4c62a8b47e90d1f2c3a6",

  tryLabel: "Try an interview",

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
    // `linkedin` is each founder's own profile. It goes on their Person in the structured data, not on the Organization.
    { name: "Ansh Bajpai", title: "Co-founder", email: "anshbajpai2005@gmail.com", bio: "", linkedin: "https://www.linkedin.com/in/ansh-bajpai-95237232b/" },
    { name: "Abhinav Nair", title: "Co-founder", email: "abhinavnair2nt5@gmail.com", bio: "", linkedin: "https://www.linkedin.com/in/abhinav2825/" },
    { name: "GS Adithya Krishna", title: "Co-founder", bio: "", linkedin: "https://www.linkedin.com/in/gsadithyakrishna/" },
  ],
  profiles: ["https://github.com/WePrepare"],
  locale: "en-IN",
};

export const enquiryEmails = site.founders.filter((f) => f.email).map((f) => f.email);
