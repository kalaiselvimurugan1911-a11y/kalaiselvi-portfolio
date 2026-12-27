import { Link } from "react-router-dom";
import { ArrowUpRight, Star } from "lucide-react";
import { Github } from "./BrandIcons";
import type { Project } from "../types";
import { StatusBadge } from "./StatusBadge";

export function ProjectCard({ project, featured = false }: { project: Project; featured?: boolean }) {
  const hasRealExternalDemo = Boolean(project.demoUrl && project.demoUrl.trim().startsWith("http"));

  return (
    <article
      className={`panel flex h-full flex-col overflow-hidden transition duration-200 hover:-translate-y-0.5 ${
        featured ? "md:flex-row" : ""
      }`}
    >
      {project.imageUrl ? (
        <div
          className={
            featured
              ? "aspect-video w-full shrink-0 overflow-hidden md:aspect-auto md:w-72"
              : "aspect-video w-full overflow-hidden"
          }
          style={{ background: "var(--bg-2)" }}
        >
          <img
            src={project.imageUrl}
            alt={project.name}
            className="h-full w-full object-cover"
            loading="lazy"
          />
        </div>
      ) : null}
      <div className={`flex flex-1 flex-col p-5 ${featured ? "md:p-7" : ""}`}>
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge status={project.status} />
          {project.featured ? (
            <span
              className="badge inline-flex items-center gap-1"
              style={{ color: "var(--accent)", borderColor: "color-mix(in srgb, var(--accent) 40%, transparent)" }}
            >
              <Star size={11} /> Featured
            </span>
          ) : null}
          <span className="muted text-xs">{project.category}</span>
        </div>
        <h3 className={`mt-3 font-semibold tracking-tight ${featured ? "text-2xl" : "text-xl"}`}>
          {project.name}
        </h3>
        <p className="muted mt-2 flex-1 text-sm leading-6">{project.summary}</p>
        <ul className="mt-4 flex flex-wrap gap-2">
          {project.technologies.map((tech) => (
            <li
              key={tech}
              className="rounded-full px-2.5 py-1 text-xs"
              style={{ background: "var(--bg)", color: "var(--muted)" }}
            >
              {tech}
            </li>
          ))}
        </ul>
        <div className="mt-5 flex flex-wrap gap-2">
          <Link className="btn btn-primary" to={`/projects/${project.slug}`}>
            View details
          </Link>
          {project.demoPath ? (
            <Link className="btn btn-secondary" to={project.demoPath}>
              {project.demoLabel ?? "Open demo"}
            </Link>
          ) : null}
          {hasRealExternalDemo ? (
            <a
              className="btn btn-secondary"
              href={project.demoUrl}
              target="_blank"
              rel="noreferrer"
            >
              Live Demo
              <ArrowUpRight size={14} aria-hidden="true" />
            </a>
          ) : null}
          {project.repoUrl ? (
            <a className="btn btn-ghost" href={project.repoUrl} target="_blank" rel="noreferrer">
              <Github size={16} aria-hidden="true" />
              GitHub
              <ArrowUpRight size={14} aria-hidden="true" />
            </a>
          ) : null}
        </div>
      </div>
    </article>
  );
}
