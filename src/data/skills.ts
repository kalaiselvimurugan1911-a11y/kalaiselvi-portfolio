export interface SkillGroup {
  title: string;
  note: string;
  items: { name: string; detail: string }[];
}

export const skillGroups: SkillGroup[] = [
  {
    title: "Data analytics",
    note: "Primary direction. Evidence comes from the resume and public Power BI / Python repositories.",
    items: [
      {
        name: "SQL / MySQL",
        detail:
          "Listed on the resume for database querying and relational data modeling.",
      },
      {
        name: "Python",
        detail:
          "Used for data science notebooks, a waste-classification script, and the CareBot prototype.",
      },
      {
        name: "Data cleaning",
        detail:
          "Practiced in the CodeAlpha notebook tasks. Row-level cleaning logs are not in this workspace.",
      },
      {
        name: "Exploratory data analysis",
        detail:
          "Unemployment analysis and the other CodeAlpha tasks are described as EDA plus modeling notebooks.",
      },
      {
        name: "Data visualization",
        detail:
          "Power BI reports for HR, sales, and student courses, plus browser charts on this site.",
      },
      {
        name: "Power BI",
        detail:
          "Three public repositories contain .pbix files: HR analytics, sales performance, and student course analytics.",
      },
    ],
  },
  {
    title: "Programming",
    note: "Languages named on the latest resume or confirmed by repository source.",
    items: [
      { name: "Python", detail: "Notebooks, Streamlit prototype, and scikit-learn scripts." },
      { name: "Java", detail: "Swing student-report system and the cube-pattern matrix program." },
      { name: "C", detail: "Listed on the resume, with a SkillRack C programming certificate." },
      { name: "JavaScript", detail: "Static web projects and React interfaces in public repositories." },
    ],
  },
  {
    title: "AI and machine learning",
    note: "Demonstrated in prototypes and coursework. Not presented as deployed clinical or production models.",
    items: [
      {
        name: "Machine learning",
        detail:
          "CodeAlpha classification and regression notebooks, plus a Random Forest waste script. IBM machine learning certificate is listed on the resume.",
      },
      {
        name: "NLP",
        detail:
          "LangAIthon certificate and participation in AI for Harmony (Toolathon) are on the resume. A shipped NLP product was not in the inspected repositories.",
      },
      {
        name: "Scikit-learn",
        detail:
          "Imported in smart-waste ai_waste_model.py and listed in the CareBot requirements. CodeAlpha README also names it.",
      },
    ],
  },
  {
    title: "Tools",
    note: "Day-to-day tools from the resume and project files.",
    items: [
      { name: "Git", detail: "Listed on the resume. Public work is on GitHub." },
      { name: "GitHub", detail: "18 public repositories on the profile used for this site." },
      { name: "VS Code", detail: "Listed on the resume." },
      { name: "Google Colab", detail: "Listed on the resume." },
      { name: "MySQL Workbench", detail: "Used for SQL coursework and relational database practice." },
      { name: "Streamlit", detail: "CareBot UI and dashboard are Streamlit apps. Also listed on the resume." },
    ],
  },
  {
    title: "Web",
    note: "Interface work. Flask is listed on the resume, but the repositories opened for this site did not use Flask as their framework.",
    items: [
      { name: "HTML", detail: "Life Skills game and the brain-tumor interface." },
      { name: "CSS", detail: "Custom styling in the static web projects." },
      { name: "JavaScript", detail: "Browser logic in the static projects and React repositories." },
      {
        name: "Flask",
        detail: "Named on the resume. Not found as the running framework in the repositories inspected for this portfolio.",
      },
    ],
  },
];

export const learningFocus = [
  "Deeper SQL analysis and dashboard storytelling",
  "Building verified end-to-end data analytics projects",
  "Clearer separation of prototypes from validated models",
];
