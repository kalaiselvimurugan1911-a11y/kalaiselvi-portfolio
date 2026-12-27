import type { AccentPreset, PortfolioData } from "../types";
import { profile, resumeHref } from "./profile";
import { projects } from "./projects";
import { learningFocus, skillGroups } from "./skills";
import { certifications, education } from "./education";
import { activities, experiences } from "./experience";

export const accentPresets: Record<AccentPreset, { label: string; dark: string; light: string; swatch: string }> = {
  crimson: { label: "Crimson Red (Default)", dark: "#f04452", light: "#d23442", swatch: "#f04452" },
  scarlet: { label: "Scarlet", dark: "#ef4444", light: "#dc2626", swatch: "#ef4444" },
  rose: { label: "Rose Red", dark: "#fb7185", light: "#e11d48", swatch: "#fb7185" },
  coral: { label: "Coral Accent", dark: "#ff6b6b", light: "#d94343", swatch: "#ff6b6b" },
  cobalt: { label: "Cobalt Blue", dark: "#4da3ff", light: "#1463b8", swatch: "#4da3ff" },
};

export const defaultPortfolio: PortfolioData = {
  profile: {
    name: profile.name,
    wordmark: profile.wordmark,
    headline: profile.headline,
    role: profile.role,
    status: profile.status,
    location: profile.location,
    college: profile.college,
    degree: profile.degree,
    graduation: profile.graduation,
    about: profile.about,
    heroIntro: profile.heroIntro,
    careerGoals:
      "Focused on Data Analytics and Business Intelligence internships and entry-level roles involving SQL, Python, Power BI, and practical reporting.",
    email: profile.email,
    github: profile.github,
    linkedin: profile.linkedin,
    linkedinFollowers: "",
    githubLogin: profile.githubLogin,
    powerBiReportUrl: profile.powerBiReportUrl,
    contactFormEndpoint: "",
    socialLinks: [
      { id: "social-leetcode", label: "LeetCode", url: "https://leetcode.com/u/kalaiselvi2005975" },
      { id: "social-hackerrank", label: "HackerRank", url: "https://hackerrank.com/profile/kalaiselvim" },
      {
        id: "social-skillrack",
        label: "SkillRack",
        url: "http://www.skillrack.com/faces/resume.xhtml?id=513763&key=cf3a78c7b0400e2dc8d149318e70fcfb89b8a2ea",
      },
      { id: "social-x", label: "Twitter (X)", url: "https://x.com/KalaiselvimM" },
    ],
    photoDataUrl: "",
    photoFileName: "",
  },
  heroStats: [
    { id: "stat-projects", value: String(projects.length), label: "Projects" },
    { id: "stat-experience", value: String(experiences.length), label: "Verified internship" },
    { id: "stat-cgpa", value: "6.98", label: "CGPA out of 10" },
    { id: "stat-certs", value: String(certifications.length), label: "Certifications" },
  ],
  skills: skillGroups.map((group, gIdx) => ({
    id: `group-${gIdx}`,
    title: group.title,
    note: group.note,
    items: group.items.map((item, iIdx) => ({
      id: `skill-${gIdx}-${iIdx}`,
      name: item.name,
      detail: item.detail,
      level: "",
    })),
  })),
  learningFocus: [...learningFocus],
  education: education.map((item, idx) => ({
    id: `edu-${idx}`,
    title: item.title,
    school: item.school,
    department: idx === 0 ? "Information Technology" : "",
    period: item.period,
    detail: item.detail,
  })),
  experiences: experiences.map((item, idx) => ({
    id: `exp-${idx}`,
    kind: "Internship",
    organization: item.organization,
    role: item.role,
    when: item.when,
    where: item.where,
    description: "",
    points: [...item.points],
  })),
  activities: [...activities],
  projects: projects.map((project) => ({
    ...project,
    hidden: false,
    demoUrl: "",
  })),
  certificates: certifications.map((title, idx) => {
    const parts = title.split("—").map((p) => p.trim());
    return {
      id: `cert-${idx}`,
      title: parts[0] ?? title,
      issuer: parts[1] ?? "Listed on resume",
      date: "",
      credentialUrl: "",
      skills: [],
    };
  }),
  resume: {
    fileName: "Kalaiselvi_Resume.pdf",
    updatedAt: "",
    fileDataUrl: "",
    fallbackHref: resumeHref,
  },
  appearance: {
    accentPreset: "crimson",
    sections: [
      {
        id: "about",
        label: "About",
        visible: true,
        kicker: "About",
        heading: "From raw tables to clear, practical decisions.",
        intro: profile.about,
      },
      {
        id: "skills",
        label: "Skills",
        visible: true,
        kicker: "Skills",
        heading: "Skills backed by coursework and repositories.",
        intro: "Organized by domain. Edit skill names, categories, and levels anytime from the Admin Dashboard.",
      },
      {
        id: "projects",
        label: "Projects",
        visible: true,
        kicker: "Projects",
        heading: "Featured work and live GitHub repositories.",
        intro: "Curated projects sit alongside automatically discovered public GitHub repositories.",
      },
      {
        id: "experience",
        label: "Experience",
        visible: true,
        kicker: "Experience",
        heading: "Verified internships, training, and activities.",
        intro: "Only verified roles from my latest resume are displayed here.",
      },
      {
        id: "certificates",
        label: "Certificates",
        visible: true,
        kicker: "Certificates",
        heading: "Certifications and credentials.",
        intro: "Certificates listed on my latest resume. Upload images or PDFs through the Admin Dashboard.",
      },
      {
        id: "resume",
        label: "Resume",
        visible: true,
        kicker: "Resume",
        heading: "Download my latest resume.",
        intro: "Always points to the latest saved PDF uploaded in the Admin Dashboard.",
      },
      {
        id: "contact",
        label: "Contact",
        visible: true,
        kicker: "Contact",
        heading: "Open to data analytics and BI opportunities.",
        intro: "Reach out directly by email, GitHub, or LinkedIn.",
      },
    ],
  },
  hiddenGithubRepos: [],
  featuredGithubRepos: [],
  updatedAt: new Date().toISOString(),
};
