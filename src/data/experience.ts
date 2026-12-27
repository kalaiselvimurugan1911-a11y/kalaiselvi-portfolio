export interface ExperienceItem {
  organization: string;
  role: string;
  when: string;
  where: string;
  points: string[];
}

/** Roles printed on the latest resume (RESUME.pdf). The older TCE-format document is not used where it conflicts. */
export const experiences: ExperienceItem[] = [
  {
    organization: "Marlion Technologies",
    role: "Summer Intern, Full Stack Development",
    when: "June 2026 · 2 weeks",
    where: "Madurai, Tamil Nadu, India",
    points: [
      "Worked on a production web application in a collaborative development environment.",
      "Contributed to front-end development, API integration, and database-backed services.",
    ],
  },
];

export const activities = [
  "Volunteered in college technical events and workshops.",
  "Participated in hackathons and technical competitions.",
  "Participated in AI for Harmony — Toolathon and LangAIthon.",
];
