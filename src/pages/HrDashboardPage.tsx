import { useEffect, useState } from "react";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";
import { getProject } from "../data/projects";
import type { HrSummary } from "../types";
import { usePageTitle } from "../hooks/usePageTitle";
import { CaseStudyLayout } from "../components/CaseStudyLayout";
import { AxisTooltip, ChartFrame } from "../components/ChartFrame";
import { formatNumber } from "../lib/analytics";

const project = getProject("hr-analytics-dashboard")!;

export function HrDashboardPage() {
  usePageTitle(project.name);
  const [summary, setSummary] = useState<HrSummary | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");

  useEffect(() => {
    let active = true;
    fetch(`${import.meta.env.BASE_URL}data/hr-summary.json`)
      .then((response) => {
        if (!response.ok) throw new Error("missing");
        return response.json() as Promise<HrSummary>;
      })
      .then((data) => {
        if (!active) return;
        setSummary(data);
        setStatus("ready");
      })
      .catch(() => {
        if (active) setStatus("error");
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <CaseStudyLayout project={project}>
      <p className="muted mt-4 text-sm leading-6">
        Figures below are calculated from HR_Analytics.csv in the public repository. They are not a screenshot of the Power BI file and not a client report.
      </p>
      {status === "loading" ? <p className="panel mt-4 p-5 text-sm">Loading the aggregated CSV…</p> : null}
      {status === "error" ? (
        <p className="panel mt-4 p-5 text-sm">The summary file could not be loaded. The GitHub repository is still linked above.</p>
      ) : null}
      {summary ? (
        <>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Stat label="Rows" value={formatNumber(summary.recordCount)} />
            <Stat label="Attrition = Yes" value={formatNumber(summary.attritionCount)} />
            <Stat label="Attrition rate" value={`${formatNumber(summary.attritionRate, 2)}%`} />
            <Stat label="Active rows" value={formatNumber(summary.activeCount)} />
            <Stat label="Average age" value={formatNumber(summary.averageAge, 2)} />
            <Stat label="Average experience (years)" value={formatNumber(summary.averageExperience, 2)} />
            <Stat label="Mean MonthlyIncome" value={formatNumber(summary.averageMonthlyIncome, 2)} />
          </div>
          <div className="mt-4 grid gap-4 lg:grid-cols-2">
            <ChartFrame title="Headcount by department">
              <BarChart data={summary.byDepartment}>
                <CartesianGrid stroke="var(--line)" vertical={false} />
                <XAxis dataKey="department" tick={{ fill: "var(--muted)", fontSize: 11 }} interval={0} angle={-20} height={70} textAnchor="end" />
                <YAxis tick={{ fill: "var(--muted)", fontSize: 11 }} width={36} />
                <AxisTooltip />
                <Bar dataKey="employees" name="Employees" fill="#4DA3FF" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ChartFrame>
            <ChartFrame title="Attrition rate by department">
              <BarChart data={summary.byDepartment}>
                <CartesianGrid stroke="var(--line)" vertical={false} />
                <XAxis dataKey="department" tick={{ fill: "var(--muted)", fontSize: 11 }} interval={0} angle={-20} height={70} textAnchor="end" />
                <YAxis tick={{ fill: "var(--muted)", fontSize: 11 }} width={36} />
                <AxisTooltip />
                <Bar dataKey="attritionRate" name="Attrition %" fill="#F04452" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ChartFrame>
            <ChartFrame title="Age group">
              <BarChart data={summary.byAgeGroup}>
                <CartesianGrid stroke="var(--line)" vertical={false} />
                <XAxis dataKey="ageGroup" tick={{ fill: "var(--muted)", fontSize: 11 }} />
                <YAxis tick={{ fill: "var(--muted)", fontSize: 11 }} width={36} />
                <AxisTooltip />
                <Bar dataKey="employees" name="Employees" fill="#4DA3FF" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ChartFrame>
            <ChartFrame title="Overtime split">
              <BarChart data={summary.byOvertime}>
                <CartesianGrid stroke="var(--line)" vertical={false} />
                <XAxis dataKey="overtime" tick={{ fill: "var(--muted)", fontSize: 11 }} />
                <YAxis tick={{ fill: "var(--muted)", fontSize: 11 }} width={36} />
                <AxisTooltip />
                <Bar dataKey="attritionRate" name="Attrition %" fill="#F04452" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ChartFrame>
          </div>
          <div className="panel table-wrap mt-4">
            <table className="data">
              <thead>
                <tr>
                  <th>Job role</th>
                  <th>Rows</th>
                </tr>
              </thead>
              <tbody>
                {summary.byRole.map((role) => (
                  <tr key={role.role}>
                    <td>{role.role}</td>
                    <td>{formatNumber(role.employees)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="muted mt-3 text-xs leading-5">{summary.note}</p>
          <section className="panel mt-4 p-5">
            <h2 className="text-lg font-semibold">Observations from this CSV</h2>
            <ul className="muted mt-3 list-disc space-y-2 pl-5 text-sm leading-6">
              <li>241 of 1,480 rows are marked Attrition = Yes, which is 16.28%.</li>
              <li>Rows with OverTime = Yes have a 31.19% attrition share. Rows with OverTime = No have 10.38%.</li>
              <li>Among departments in the file, Human Resources (26.83%) and Sales (25.23%) are the highest attrition rates. Operations is the lowest at 8.33%.</li>
            </ul>
            <p className="muted mt-3 text-xs">These are descriptions of the file, not recommendations for an employer.</p>
          </section>
        </>
      ) : null}
    </CaseStudyLayout>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <article className="panel p-4">
      <p className="muted text-xs">{label}</p>
      <p className="mt-2 text-2xl font-semibold">{value}</p>
    </article>
  );
}
