import { usePortfolio } from "../context/PortfolioContext";
import { SectionHeading } from "../components/SectionHeading";

export function Overview() {
  const { data } = usePortfolio();
  const section = data.appearance.sections.find((s) => s.id === "about");
  const { profile, learningFocus } = data;

  const cards = [
    {
      label: "Education",
      value: profile.degree,
      detail: `${profile.college} · Expected graduation ${profile.graduation}`,
    },
    {
      label: "Primary focus",
      value: "Data Analytics & BI",
      detail: profile.careerGoals,
    },
    {
      label: "Core tools",
      value: "Python · SQL · Power BI",
      detail: "Supported by coursework, public GitHub repositories, and practical dashboards.",
    },
    {
      label: "Learning now",
      value: learningFocus[0] ?? "Applied data analytics",
      detail: learningFocus.slice(1).join(" · ") || "Continuously building verified projects.",
    },
  ];

  return (
    <section id="about" className="mx-auto max-w-6xl scroll-mt-24 px-4 py-16">
      <SectionHeading
        kicker={section?.kicker ?? "About"}
        title={section?.heading ?? "From raw tables to clear, practical decisions."}
        text={profile.about}
      />
      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        {cards.map((card) => (
          <article key={card.label} className="panel p-5 transition duration-200 hover:-translate-y-0.5">
            <p className="kicker">{card.label}</p>
            <h3 className="mt-2 text-lg font-semibold">{card.value}</h3>
            <p className="muted mt-2 text-sm leading-6">{card.detail}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
