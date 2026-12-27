import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { Github } from "./BrandIcons";
import type { Project } from "../types";
import { StatusBadge } from "./StatusBadge";

export function CaseStudyLayout({ project, children }: { project: Project; children?: ReactNode }) {
  return (
    <article className="mx-auto max-w-6xl px-4 py-10">
      <Link className="muted inline-flex items-center gap-2 text-sm" to="/">
        <ArrowLeft size={16} /> Portfolio
      </Link>
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <StatusBadge status={project.status} />
        <span className="muted text-sm">{project.category}</span>
      </div>
      <h1 className="mt-3 max-w-3xl text-4xl font-semibold tracking-tight">{project.name}</h1>
      <p className="muted mt-4 max-w-3xl text-base leading-7">{project.summary}</p>
      <div className="mt-5 flex flex-wrap gap-2">
        {project.demoPath ? (
          <Link className="btn btn-primary" to={project.demoPath}>
            {project.demoLabel ?? "Open demo"}
          </Link>
        ) : null}
        {project.repoUrl ? (
          <a className="btn btn-secondary" href={project.repoUrl} target="_blank" rel="noreferrer">
            <Github size={16} /> Source
          </a>
        ) : null}
      </div>
      <div className="mt-8 grid gap-4 md:grid-cols-2">
        <section className="panel p-5">
          <h2 className="text-lg font-semibold">Problem</h2>
          <p className="muted mt-2 text-sm leading-6">{project.problem}</p>
        </section>
        <section className="panel p-5">
          <h2 className="text-lg font-semibold">Purpose</h2>
          <p className="muted mt-2 text-sm leading-6">{project.purpose}</p>
        </section>
      </div>
      <section className="panel mt-4 p-5">
        <h2 className="text-lg font-semibold">What is actually in the work</h2>
        <ul className="muted mt-3 list-disc space-y-2 pl-5 text-sm leading-6">
          {project.features.map((feature) => (
            <li key={feature}>{feature}</li>
          ))}
        </ul>
        <div className="mt-4 flex flex-wrap gap-2">
          {project.technologies.map((tech) => (
            <span key={tech} className="badge">
              {tech}
            </span>
          ))}
        </div>
      </section>
      {children}
      <section className="panel mt-4 p-5">
        <h2 className="text-lg font-semibold">Limitations</h2>
        <ul className="muted mt-3 list-disc space-y-2 pl-5 text-sm leading-6">
          {project.limitations.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
        <p className="muted mt-4 text-xs leading-5">Inspection note: {project.inspection}</p>
      </section>
    </article>
  );
}
