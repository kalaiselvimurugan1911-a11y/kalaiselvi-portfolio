export type ProjectCategory =
  | "Data Analytics & BI"
  | "Python & SQL"
  | "AI / Machine Learning"
  | "NLP & AI Applications"
  | "IoT & Smart Systems"
  | "Web Development"
  | "Java & OOP";

export type ProjectStatus =
  | "live"
  | "local-demo"
  | "source"
  | "prototype"
  | "planned"
  | "in-progress"
  | "completed"
  | "simulation";

export interface ProjectLink {
  label: string;
  to: string;
}

export interface Project {
  slug: string;
  name: string;
  category: ProjectCategory;
  categories: ProjectCategory[];
  status: ProjectStatus;
  featured?: boolean;
  hidden?: boolean;
  summary: string;
  problem: string;
  purpose: string;
  features: string[];
  technologies: string[];
  limitations: string[];
  repoUrl?: string;
  /** External or in-app live demo URL. Only shown if non-empty. */
  demoUrl?: string;
  /** In-app route. Never a placeholder. */
  demoPath?: string;
  demoLabel?: string;
  imageUrl?: string;
  inspection: string;
}

export interface SkillItem {
  id: string;
  name: string;
  detail: string;
  level?: string;
}

export interface SkillGroup {
  id: string;
  title: string;
  note: string;
  items: SkillItem[];
}

export interface EducationItem {
  id: string;
  title: string;
  school: string;
  department?: string;
  startYear?: string;
  graduationYear?: string;
  period: string;
  detail: string;
}

export type ExperienceKind = "Internship" | "Training" | "Employment";

export interface ExperienceItem {
  id: string;
  kind: ExperienceKind;
  organization: string;
  role: string;
  when: string;
  where: string;
  description?: string;
  points: string[];
}

export interface CertificateItem {
  id: string;
  title: string;
  issuer: string;
  date?: string;
  credentialUrl?: string;
  skills: string[];
  fileName?: string;
  fileType?: string;
  /** Data URL stored in IndexedDB for local dev or public URL from Supabase Storage. */
  fileDataUrl?: string;
}

export interface SocialLink {
  id: string;
  label: string;
  url: string;
}

export interface HeroStatItem {
  id: string;
  value: string;
  label: string;
}

export interface ProfileData {
  name: string;
  wordmark: string;
  headline: string;
  role: string;
  status: string;
  location: string;
  college: string;
  degree: string;
  graduation: string;
  about: string;
  heroIntro: string;
  careerGoals: string;
  email: string;
  github: string;
  linkedin: string;
  linkedinFollowers?: string;
  githubLogin: string;
  powerBiReportUrl: string;
  contactFormEndpoint: string;
  socialLinks: SocialLink[];
  /** Uploaded profile photo (data URL in local dev, public URL in Supabase). */
  photoDataUrl: string;
  photoFileName: string;
}

export interface ResumeData {
  fileName: string;
  updatedAt: string;
  /** Data URL stored in IndexedDB or public URL from Supabase Storage. */
  fileDataUrl: string;
  /** Fallback static path in public/assets/resume.pdf. */
  fallbackHref: string;
}

export type SectionId =
  | "about"
  | "skills"
  | "projects"
  | "experience"
  | "certificates"
  | "resume"
  | "contact";

export interface SectionConfig {
  id: SectionId;
  label: string;
  visible: boolean;
  kicker: string;
  heading: string;
  intro: string;
}

export type AccentPreset = "crimson" | "rose" | "coral" | "scarlet" | "cobalt";

export interface AppearanceSettings {
  accentPreset: AccentPreset;
  sections: SectionConfig[];
}

export interface PortfolioData {
  profile: ProfileData;
  heroStats: HeroStatItem[];
  skills: SkillGroup[];
  learningFocus: string[];
  education: EducationItem[];
  experiences: ExperienceItem[];
  activities: string[];
  projects: Project[];
  certificates: CertificateItem[];
  resume: ResumeData;
  appearance: AppearanceSettings;
  hiddenGithubRepos: string[];
  featuredGithubRepos: string[];
  updatedAt: string;
}

export interface HrDepartment {
  department: string;
  employees: number;
  attrition: number;
  attritionRate: number;
}

export interface Restaurant {
  id: number;
  name: string;
  rating: number;
  votes: number;
  location: string;
  cuisines: string[];
  costForTwo: number;
  onlineOrder: boolean;
}

export interface HrSummary {
  source: string;
  datasetFile: string;
  recordCount: number;
  attritionCount: number;
  activeCount: number;
  attritionRate: number;
  averageAge: number;
  averageExperience: number;
  averageMonthlyIncome: number;
  byDepartment: HrDepartment[];
  byAgeGroup: { ageGroup: string; employees: number }[];
  byOvertime: {
    overtime: string;
    employees: number;
    attrition: number;
    attritionRate: number;
  }[];
  byRole: { role: string; employees: number }[];
  note: string;
}

export interface GithubUser {
  login: string;
  name: string | null;
  bio: string | null;
  public_repos: number;
  followers: number;
  following: number;
  html_url: string;
  company: string | null;
  location: string | null;
  blog: string | null;
}

export interface GithubRepo {
  id: number;
  name: string;
  full_name: string;
  description: string | null;
  html_url: string;
  homepage: string | null;
  language: string | null;
  topics: string[];
  stargazers_count: number;
  forks_count: number;
  updated_at: string;
  pushed_at: string;
  default_branch: string;
  fork: boolean;
  archived: boolean;
}

export interface RepoEntry {
  name: string;
  url: string;
  language: string;
  note: string;
}
