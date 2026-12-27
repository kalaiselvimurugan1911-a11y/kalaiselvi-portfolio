import { Link } from "react-router-dom";
import { ArrowUp, Settings } from "lucide-react";
import { Github, Linkedin } from "./BrandIcons";
import { usePortfolio } from "../context/PortfolioContext";

export function Footer() {
  const { data } = usePortfolio();
  const { profile, appearance } = data;
  const visibleSections = appearance.sections.filter((s) => s.visible);

  return (
    <footer className="border-t" style={{ borderColor: "var(--line)" }}>
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="font-semibold">{profile.name}</p>
          <p className="muted text-sm">
            {profile.degree} · {profile.college} · © {new Date().getFullYear()}
          </p>
        </div>

        <nav className="flex flex-wrap gap-3 text-sm" aria-label="Footer quick links">
          {visibleSections.map((sec) => (
            <button
              key={sec.id}
              type="button"
              className="muted cursor-pointer bg-transparent hover:text-[var(--text)]"
              onClick={() =>
                document.getElementById(sec.id)?.scrollIntoView({ behavior: "smooth", block: "start" })
              }
            >
              {sec.label}
            </button>
          ))}
          <Link to="/admin" className="muted inline-flex items-center gap-1 hover:text-[var(--text)]">
            <Settings size={13} /> Admin
          </Link>
        </nav>

        <div className="flex items-center gap-2">
          <a
            className="btn btn-ghost min-h-10 px-3"
            href={profile.github}
            target="_blank"
            rel="noreferrer"
            aria-label="GitHub"
          >
            <Github size={16} />
          </a>
          <a
            className="btn btn-ghost min-h-10 px-3"
            href={profile.linkedin}
            target="_blank"
            rel="noreferrer"
            aria-label="LinkedIn"
          >
            <Linkedin size={16} />
          </a>
          <button
            className="btn btn-secondary min-h-10"
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          >
            <ArrowUp size={16} aria-hidden="true" />
            Top
          </button>
        </div>
      </div>
    </footer>
  );
}
