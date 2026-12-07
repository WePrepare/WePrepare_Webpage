// One sentence through real sessions, recorded 15 November 2026.
// Varun is a sample student: the team wrote and voiced his answers. Every line the
// panel says and every note is the product's own output, copied from the saved session.
// Trims are at sentence ends only.

export const recorded = "2026-11-15";

export const story = {
  question: "Two keys hash to the same bucket. Walk me through how a hash map can handle that, and what it costs.",
  saidLead: "So when two keys land in the same bucket,",
  said: "the second one just overwrites the first one.",
  challenge: "Your description suggests overwriting; can you explain how a hash map actually preserves both entries when collisions occur?",
  retreat: "it can’t overwrite, or we’d lose the first key.",
  noteGap: "Claimed that the second key overwrites the first",
  noteQuote: "the second one just overwrites the first one",
  noteFix: "Explain that a hash map never overwrites on collision; it either stores both entries in a secondary structure (chaining) or finds another slot via probing.",
  again: "You’ve seen this one before — I’m asking again deliberately to see if it stuck.",
  rightLead: "After reviewing chaining,",
  right: "colliding keys are stored in a linked list that turns into a balanced tree once it grows large.",
  verdict: "You correctly covered both collision-handling families and their worst-case costs, and the follow-ups confirmed your understanding held up.",
};

// Clips: real screen recordings with sound. Lines are timed from the recording itself.
export const clips = {
  challenge: {
    file: "challenge", width: 1044, height: 724, seconds: 27,
    title: "Rohit challenges a wrong answer",
    lines: [
      [0.49, 2.27, "Rohit", "Two keys hash to the same bucket."],
      [2.69, 7.03, "Rohit", "Walk me through how a hash map can handle that, and what it costs."],
      [7.59, 10.15, "Varun", "So when two keys land in the same bucket,"],
      [10.51, 13.3, "Varun", "the second one just overwrites the first one."],
      [13.87, 21.68, "Rohit", "Your description suggests overwriting; can you explain how a hash map actually preserves both entries when collisions occur?"],
      [22.23, 24.77, "Varun", "Right, sorry, it can’t overwrite,"],
      [25.06, 26.74, "Varun", "or we’d lose the first key."],
    ],
  },
  comeback: {
    file: "comeback", width: 1044, height: 724, seconds: 14,
    title: "A later session asks the same question again",
    lines: [
      [0.25, 5.11, "Rohit", "You’ve seen this one before. I’m asking again, deliberately, to see if it stuck."],
      [5.44, 11.61, "Varun", "Colliding keys are stored in a linked list that turns into a balanced tree once it grows large."],
      [12.39, 12.83, "Rohit", "Okay."],
    ],
  },
  discussion: {
    file: "discussion", dark: true, width: 980, height: 664, seconds: 16,
    title: "An AI participant argues back in a group discussion",
    lines: [
      [0.3, 2.61, "Bhavana", "Varun, could you start by sharing your view?"],
      [3.1, 6.96, "Varun", "I believe AI will create more jobs than it takes away,"],
      [7.36, 10.17, "Dev", "Right, so Varun says AI creates jobs,"],
      [10.46, 11.72, "Dev", "but it also eliminates a lot."],
      [12.14, 13.17, "Dev", "The long run matters."],
    ],
  },
  mentor: {
    file: "mentor", width: 1000, height: 648, seconds: 7,
    title: "Tara, the mentor, goes through the notes",
    lines: [[0.2, 7.2, "Tara", "You correctly identified chaining: “You chain them, each bucket keeps a small list, and a lookup walks that list.”"]],
  },
};

// The plan WePrepare made for a 30-minute session with the first panel in data/panel.mjs.
// The student's goal was Backend Developer. Copied from the plan screen.
export const plan = {
  minutes: 30,
  questions: 13,
  goal: "Backend Developer",
  parts: [
    { part: "Warm-up", who: "Dr. Narayan", minutes: 3, note: "One question to get talking before anything counts." },
    { part: "Backend engineering", who: "Professor Murthy", minutes: 6, note: "Three questions" },
    { part: "Data structures and algorithms", who: "Farah", minutes: 6, note: "Three questions" },
    { part: "System design", who: "Professor Murthy", minutes: 6, note: "Three questions" },
    { part: "Operating systems", who: "Dr. Narayan", minutes: 6, note: "Three questions" },
    { part: "Your questions", who: "Dr. Narayan", minutes: 3, note: "You ask the panel." },
  ],
};
