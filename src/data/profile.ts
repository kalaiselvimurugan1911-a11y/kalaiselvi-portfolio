export const profile = {
  name: "Kalaiselvi M.",
  wordmark: "KALAISELVI.M",
  headline: "Turning Data Into Decisions.",
  role: "Aspiring Data Analyst | Power BI | SQL | Python | Turning Data into Insights",
  status: "IT STUDENT · ASPIRING DATA ANALYST",
  location: "Madurai, Tamil Nadu, India",
  college: "Thiagarajar College of Engineering",
  degree: "B.Tech Information Technology",
  graduation: "2028",
  about:
    "I am an Information Technology student at Thiagarajar College of Engineering, interested in transforming raw data into meaningful insights and building practical technology solutions. I am developing my skills in data analytics, SQL, Python, Power BI, and data visualization while exploring machine learning and interactive applications. I enjoy learning by building projects and presenting technical work in a clear, practical way.",
  heroIntro:
    "I am building a data analytics foundation through Python, SQL, and Power BI, alongside coursework in information technology. This portfolio collects the projects I can actually show: dashboards, source repositories, and small browser demos labeled with what they are.",
  email: "kalaiselvimurugan1911@gmail.com",
  github: "https://github.com/kalaiselvimurugan1911-a11y",
  linkedin: "https://linkedin.com/in/kalaiselvi-murugan-a3a264348",
  githubLogin: "kalaiselvimurugan1911-a11y",
  /** Leave empty until a report is published to the Power BI service. */
  powerBiReportUrl: "",
} as const;

export const resumeHref = `${import.meta.env.BASE_URL}assets/resume.pdf`;

export const navItems = [
  { id: "about", label: "About" },
  { id: "projects", label: "Projects" },
  { id: "skills", label: "Skills" },
  { id: "experience", label: "Experience" },
  { id: "education", label: "Education" },
  { id: "contact", label: "Contact" },
] as const;
