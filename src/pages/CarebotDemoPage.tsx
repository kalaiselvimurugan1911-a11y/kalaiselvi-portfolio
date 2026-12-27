import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { usePageTitle } from "../hooks/usePageTitle";
import { buildGuidance, chooseFinalAction } from "../lib/carebotRules";

export function CarebotDemoPage() {
  usePageTitle("CareBot rule demo");
  const [risk, setRisk] = useState("low");
  const [trend, setTrend] = useState("stable");
  const [confidence, setConfidence] = useState("0.4");
  const [note, setNote] = useState("");

  const action = useMemo(() => {
    const parsed = confidence.trim() === "" ? null : Number(confidence);
    const safe = parsed !== null && Number.isNaN(parsed) ? null : parsed;
    return chooseFinalAction(risk, trend, safe);
  }, [confidence, risk, trend]);

  const guidance = buildGuidance(action, note.trim() ? [note.trim()] : []);

  return (
    <main className="mx-auto max-w-3xl px-4 py-10">
      <p className="kicker">Prototype · rule demo</p>
      <h1 className="mt-2 text-3xl font-semibold">CareBot decision rules</h1>
      <p className="mt-3 rounded-2xl border px-4 py-3 text-sm leading-6" style={{ borderColor: "var(--accent)" }}>
        Educational prototype only. This is not a medical device, not a diagnosis, and not a replacement for a clinician or emergency services. The trained models are not included. The text below is the if/else logic from decision_engine.py.
      </p>
      <form className="panel mt-4 grid gap-3 p-4">
        <label className="text-sm">
          Risk label
          <select className="field mt-1" value={risk} onChange={(event) => setRisk(event.target.value)}>
            <option value="low">low</option>
            <option value="medium">medium</option>
            <option value="high">high</option>
          </select>
        </label>
        <label className="text-sm">
          Trend severity
          <select className="field mt-1" value={trend} onChange={(event) => setTrend(event.target.value)}>
            <option value="stable">stable</option>
            <option value="warning">warning</option>
            <option value="emergency">emergency</option>
          </select>
        </label>
        <label className="text-sm">
          Symptom confidence (0 to 1, optional)
          <input className="field mt-1" value={confidence} onChange={(event) => setConfidence(event.target.value)} />
        </label>
        <label className="text-sm">
          Alert note
          <input className="field mt-1" value={note} placeholder="Leave empty for the stable message" onChange={(event) => setNote(event.target.value)} />
        </label>
      </form>
      <section className="panel mt-4 p-5">
        <p className="muted text-xs uppercase tracking-wide">Action</p>
        <p className="mt-2 text-xl font-semibold">{action}</p>
        <p className="muted mt-3 text-sm leading-6">{guidance}</p>
      </section>
      <Link className="btn btn-secondary mt-4" to="/projects/carebot-triage">
        Case study
      </Link>
    </main>
  );
}
