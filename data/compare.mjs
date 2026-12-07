// The comparison. A cell with no evidence, date or owner fails the build.
// No product is named: these are ways to practise. Our own row is held to the same rule.

const c = (text, evidence, date, owner) => ({ text, evidence, date, owner });
// Who rechecks each cell. One person for now; share the rows out when the team agrees.
const OWNER = "Ansh Bajpai";

export const compareColumns = ["Best for", "What it gives you", "What it leaves out"];
export const compareRows = [
  {
    name: "A friend or a senior",
    cells: [
      c("Getting over the first fear", "The team’s own judgement", "2026-12-07", OWNER),
      c("A real person reacting to you, at any hour they’ll agree to", "The team’s own judgement", "2026-12-07", OWNER),
      c("Follow-ups on subjects they don’t know, and honesty that might hurt", "The team’s own judgement", "2026-12-07", OWNER),
    ],
  },
  {
    name: "A human mock panel",
    cells: [
      c("The closest thing to the day itself", "The team’s own judgement", "2026-12-07", OWNER),
      c("Experience, presence, and advice about you as a person", "The team’s own judgement", "2026-12-07", OWNER),
      c("Repetition. Panellists are few, so many students get one turn or none", "The team’s own judgement, to be checked in pilot interviews", "2026-12-07", OWNER),
    ],
  },
  {
    name: "One-to-one AI mock tools",
    cells: [
      c("Many quick interviews on a common role", "Public pages of products read October to November 2026, not tested hands-on", "2026-11-18", OWNER),
      c("Instant practice, often on a phone. Several have real users, large question banks or Hindi", "Public pages of products read October to November 2026, not tested hands-on", "2026-11-18", OWNER),
      c("Usually a panel of several interviewers, and a viva on your own course", "We didn’t find these advertised; some product may offer them", "2026-11-18", OWNER),
    ],
  },
  {
    name: "WePrepare",
    cells: [
      c("Practising follow-up questions and panels, repeatedly", "The recorded sessions on this site", "2026-12-07", OWNER),
      c("Up to three interviewers, notes that quote you, and questions that come back", "The recorded sessions on this site", "2026-12-07", OWNER),
      c("User reviews, Hindi, a phone app, a batch report for colleges, and a large coding or aptitude bank", "Checked in the app’s own code", "2026-12-07", OWNER),
    ],
  },
];
