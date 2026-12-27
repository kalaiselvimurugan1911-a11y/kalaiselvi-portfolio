import { useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";
import { practiceLabs } from "../data/practiceLabs";
import { usePageTitle } from "../hooks/usePageTitle";
import { AxisTooltip, ChartFrame } from "../components/ChartFrame";
import { formatNumber } from "../lib/analytics";

export function PracticePage() {
  const { slug = "" } = useParams();
  const lab = practiceLabs.find((item) => item.slug === slug);
  usePageTitle(lab?.title ?? "Practice lab");
  const groups = lab ? [...new Set(lab.rows.map((row) => row.group))] : [];
  const [group, setGroup] = useState("all");
  const rows = useMemo(() => {
    if (!lab) return [];
    return lab.rows.filter((row) => group === "all" || row.group === group);
  }, [group, lab]);

  if (!lab) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-16">
        <h1 className="text-3xl font-semibold">Sample not found</h1>
        <Link className="btn btn-primary mt-6" to="/">
          Back to portfolio
        </Link>
      </main>
    );
  }

  const total = rows.reduce((sum, row) => sum + row.value, 0);
  const chart = Object.values(
    rows.reduce<Record<string, { name: string; value: number }>>((accumulator, row) => {
      const current = accumulator[row.label] ?? { name: row.label, value: 0 };
      current.value += row.value;
      accumulator[row.label] = current;
      return accumulator;
    }, {}),
  );

  return (
    <main className="mx-auto max-w-5xl px-4 py-10">
      <p className="kicker">Practice sample</p>
      <h1 className="mt-2 text-3xl font-semibold">{lab.title}</h1>
      <p className="mt-3 rounded-2xl border px-4 py-3 text-sm leading-6" style={{ borderColor: "var(--accent)" }}>
        {lab.disclaimer}
      </p>
      <p className="muted mt-3 text-sm leading-6">{lab.description}</p>
      <div className="mt-4 flex flex-wrap items-end gap-3">
        <label className="text-sm">
          {lab.dimensions[0]?.label ?? "Group"}
          <select className="field mt-1" value={group} onChange={(event) => setGroup(event.target.value)}>
            <option value="all">All</option>
            {groups.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
        </label>
        <button className="btn btn-secondary" type="button" onClick={() => setGroup("all")}>
          Reset filter
        </button>
        <Link className="btn btn-ghost" to="/">
          Portfolio
        </Link>
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <article className="panel p-4">
          <p className="muted text-xs">Rows in view</p>
          <p className="mt-1 text-2xl font-semibold">{rows.length}</p>
        </article>
        <article className="panel p-4">
          <p className="muted text-xs">{lab.measureLabel}</p>
          <p className="mt-1 text-2xl font-semibold">{formatNumber(total)}</p>
        </article>
      </div>
      <div className="mt-4">
        <ChartFrame title={`${lab.measureLabel} by label`}>
          <BarChart data={chart}>
            <CartesianGrid stroke="var(--line)" vertical={false} />
            <XAxis dataKey="name" tick={{ fill: "var(--muted)", fontSize: 11 }} />
            <YAxis tick={{ fill: "var(--muted)", fontSize: 11 }} width={36} />
            <AxisTooltip />
            <Bar dataKey="value" name={lab.measureLabel} fill="#4DA3FF" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ChartFrame>
      </div>
    </main>
  );
}
