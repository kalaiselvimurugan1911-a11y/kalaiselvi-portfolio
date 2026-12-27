import type { RepoEntry } from "../types";

const base = "https://github.com/kalaiselvimurugan1911-a11y";

export const repositories: RepoEntry[] = [
  { name: "HR-analytics-dashboard", url: `${base}/HR-analytics-dashboard`, language: "Power BI file", note: "DASHBOARD.pbix plus HR_Analytics.csv (1,480 rows)." },
  { name: "powerbi-student-course-analytics-dashboard", url: `${base}/powerbi-student-course-analytics-dashboard`, language: "Power BI file", note: "DASHBOARD.pbix. Source files include personal contact fields, so they are not copied into this site." },
  { name: "powerbi-sales-performance-dashboard", url: `${base}/powerbi-sales-performance-dashboard`, language: "Power BI file", note: "Power BI file plus Sales_Demo_Dataset.xlsx. No published report URL." },
  { name: "civitrack-civic-issue-reporting", url: `${base}/civitrack-civic-issue-reporting`, language: "JavaScript", note: "React and Express civic-reporting app. Needs MongoDB. Not run for this portfolio." },
  { name: "Digital-Honey-Traceability-Platform", url: `${base}/Digital-Honey-Traceability-Platform`, language: "TypeScript", note: "README describes HoneyTrace (Django REST, React, Solidity) for a hackathon problem statement. Not run here." },
  { name: "MatrixColorAnalysis", url: `${base}/MatrixColorAnalysis`, language: "Java", note: "Single Java file, CubePatternApp. A browser demo of the same matrix ideas is included." },
  { name: "life-skills-game", url: `${base}/life-skills-game`, language: "HTML", note: "Static educational game. GitHub Pages URL returned 404 when checked." },
  { name: "Student-Management-System-OOPS-DS", url: `${base}/Student-Management-System-OOPS-DS`, language: "Java", note: "Java Swing desktop app. A separate browser demo illustrates the same record operations." },
  { name: "brain-tumor-detection-ui", url: `${base}/brain-tumor-detection-ui`, language: "JavaScript", note: "Browser UI. README states that classification is simulated." },
  { name: "smart-waste-monitoring-system", url: `${base}/smart-waste-monitoring-system`, language: "C++", note: "Arduino sketch, Python Random Forest script, and a 26-row CSV." },
  { name: "carebot-triage", url: `${base}/carebot-triage`, language: "Python", note: "Streamlit prototype. Trained models and the named CSV files are not in the repository." },
  { name: "smart-placement-prep", url: `${base}/smart-placement-prep`, language: "TypeScript", note: "Next.js app with Prisma. No public deployment URL. Not run here." },
  { name: "Competition-Projects", url: `${base}/Competition-Projects`, language: "HTML", note: "README.md was not found on main during inspection." },
  { name: "Code_Alpha_Data-_Science-_Tasks", url: `${base}/Code_Alpha_Data-_Science-_Tasks`, language: "Python", note: "Four task folders: iris, unemployment, car price, sales prediction." },
  { name: "Smart-Expense-Tracker-Backend", url: `${base}/Smart-Expense-Tracker-Backend`, language: "JavaScript", note: "README describes a Spring Boot expense API. Not run here. GitHub language detection reports JavaScript." },
  { name: "omni-stream-platform-main", url: `${base}/omni-stream-platform-main`, language: "JavaScript", note: "README describes a Spring Boot streaming platform. Not run here." },
  { name: "AI-Based-Cucumber-Growth-Monitoring-System", url: `${base}/AI-Based-Cucumber-Growth-Monitoring-System`, language: "Python", note: "README says the current pipeline runs in simulation, with a YOLO-ready mock fallback." },
  { name: "cold-storage", url: `${base}/cold-storage`, language: "JavaScript", note: "README describes Firebase and ESP32 cold-storage monitoring. Live hardware is not connected here." },
];
