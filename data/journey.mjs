// The problem, the promise and the five milestones, in the founders' own words (2026-12-22).
// The app's first-run Welcome walks a new student through the same five, so change both together.
//
// The referral line is the team's decision of 2026-12-22: students who prepare hardest and rank at
// the top get help landing referrals. An offer letter is never promised; the student wins it.

export const gap = {
  problem: "College knowledge<br>vs. industry expectations",
  promise: "Academically qualified&nbsp;→ industry ready.",
  lead: "Four milestones, from the resume you already have to your first offer letter.",
};

// Each ring is drawn by hand, slightly differently, like the sketch it came from.
// viewBox 0 0 200 200; every path ends past its start, as a pen does.
const rings = [
  "M104 18C56 14 20 52 22 100c2 50 40 84 86 82 48-2 76-40 74-86-2-44-38-78-84-76-20 1-38 8-50 20",
  "M96 21c-46 4-78 42-74 86 4 46 42 76 86 74 46-2 76-38 72-84-4-44-40-74-82-72-16 1-30 6-40 14",
  "M112 14C62 12 22 50 24 98c2 52 44 86 90 82 44-4 70-42 66-88-4-42-36-72-80-72-22 0-40 10-50 26",
  "M100 22c-48 0-80 34-78 80 2 48 38 78 84 76 48-2 74-36 72-82-2-46-36-76-80-74-24 2-42 12-50 26",
  "M98 18c-44 2-76 40-74 84 2 48 40 82 88 78 44-4 72-42 68-86-4-42-38-74-82-72-18 1-34 8-46 20",
];

export const milestones = [
  {
    name: "Academically qualified",
    line: "Your resume tells us your degree and your CGPA. That part you’ve already earned.",
  },
  {
    name: "Come across WePrepare",
    line: "The right decision. From here, every session closes the gap between college and industry.",
  },
  {
    name: "Tell us where you are",
    line: "Link LeetCode, Codeforces and GitHub, and add your grades. An A+ in operating systems means hard OS questions from your first interview.",
  },
  {
    name: "Have us handle your prep",
    line: "Pick a goal and we plan the map to it. You bring the discipline: show up every day.",
  },
  {
    name: "Your first offer letter",
    line: "Prepare hardest, rank at the top, and we help you land referrals at top MNCs. The offer letter you win yourself.",
  },
].map((m, i) => ({ ...m, ring: rings[i] }));
