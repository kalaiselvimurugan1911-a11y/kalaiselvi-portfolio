import { Link, useParams } from "react-router-dom";
import { usePortfolio } from "../context/PortfolioContext";
import { usePageTitle } from "../hooks/usePageTitle";
import { CaseStudyLayout } from "../components/CaseStudyLayout";

export function ProjectPage() {
  const { slug = "" } = useParams();
  const { data } = usePortfolio();
  const project = data.projects.find((item) => item.slug === slug);
  usePageTitle(project?.name ?? "Project");

  if (!project) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        <h1 className="text-3xl font-semibold">Project not found</h1>
        <p className="muted mt-3">That project is not in the portfolio list.</p>
        <Link className="btn btn-primary mt-6" to="/">
          Back home
        </Link>
      </div>
    );
  }

  return <CaseStudyLayout project={project} />;
}
