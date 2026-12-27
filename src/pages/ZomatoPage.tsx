import { useMemo, useState } from "react";
import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, XAxis, YAxis } from "recharts";
import { getProject } from "../data/projects";
import { profile } from "../data/profile";
import { zomatoSample } from "../data/zomatoSample";
import { usePageTitle } from "../hooks/usePageTitle";
import { CaseStudyLayout } from "../components/CaseStudyLayout";
import { AxisTooltip, ChartFrame, ChartNote } from "../components/ChartFrame";
import {
  average,
  costBuckets,
  cuisineCounts,
  defaultZomatoFilters,
  downloadText,
  filterRestaurants,
  formatNumber,
  ratingBuckets,
  restaurantsToCsv,
  uniqueSorted,
  countBy,
  type ZomatoFilters,
} from "../lib/analytics";

const project = getProject("zomato-restaurant-analytics")!;

export function ZomatoPage() {
  usePageTitle(project.name);
  const [filters, setFilters] = useState<ZomatoFilters>(defaultZomatoFilters);
  const locations = uniqueSorted(zomatoSample.map((row) => row.location));
  const cuisines = uniqueSorted(zomatoSample.flatMap((row) => row.cuisines));
  const rows = useMemo(() => filterRestaurants(zomatoSample, filters), [filters]);
  const online = rows.filter((row) => row.onlineOrder).length;

  function update<K extends keyof ZomatoFilters>(key: K, value: ZomatoFilters[K]) {
    setFilters((current) => ({ ...current, [key]: value }));
  }

  return (
    <CaseStudyLayout project={project}>
      <section className="panel mt-4 p-5">
        <h2 className="text-lg font-semibold">Business problem</h2>
        <p className="muted mt-2 text-sm leading-6">
          A restaurant directory is only useful once rating, popularity, price, cuisine, and whether the kitchen accepts online orders can be compared for a chosen location. The project is set up as that comparison.
        </p>
      </section>
      <section className="panel mt-4 p-5">
        <h2 className="text-lg font-semibold">Dataset overview</h2>
        <p className="muted mt-2 text-sm leading-6">
          The working scope is 51,717 restaurant records with 17 source columns. The fields I am using are restaurant name, rating, votes, location, cuisines, approximate cost for two, and online-order availability. That extract is not in this workspace, so the dashboard below is a separate 36-row sample.
        </p>
      </section>
      <section className="mt-4 grid gap-4 md:grid-cols-2">
        <article className="panel p-5">
          <h2 className="text-lg font-semibold">Cleaning and Python</h2>
          <ol className="muted mt-3 list-decimal space-y-2 pl-5 text-sm leading-6">
            <li>Inspect column names, missing ratings, and cost values stored as text.</li>
            <li>Standardise rating, votes, cost for two, and the online-order flag.</li>
            <li>Split multi-cuisine cells so a cuisine chart can count them.</li>
          </ol>
          <p className="muted mt-3 text-xs">These are the planned steps. A cleaning log with before-and-after counts was not available, so none is shown.</p>
        </article>
        <article className="panel p-5">
          <h2 className="text-lg font-semibold">MySQL and Power BI</h2>
          <p className="muted mt-2 text-sm leading-6">
            Planned storage is the MySQL database <span className="text-[var(--text)]">zomato_analysis</span>, table <span className="text-[var(--text)]">zomato_restaurants</span>. Power BI is the reporting layer. No MySQL server is exposed to this page.
          </p>
          {profile.powerBiReportUrl ? (
            <a className="btn btn-secondary mt-4" href={profile.powerBiReportUrl} target="_blank" rel="noreferrer">
              Open published report
            </a>
          ) : (
            <p className="muted mt-3 text-xs">No published Power BI report URL is configured. Set powerBiReportUrl in src/data/profile.ts when one exists.</p>
          )}
        </article>
      </section>
      <section className="panel mt-4 p-5">
        <h2 className="text-lg font-semibold">Architecture</h2>
        <ol className="mt-4 grid gap-3 text-sm md:grid-cols-4">
          {["Python inspection", "MySQL zomato_analysis", "SQL analysis", "Power BI / this dashboard"].map((step, index) => (
            <li key={step} className="rounded-2xl p-4" style={{ background: "var(--bg)" }}>
              <span className="kicker">0{index + 1}</span>
              <p className="mt-2 font-medium">{step}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="mt-8" aria-labelledby="sample-dashboard">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="kicker">Illustrative sample</p>
            <h2 id="sample-dashboard" className="mt-2 text-2xl font-semibold">
              Browser dashboard
            </h2>
          </div>
          <button className="btn btn-secondary" type="button" onClick={() => setFilters(defaultZomatoFilters)}>
            Reset filters
          </button>
        </div>
        <p className="mt-3 rounded-2xl border px-4 py-3 text-sm leading-6" style={{ borderColor: "var(--accent)", color: "var(--text)" }}>
          Sample data only. Every number in this dashboard is calculated from 36 invented rows. Do not cite them as results from the 51,717-record file.
        </p>
        <div className="mt-4 grid gap-3 md:grid-cols-2 lg:grid-cols-4">
          <label className="text-sm">
            Search
            <input className="field mt-1" value={filters.query} onChange={(event) => update("query", event.target.value)} />
          </label>
          <label className="text-sm">
            Location
            <select className="field mt-1" value={filters.location} onChange={(event) => update("location", event.target.value)}>
              <option value="all">All locations</option>
              {locations.map((location) => (
                <option key={location}>{location}</option>
              ))}
            </select>
          </label>
          <label className="text-sm">
            Cuisine
            <select className="field mt-1" value={filters.cuisine} onChange={(event) => update("cuisine", event.target.value)}>
              <option value="all">All cuisines</option>
              {cuisines.map((cuisine) => (
                <option key={cuisine}>{cuisine}</option>
              ))}
            </select>
          </label>
          <label className="text-sm">
            Online order
            <select className="field mt-1" value={filters.online} onChange={(event) => update("online", event.target.value as ZomatoFilters["online"])}>
              <option value="all">All</option>
              <option value="yes">Online</option>
              <option value="no">Offline</option>
            </select>
          </label>
        </div>
        <label className="mt-3 block text-sm">
          Minimum rating: {filters.minRating.toFixed(1)}
          <input
            className="mt-2 w-full"
            type="range"
            min={0}
            max={5}
            step={0.1}
            value={filters.minRating}
            onChange={(event) => update("minRating", Number(event.target.value))}
          />
        </label>

        {rows.length === 0 ? (
          <p className="panel muted mt-4 p-6 text-sm">No sample restaurants match these filters.</p>
        ) : (
          <>
            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <Metric label="Restaurants" value={formatNumber(rows.length)} />
              <Metric label="Average rating" value={formatNumber(average(rows.map((row) => row.rating)), 2)} />
              <Metric label="Average cost for two" value={formatNumber(average(rows.map((row) => row.costForTwo)), 0)} />
              <Metric label="Total votes" value={formatNumber(rows.reduce((sum, row) => sum + row.votes, 0))} />
            </div>
            <div className="mt-4 grid gap-4 lg:grid-cols-2">
              <ChartFrame title="Rating distribution">
                <BarChart data={ratingBuckets(rows)}>
                  <CartesianGrid stroke="var(--line)" vertical={false} />
                  <XAxis dataKey="name" tick={{ fill: "var(--muted)", fontSize: 11 }} />
                  <YAxis allowDecimals={false} tick={{ fill: "var(--muted)", fontSize: 11 }} width={28} />
                  <AxisTooltip />
                  <Bar dataKey="value" name="Restaurants" fill="#4DA3FF" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ChartFrame>
              <ChartFrame title="Restaurants by location">
                <BarChart data={countBy(rows, (row) => row.location)}>
                  <CartesianGrid stroke="var(--line)" vertical={false} />
                  <XAxis dataKey="name" tick={{ fill: "var(--muted)", fontSize: 11 }} interval={0} angle={-18} height={54} textAnchor="end" />
                  <YAxis allowDecimals={false} tick={{ fill: "var(--muted)", fontSize: 11 }} width={28} />
                  <AxisTooltip />
                  <Bar dataKey="value" name="Restaurants" fill="#F04452" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ChartFrame>
              <ChartFrame title="Online versus offline">
                <PieChart>
                  <Pie data={[{ name: "Online", value: online }, { name: "Offline", value: rows.length - online }]} dataKey="value" nameKey="name" innerRadius={52} outerRadius={80}>
                    <Cell fill="#4DA3FF" />
                    <Cell fill="#F04452" />
                  </Pie>
                  <AxisTooltip />
                </PieChart>
              </ChartFrame>
              <ChartFrame title="Cost for two">
                <BarChart data={costBuckets(rows)}>
                  <CartesianGrid stroke="var(--line)" vertical={false} />
                  <XAxis dataKey="name" tick={{ fill: "var(--muted)", fontSize: 11 }} />
                  <YAxis allowDecimals={false} tick={{ fill: "var(--muted)", fontSize: 11 }} width={28} />
                  <AxisTooltip />
                  <Bar dataKey="value" name="Restaurants" fill="#4DA3FF" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ChartFrame>
            </div>
            <ChartFrame title="Cuisine mentions in the filtered sample" height={300}>
              <BarChart data={cuisineCounts(rows)} layout="vertical" margin={{ left: 24 }}>
                <CartesianGrid stroke="var(--line)" horizontal={false} />
                <XAxis type="number" allowDecimals={false} tick={{ fill: "var(--muted)", fontSize: 11 }} />
                <YAxis type="category" dataKey="name" width={100} tick={{ fill: "var(--muted)", fontSize: 11 }} />
                <AxisTooltip />
                <Bar dataKey="value" name="Mentions" fill="#F04452" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ChartFrame>
            <ChartNote>A restaurant with two cuisines is counted once in each cuisine. That is why cuisine mentions can exceed the restaurant count.</ChartNote>
            <div className="mt-4 flex justify-end">
              <button
                className="btn btn-secondary"
                type="button"
                onClick={() => downloadText("zomato-sample-filtered.csv", restaurantsToCsv(rows))}
              >
                Download filtered CSV
              </button>
            </div>
            <div className="panel table-wrap mt-4">
              <table className="data">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Rating</th>
                    <th>Votes</th>
                    <th>Location</th>
                    <th>Cuisines</th>
                    <th>Cost for two</th>
                    <th>Online</th>
                  </tr>
                </thead>
                <tbody>
                  {rows
                    .slice()
                    .sort((a, b) => b.rating - a.rating)
                    .map((row) => (
                      <tr key={row.id}>
                        <td>{row.name}</td>
                        <td>{row.rating.toFixed(1)}</td>
                        <td>{formatNumber(row.votes)}</td>
                        <td>{row.location}</td>
                        <td>{row.cuisines.join(", ")}</td>
                        <td>{formatNumber(row.costForTwo)}</td>
                        <td>{row.onlineOrder ? "Yes" : "No"}</td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </section>
      <section className="panel mt-4 p-5">
        <h2 className="text-lg font-semibold">Insights and recommendations</h2>
        <p className="muted mt-2 text-sm leading-6">
          None are stated. The full dataset was not available to calculate them, and the sample charts are only here so the filters, tooltips, and download can be tried.
        </p>
      </section>
      <section className="panel mt-4 p-5">
        <h2 className="text-lg font-semibold">Repository</h2>
        <p className="muted mt-2 text-sm leading-6">
          This project does not have a public GitHub repository yet. When a cleaned CSV is ready, scripts/prepare_zomato_dashboard.py can turn it into JSON for a later swap. Until then the page keeps the sample badge.
        </p>
      </section>
    </CaseStudyLayout>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <article className="panel p-4">
      <p className="muted text-xs uppercase tracking-wide">{label}</p>
      <p className="mt-2 text-2xl font-semibold">{value}</p>
      <p className="mt-1 text-xs" style={{ color: "var(--accent)" }}>
        Sample
      </p>
    </article>
  );
}
