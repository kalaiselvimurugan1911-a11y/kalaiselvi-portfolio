export interface PracticeLab {
  slug: string;
  title: string;
  disclaimer: string;
  description: string;
  dimensions: { key: string; label: string }[];
  measureKey: string;
  measureLabel: string;
  rows: { label: string; group: string; value: number }[];
}

export const practiceLabs: PracticeLab[] = [
  {
    slug: "sales",
    title: "Sales performance sample",
    disclaimer:
      "Practice sample. These numbers were written for this page. They are not the Power BI sales file and not a client result.",
    description:
      "A small interactive view for region, product, and month. Use it to show filtering and chart reading, separate from the Power BI sales repository.",
    dimensions: [
      { key: "group", label: "Region" },
      { key: "label", label: "Month" },
    ],
    measureKey: "value",
    measureLabel: "Sample sales",
    rows: [
      { group: "North", label: "Jan", value: 120 },
      { group: "North", label: "Feb", value: 140 },
      { group: "North", label: "Mar", value: 110 },
      { group: "South", label: "Jan", value: 90 },
      { group: "South", label: "Feb", value: 160 },
      { group: "South", label: "Mar", value: 150 },
      { group: "East", label: "Jan", value: 80 },
      { group: "East", label: "Feb", value: 95 },
      { group: "East", label: "Mar", value: 130 },
      { group: "West", label: "Jan", value: 150 },
      { group: "West", label: "Feb", value: 145 },
      { group: "West", label: "Mar", value: 170 },
    ],
  },
  {
    slug: "hr",
    title: "HR sample",
    disclaimer:
      "Practice sample with invented department counts. The separate HR Analytics project page uses the public CSV instead.",
    description:
      "A tiny attrition exercise so the practice lab stays obviously synthetic.",
    dimensions: [{ key: "group", label: "Department" }],
    measureKey: "value",
    measureLabel: "Sample attrition count",
    rows: [
      { group: "Design", label: "Left", value: 4 },
      { group: "Design", label: "Stayed", value: 18 },
      { group: "Support", label: "Left", value: 7 },
      { group: "Support", label: "Stayed", value: 15 },
      { group: "Field", label: "Left", value: 3 },
      { group: "Field", label: "Stayed", value: 22 },
    ],
  },
  {
    slug: "students",
    title: "Student performance sample",
    disclaimer:
      "Practice sample. Names are placeholders. This is not the student-course Power BI dataset, which contains personal contact fields and is not republished here.",
    description:
      "Anonymous score rows for a subject filter and an average calculation.",
    dimensions: [{ key: "group", label: "Subject" }],
    measureKey: "value",
    measureLabel: "Score",
    rows: [
      { group: "Mathematics", label: "Student A", value: 78 },
      { group: "Mathematics", label: "Student B", value: 64 },
      { group: "Mathematics", label: "Student C", value: 91 },
      { group: "Programming", label: "Student A", value: 85 },
      { group: "Programming", label: "Student B", value: 73 },
      { group: "Programming", label: "Student C", value: 88 },
      { group: "Statistics", label: "Student A", value: 69 },
      { group: "Statistics", label: "Student B", value: 81 },
      { group: "Statistics", label: "Student C", value: 76 },
    ],
  },
];
