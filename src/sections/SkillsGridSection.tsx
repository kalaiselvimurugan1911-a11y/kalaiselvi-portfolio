import { usePortfolio } from "../context/PortfolioContext";
import { SectionHeading } from "../components/SectionHeading";

export function SkillsGridSection() {
  const { data } = usePortfolio();
  const section = data.appearance.sections.find((s) => s.id === "skills");

  return (
    <section id="skills" className="mx-auto max-w-6xl scroll-mt-24 px-4 py-16">
      <SectionHeading
        kicker={section?.kicker ?? "Skills"}
        title={section?.heading ?? "Skills backed by coursework and repositories."}
        text={
          section?.intro ??
          "Organized by domain. Edit skill names, categories, and levels anytime from the Admin Dashboard."
        }
      />
      {data.skills.length === 0 ? (
        <p className="panel muted mt-8 p-6 text-sm">
          No skill categories added yet. Add skills from the Admin Dashboard.
        </p>
      ) : (
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          {data.skills.map((group) => (
            <article key={group.id} className="panel flex flex-col p-6">
              <h3 className="text-xl font-semibold">{group.title}</h3>
              {group.note ? <p className="muted mt-1 text-sm leading-6">{group.note}</p> : null}
              <ul className="mt-4 space-y-3">
                {group.items.map((item) => (
                  <li
                    key={item.id}
                    className="rounded-xl border p-3.5"
                    style={{ borderColor: "var(--line)", background: "var(--bg)" }}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-medium">{item.name}</span>
                      {item.level ? (
                        <span className="badge" style={{ color: "var(--sky)" }}>
                          {item.level}
                        </span>
                      ) : null}
                    </div>
                    {item.detail ? (
                      <p className="muted mt-1.5 text-sm leading-6">{item.detail}</p>
                    ) : null}
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
