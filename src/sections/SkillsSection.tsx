import { skillGroups } from "../data/skills";
import { SectionHeading } from "../components/SectionHeading";

export function SkillsSection() {
  return (
    <section id="skills" className="mx-auto max-w-6xl scroll-mt-24 px-4 py-16">
      <SectionHeading
        kicker="Skills"
        title="Grouped by where the evidence sits."
        text="No percentages. A skill is listed when the resume or a repository supports it, and the note says which."
      />
      <div className="mt-8 grid gap-4 lg:grid-cols-2">
        {skillGroups.map((group) => (
          <article key={group.title} className="panel p-5">
            <h3 className="text-lg font-semibold">{group.title}</h3>
            <p className="muted mt-2 text-sm leading-6">{group.note}</p>
            <ul className="mt-4 space-y-3">
              {group.items.map((item) => (
                <li key={item.name}>
                  <p className="text-sm font-semibold">{item.name}</p>
                  <p className="muted text-sm leading-6">{item.detail}</p>
                </li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </section>
  );
}
