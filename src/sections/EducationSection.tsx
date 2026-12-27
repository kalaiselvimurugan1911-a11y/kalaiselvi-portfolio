import { usePortfolio } from "../context/PortfolioContext";
import { SectionHeading } from "../components/SectionHeading";

export function EducationSection() {
  const { data } = usePortfolio();

  return (
    <section id="education" className="mx-auto max-w-6xl scroll-mt-24 px-4 py-16">
      <SectionHeading
        kicker="Education"
        title="Academic background."
        text="Manage college, school, and academic details anytime from the Admin Dashboard."
      />
      <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {data.education.map((item) => (
          <article key={item.id} className="panel p-5">
            <p className="kicker">{item.period}</p>
            <h3 className="mt-2 text-lg font-semibold">{item.title}</h3>
            <p className="mt-1 text-sm">{item.school}</p>
            {item.department ? (
              <p className="muted mt-1 text-xs">{item.department}</p>
            ) : null}
            <p className="muted mt-2 text-sm leading-6">{item.detail}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
