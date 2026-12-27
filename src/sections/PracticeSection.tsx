import { Link } from "react-router-dom";
import { practiceLabs } from "../data/practiceLabs";
import { SectionHeading } from "../components/SectionHeading";

export function PracticeSection() {
  return (
    <section id="practice" className="mx-auto max-w-6xl scroll-mt-24 px-4 pb-16">
      <SectionHeading
        kicker="Practice lab"
        title="Sample dashboards, kept separate from finished work."
        text="These three views use invented rows so I can show filters and charts. They are not the Power BI files and not client outcomes."
      />
      <div className="mt-6 grid gap-4 md:grid-cols-3">
        {practiceLabs.map((lab) => (
          <article key={lab.slug} className="panel border-dashed p-5">
            <p className="kicker">Sample</p>
            <h3 className="mt-2 text-lg font-semibold">{lab.title}</h3>
            <p className="muted mt-2 text-sm leading-6">{lab.description}</p>
            <Link className="btn btn-secondary mt-4" to={`/practice/${lab.slug}`}>
              Open sample
            </Link>
          </article>
        ))}
      </div>
    </section>
  );
}
