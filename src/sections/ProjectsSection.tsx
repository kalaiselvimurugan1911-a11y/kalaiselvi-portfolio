import { useEffect, useMemo, useState } from "react";
import { ArrowUpRight, BookOpen, RefreshCw, Search, Star } from "lucide-react";
import { categories } from "../data/projects";
import { usePortfolio } from "../context/PortfolioContext";
import { loadGithubRepos, loadRepoReadmeSummary, type GithubReposResult } from "../lib/github";
import type { GithubRepo } from "../types";
import { ProjectCard } from "../components/ProjectCard";
import { SectionHeading } from "../components/SectionHeading";
import { Github } from "../components/BrandIcons";

const REPO_PAGE_SIZE = 6;

export function ProjectsSection() {
  const { data } = usePortfolio();
  const section = data.appearance.sections.find((s) => s.id === "projects");

  const [category, setCategory] = useState<(typeof categories)[number]>("All Projects");
  const [query, setQuery] = useState("");
  const [repoState, setRepoState] = useState<"loading" | "ready" | "error">("loading");
  const [repoResult, setRepoResult] = useState<GithubReposResult | null>(null);
  const [languageFilter, setLanguageFilter] = useState<string>("All");
  const [repoQuery, setRepoQuery] = useState("");
  const [visibleCount, setVisibleCount] = useState(REPO_PAGE_SIZE);
  const [refreshing, setRefreshing] = useState(false);
  const [readmePreviews, setReadmePreviews] = useState<Record<string, string | "loading" | "none">>({});

  async function fetchRepos(force = false) {
    if (force) setRefreshing(true);
    else setRepoState("loading");
    try {
      const result = await loadGithubRepos(data.profile.githubLogin, force);
      setRepoResult(result);
      setRepoState(result.error && result.repos.length === 0 ? "error" : "ready");
    } catch {
      setRepoState("error");
    } finally {
      setRefreshing(false);
    }
  }

  useEffect(() => {
    fetchRepos(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data.profile.githubLogin]);

  const visibleProjects = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return data.projects.filter((project) => {
      if (project.hidden) return false;
      const categoryMatch = category === "All Projects" || project.categories.includes(category);
      if (!categoryMatch) return false;
      if (!needle) return true;
      const haystack = `${project.name} ${project.summary} ${project.technologies.join(" ")}`.toLowerCase();
      return haystack.includes(needle);
    });
  }, [data.projects, category, query]);

  const featured = visibleProjects.find((project) => project.featured) ?? visibleProjects[0];
  const rest = visibleProjects.filter((project) => project !== featured);

  const allLanguages = useMemo(() => {
    const set = new Set<string>();
    (repoResult?.repos ?? []).forEach((repo) => {
      if (!data.hiddenGithubRepos.includes(repo.name)) {
        set.add(repo.language ?? "Other");
      }
    });
    return ["All", ...Array.from(set).sort((a, b) => a.localeCompare(b))];
  }, [repoResult, data.hiddenGithubRepos]);

  const filteredRepos = useMemo(() => {
    const needle = repoQuery.trim().toLowerCase();
    return (repoResult?.repos ?? []).filter((repo) => {
      if (data.hiddenGithubRepos.includes(repo.name)) return false;
      const lang = repo.language ?? "Other";
      if (languageFilter !== "All" && lang !== languageFilter) return false;
      if (!needle) return true;
      const haystack = `${repo.name} ${repo.description ?? ""} ${lang} ${(repo.topics ?? []).join(" ")}`.toLowerCase();
      return haystack.includes(needle);
    });
  }, [repoResult, data.hiddenGithubRepos, languageFilter, repoQuery]);

  const shownRepos = filteredRepos.slice(0, visibleCount);

  async function toggleReadme(repo: GithubRepo) {
    if (readmePreviews[repo.full_name]) return;
    setReadmePreviews((prev) => ({ ...prev, [repo.full_name]: "loading" }));
    const summary = await loadRepoReadmeSummary(repo.full_name);
    setReadmePreviews((prev) => ({ ...prev, [repo.full_name]: summary ?? "none" }));
  }

  return (
    <section id="projects" className="mx-auto max-w-6xl scroll-mt-24 px-4 py-16">
      <SectionHeading
        kicker={section?.kicker ?? "Projects"}
        title={section?.heading ?? "Featured work and live GitHub repositories."}
        text={
          section?.intro ??
          "Curated projects sit alongside automatically discovered public GitHub repositories. Demo buttons only appear when a real working demo exists."
        }
      />

      {/* Part 1: Manually Managed Featured & Curated Projects */}
      <div className="mt-8">
        <div className="flex flex-col gap-3">
          <label className="sr-only" htmlFor="project-search">
            Search curated projects
          </label>
          <div className="relative max-w-md">
            <Search size={16} className="muted pointer-events-none absolute left-3.5 top-3.5" />
            <input
              id="project-search"
              className="field pl-10"
              placeholder="Search featured projects by name or technology"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </div>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Project categories">
            {categories.map((item) => (
              <button
                key={item}
                className="chip"
                type="button"
                data-active={category === item}
                onClick={() => setCategory(item)}
              >
                {item}
              </button>
            ))}
          </div>
        </div>

        {visibleProjects.length === 0 ? (
          <p className="panel muted mt-6 p-6 text-sm">
            No curated projects match that search. Clear the filter or choose All Projects.
          </p>
        ) : (
          <div className="mt-6 grid gap-4">
            {featured ? <ProjectCard project={featured} featured /> : null}
            <div className="grid gap-4 md:grid-cols-2">
              {rest.map((project) => (
                <ProjectCard key={project.slug} project={project} />
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Part 2: Automatic GitHub Repository Discovery */}
      <div className="mt-16 border-t pt-12" style={{ borderColor: "var(--line)" }}>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="kicker">Automatic GitHub Discovery</p>
            <h3 className="mt-2 text-2xl font-semibold tracking-tight">
              Public repositories from @{data.profile.githubLogin}
            </h3>
            <p className="muted mt-1 text-sm">
              Fetched dynamically via the GitHub REST API and sorted by recently updated.
              {repoResult?.source === "cache"
                ? ` (Cached ${new Date(repoResult.fetchedAt).toLocaleTimeString()})`
                : repoResult?.source === "live"
                  ? " (Live response)"
                  : ""}
            </p>
          </div>
          <button
            type="button"
            className="btn btn-secondary"
            disabled={refreshing || repoState === "loading"}
            onClick={() => fetchRepos(true)}
          >
            <RefreshCw size={15} className={refreshing ? "animate-spin" : ""} />
            {refreshing ? "Refreshing…" : "Refresh GitHub Projects"}
          </button>
        </div>

        {repoResult?.error ? (
          <div
            role="status"
            className="mt-5 rounded-xl border px-4 py-3 text-sm"
            style={{
              borderColor: "var(--accent)",
              background: "color-mix(in srgb, var(--accent) 10%, transparent)",
            }}
          >
            {repoResult.error}
          </div>
        ) : null}

        <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full max-w-sm">
            <Search size={16} className="muted pointer-events-none absolute left-3.5 top-3.5" />
            <input
              aria-label="Search GitHub repositories"
              className="field pl-10"
              placeholder="Filter repositories…"
              value={repoQuery}
              onChange={(e) => {
                setRepoQuery(e.target.value);
                setVisibleCount(REPO_PAGE_SIZE);
              }}
            />
          </div>
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Repository language filters">
            {allLanguages.map((lang) => (
              <button
                key={lang}
                type="button"
                className="chip"
                data-active={languageFilter === lang}
                onClick={() => {
                  setLanguageFilter(lang);
                  setVisibleCount(REPO_PAGE_SIZE);
                }}
              >
                {lang}
              </button>
            ))}
          </div>
        </div>

        {repoState === "loading" ? (
          <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((idx) => (
              <div key={idx} className="panel h-44 animate-pulse p-5" />
            ))}
          </div>
        ) : repoState === "error" ? (
          <p className="panel muted mt-6 p-6 text-sm">
            Could not load public repositories from GitHub right now. Try clicking Refresh GitHub Projects or visit{" "}
            <a className="underline" href={data.profile.github} target="_blank" rel="noreferrer">
              GitHub directly
            </a>
            .
          </p>
        ) : filteredRepos.length === 0 ? (
          <p className="panel muted mt-6 p-6 text-sm">
            No public repositories match that filter.
          </p>
        ) : (
          <>
            <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {shownRepos.map((repo) => {
                const isFeatured = data.featuredGithubRepos.includes(repo.name);
                const preview = readmePreviews[repo.full_name];
                return (
                  <article key={repo.id} className="panel flex h-full flex-col p-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="badge" style={{ color: "var(--sky)" }}>
                        {repo.language ?? "Repository"}
                      </span>
                      {isFeatured ? (
                        <span
                          className="badge inline-flex items-center gap-1"
                          style={{ color: "var(--accent)" }}
                        >
                          <Star size={11} /> Featured
                        </span>
                      ) : (
                        <span className="muted text-xs">
                          Updated {new Date(repo.pushed_at || repo.updated_at).toLocaleDateString()}
                        </span>
                      )}
                    </div>

                    <h4 className="mt-3 break-words text-base font-semibold">{repo.name}</h4>
                    <p className="muted mt-2 flex-1 text-sm leading-6">
                      {repo.description || "No description provided on GitHub yet."}
                    </p>

                    {repo.topics && repo.topics.length > 0 ? (
                      <ul className="mt-3 flex flex-wrap gap-1.5">
                        {repo.topics.slice(0, 4).map((topic) => (
                          <li
                            key={topic}
                            className="rounded-full px-2 py-0.5 text-[11px]"
                            style={{ background: "var(--bg)", color: "var(--muted)" }}
                          >
                            {topic}
                          </li>
                        ))}
                      </ul>
                    ) : null}

                    {preview && preview !== "loading" && preview !== "none" ? (
                      <p
                        className="muted mt-3 rounded-lg border p-2.5 text-xs leading-5"
                        style={{ borderColor: "var(--line)", background: "var(--bg)" }}
                      >
                        {preview}…
                      </p>
                    ) : preview === "none" ? (
                      <p className="muted mt-3 text-xs">No README preview available.</p>
                    ) : null}

                    <div className="mt-4 flex flex-wrap gap-2">
                      <a
                        className="btn btn-secondary min-h-9 px-3 text-xs"
                        href={repo.html_url}
                        target="_blank"
                        rel="noreferrer"
                      >
                        <Github size={14} /> GitHub
                        <ArrowUpRight size={13} />
                      </a>
                      {repo.homepage && repo.homepage.startsWith("http") ? (
                        <a
                          className="btn btn-ghost min-h-9 px-3 text-xs"
                          href={repo.homepage}
                          target="_blank"
                          rel="noreferrer"
                        >
                          Live Demo
                          <ArrowUpRight size={13} />
                        </a>
                      ) : null}
                      {!preview ? (
                        <button
                          type="button"
                          className="btn btn-ghost min-h-9 px-3 text-xs"
                          onClick={() => toggleReadme(repo)}
                        >
                          <BookOpen size={13} /> README
                        </button>
                      ) : preview === "loading" ? (
                        <span className="muted self-center text-xs">Loading README…</span>
                      ) : null}
                    </div>
                  </article>
                );
              })}
            </div>

            {visibleCount < filteredRepos.length ? (
              <div className="mt-6 flex justify-center">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setVisibleCount((c) => c + REPO_PAGE_SIZE)}
                >
                  Load more repositories ({filteredRepos.length - visibleCount} remaining)
                </button>
              </div>
            ) : null}
          </>
        )}
      </div>
    </section>
  );
}
