// The one place for what the site calls itself and where it points.
// Every title, link preview, schema, footer and llms.txt reads from here.

export const site = {
  name: "WePrepare",
  category: "Interview practice for campus placements",
  headline: "Meet the panel before the panel.",
  // The canonical description. Keep it under 160 characters: it is also the meta description.
  description:
    "WePrepare is interview practice for students preparing for campus placements, with an AI panel that follows up on what you actually said.",

  // Where this site lives. Set SITE_URL for a real build: `SITE_URL=https://… npm run build`.
  url: (process.env.SITE_URL ?? "http://localhost:4180").replace(/\/$/, ""),

  // Where "Try an interview" goes: the app's sign-in page. Set APP_SIGNIN_URL for a real build.
  signIn: process.env.APP_SIGNIN_URL ?? "http://localhost:5173/signin",

  tryLabel: "Try an interview",

  founders: [
    { name: "Ansh Bajpai", title: "Co-founder", email: "anshbajpai2005@gmail.com" },
    { name: "Abhinav Nair", title: "Co-founder", email: "abhinavnair2nt5@gmail.com" },
    { name: "GS Adithya Krishna", title: "Co-founder" },
  ],
  profiles: ["https://github.com/WePrepare"],
  locale: "en-IN",
};

export const enquiryEmails = site.founders.filter((f) => f.email).map((f) => f.email);
