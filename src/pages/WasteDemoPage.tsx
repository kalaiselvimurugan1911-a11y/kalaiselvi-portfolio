import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";
import { MOISTURE_THRESHOLD, wasteReadings } from "../data/wasteReadings";
import { usePageTitle } from "../hooks/usePageTitle";
import { AxisTooltip, ChartFrame } from "../components/ChartFrame";

export function WasteDemoPage() {
  usePageTitle("Waste monitoring simulation");
  const [moisture, setMoisture] = useState(420);
  const classified = moisture < MOISTURE_THRESHOLD ? "Wet" : "Dry";
  const byHour = useMemo(() => {
    const counts = new Map<string, number>();
    wasteReadings.forEach((row) => {
      const hour = row.time.slice(11, 13);
      counts.set(hour, (counts.get(hour) ?? 0) + 1);
    });
    return [...counts.entries()]
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([name, value]) => ({ name: `${name}:00`, value }));
  }, []);
  const matches = wasteReadings.every((row) => (row.moisture < MOISTURE_THRESHOLD ? "Wet" : "Dry") === row.wasteType);

  return (
    <main className="mx-auto max-w-5xl px-4 py-10">
      <p className="kicker">Simulation</p>
      <h1 className="mt-2 text-3xl font-semibold">Waste moisture threshold</h1>
      <p className="muted mt-3 text-sm leading-6">
        No live bin is connected. The slider applies the threshold printed in the repository README: moisture below 550 is Wet, and 550 or above is Dry. It does not run the Random Forest model.
      </p>
      <section className="panel mt-4 p-5">
        <label className="text-sm" htmlFor="moisture">
          Moisture reading: {moisture}
        </label>
        <input
          id="moisture"
          className="mt-3 w-full"
          type="range"
          min={0}
          max={1023}
          value={moisture}
          onChange={(event) => setMoisture(Number(event.target.value))}
        />
        <p className="mt-4 text-2xl font-semibold">{classified}</p>
        <p className="muted mt-2 text-sm">
          {matches
            ? "On all 26 rows in waste_data.csv, this same threshold matches the Waste_Type label."
            : "The threshold does not match every published label."}
        </p>
      </section>
      <div className="mt-4">
        <ChartFrame title="Rows in waste_data.csv by hour">
          <BarChart data={byHour}>
            <CartesianGrid stroke="var(--line)" vertical={false} />
            <XAxis dataKey="name" tick={{ fill: "var(--muted)", fontSize: 11 }} />
            <YAxis allowDecimals={false} tick={{ fill: "var(--muted)", fontSize: 11 }} width={28} />
            <AxisTooltip />
            <Bar dataKey="value" name="Rows" fill="#4DA3FF" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ChartFrame>
      </div>
      <Link className="btn btn-secondary mt-4" to="/projects/smart-waste-monitoring">
        Case study
      </Link>
    </main>
  );
}
