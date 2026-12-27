import { usePortfolio } from "../context/PortfolioContext";
import { SectionHeading } from "../components/SectionHeading";

export function ExperienceSection() {
  const { data } = usePortfolio();
  const section = data.appearance.sections.find((s) => s.id === "experience");

  return (
    <section id="experience" className="mx-auto max-w-6xl scroll-mt-24 px-4 py-16">
      <SectionHeading
        kicker={section?.kicker ?? "Experience"}
        title={section?.heading ?? "Verified internships, training, and activities."}
        text={
          section?.intro ??
          "Internships and training are clearly labeled and separated from regular employment."
        }
      />
      <div className="mt-8 grid gap-4 lg:grid-cols-[1.4fr_0.8fr]">
        <div className="grid gap-4">
          {data.experiences.length === 0 ? (
            <p className="panel muted p-6 text-sm">
              No experience entries yet. Add verified internships or training in the Admin Dashboard.
            </p>
          ) : (
            data.experiences.map((item) => (
              <article key={item.id} className="panel p-6">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="badge" style={{ color: "var(--accent)" }}>
                    {item.kind}
                  </span>
                  <span className="kicker">{item.when}</span>
                </div>
                <h3 className="mt-2 text-2xl font-semibold">{item.role}</h3>
                <p className="mt-1">
                  {item.organization}
                  {item.where ? <span className="muted"> · {item.where}</span> : null}
                </p>
                {item.description ? (
                  <p className="muted mt-3 text-sm leading-6">{item.description}</p>
                ) : null}
                {item.points.length > 0 ? (
                  <ul className="muted mt-4 list-disc space-y-2 pl-5 text-sm leading-6">
                    {item.points.map((point, idx) => (
                      <li key={`${item.id}-pt-${idx}`}>{point}</li>
                    ))}
                  </ul>
                ) : null}
              </article>
            ))
          )}
        </div>

        <article className="panel p-6">
          <h3 className="text-lg font-semibold">Activities &amp; Participation</h3>
          {data.activities.length === 0 ? (
            <p className="muted mt-3 text-sm">No activities listed.</p>
          ) : (
            <ul className="muted mt-4 list-disc space-y-2 pl-5 text-sm leading-6">
              {data.activities.map((item, idx) => (
                <li key={`act-${idx}`}>{item}</li>
              ))}
            </ul>
          )}
        </article>
      </div>
    </section>
  );
}
