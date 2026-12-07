// Every number on the site. The build fails if one has no source, method or date,
// and warns when one is older than 120 days.

export const figures = {
  interviewers: {
    value: "39",
    label: "AI interviewers",
    method: "A count of the interviewer profiles in the interview engine. Each has a name, a job title, a subject and a manner.",
    limit: "They share eight generated voices, so two interviewers can sound alike. The same voice is never used twice on one panel.",
    source: "Interview engine, interviewer files",
    date: "2026-12-07",
  },
  concepts: {
    value: "323",
    label: "concepts in the skill graph",
    method: "A count of the concepts the skill graph can hold evidence for, with the ones each depends on.",
    limit: "Most are computing subjects. Other branches are thinly covered.",
    source: "Skill graph, concept list",
    date: "2026-11-23",
  },
  roles: {
    value: "63",
    label: "career roles to aim at",
    method: "A count of the roles you can set as a goal, each read from real job postings.",
    limit: "They are mostly software, data and related engineering roles.",
    source: "Goals module, role list",
    date: "2026-11-13",
  },
  evidence: {
    value: "342 of 342",
    label: "marks that point to the student's words",
    method: "We took every mark the scorer had saved and checked that it names the words it was based on.",
    limit: "This shows a mark has evidence. It does not show the mark is right: no human has rated these answers yet.",
    source: "Platform test record",
    date: "2026-11-02",
  },
  quotes: {
    value: "394 of 394",
    label: "quotes that match the transcript",
    method: "We compared every quote in those marks with the saved transcript, character by character.",
    limit: "The transcript can mishear a spoken word, and then the quote repeats the mistake.",
    source: "Platform test record",
    date: "2026-11-02",
  },
  reply: {
    value: "3.2 seconds",
    label: "from a typed answer to the panel's reply, 95 times out of 100",
    method: "The time from sending a typed answer to the first word of the interviewer's reply, over 145 live answers on a laptop.",
    limit: "Spoken answers take longer, because the speech is turned into text first. A slow network adds to both.",
    source: "Platform test record",
    date: "2026-11-02",
  },
};
