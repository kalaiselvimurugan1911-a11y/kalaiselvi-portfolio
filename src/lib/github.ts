import type { GithubRepo, GithubUser } from "../types";
import { githubSnapshot } from "../data/githubSnapshot";
import { profile } from "../data/profile";

const USER_CACHE_KEY = "portfolio-github-user-v2";
const REPOS_CACHE_KEY = "portfolio-github-repos-v2";
const README_CACHE_PREFIX = "portfolio-github-readme-v1:";
const CACHE_MS = 1000 * 60 * 30;

interface UserCacheEntry {
  savedAt: number;
  user: GithubUser;
}

interface ReposCacheEntry {
  savedAt: number;
  login: string;
  repos: GithubRepo[];
}

export interface GithubResult {
  user: GithubUser;
  source: "live" | "cache" | "snapshot";
  error?: string;
}

export interface GithubReposResult {
  repos: GithubRepo[];
  source: "live" | "cache" | "empty";
  error?: string;
  rateLimited?: boolean;
  fetchedAt: number;
}

export async function loadGithubUser(login: string = profile.githubLogin, forceRefresh = false): Promise<GithubResult> {
  if (!forceRefresh) {
    const cached = readUserCache();
    if (cached && cached.login.toLowerCase() === login.toLowerCase()) {
      return { user: cached, source: "cache" };
    }
  }

  try {
    const response = await fetch(`https://api.github.com/users/${encodeURIComponent(login)}`, {
      headers: { Accept: "application/vnd.github+json" },
    });
    if (response.status === 403 || response.status === 429) {
      throw new Error("GitHub API rate limit reached. Showing saved snapshot.");
    }
    if (!response.ok) throw new Error(`GitHub responded with status ${response.status}`);
    const data = (await response.json()) as GithubUser;
    const user: GithubUser = {
      login: data.login,
      name: data.name,
      bio: data.bio,
      public_repos: data.public_repos,
      followers: data.followers,
      following: data.following,
      html_url: data.html_url,
      company: data.company,
      location: data.location,
      blog: data.blog,
    };
    writeUserCache(user);
    return { user, source: "live" };
  } catch (err) {
    return {
      user: githubSnapshot,
      source: "snapshot",
      error: err instanceof Error ? err.message : "Could not reach GitHub API.",
    };
  }
}

export async function loadGithubRepos(
  login: string = profile.githubLogin,
  forceRefresh = false,
): Promise<GithubReposResult> {
  if (!forceRefresh) {
    const cached = readReposCache(login);
    if (cached) {
      return {
        repos: cached.repos,
        source: "cache",
        fetchedAt: cached.savedAt,
      };
    }
  }

  try {
    const collected: GithubRepo[] = [];
    let page = 1;
    const perPage = 100;
    const maxPages = 5;

    while (page <= maxPages) {
      const url = `https://api.github.com/users/${encodeURIComponent(
        login,
      )}/repos?sort=updated&direction=desc&per_page=${perPage}&page=${page}&type=public`;
      const response = await fetch(url, {
        headers: { Accept: "application/vnd.github+json" },
      });

      if (response.status === 403 || response.status === 429) {
        const stale = readReposCache(login, true);
        return {
          repos: stale?.repos ?? [],
          source: stale ? "cache" : "empty",
          rateLimited: true,
          fetchedAt: stale?.savedAt ?? Date.now(),
          error:
            "GitHub API rate limit reached (60 requests/hour for unauthenticated requests). Please wait a few minutes and click Refresh.",
        };
      }

      if (!response.ok) {
        throw new Error(`GitHub API responded with status ${response.status}.`);
      }

      const batch = (await response.json()) as GithubRepo[];
      if (!Array.isArray(batch) || batch.length === 0) break;
      collected.push(
        ...batch.map((repo) => ({
          id: repo.id,
          name: repo.name,
          full_name: repo.full_name,
          description: repo.description ?? null,
          html_url: repo.html_url,
          homepage: repo.homepage ?? null,
          language: repo.language ?? null,
          topics: Array.isArray(repo.topics) ? repo.topics : [],
          stargazers_count: repo.stargazers_count ?? 0,
          forks_count: repo.forks_count ?? 0,
          updated_at: repo.updated_at,
          pushed_at: repo.pushed_at ?? repo.updated_at,
          default_branch: repo.default_branch ?? "main",
          fork: Boolean(repo.fork),
          archived: Boolean(repo.archived),
        })),
      );

      if (batch.length < perPage) break;
      page += 1;
    }

    collected.sort(
      (a, b) => new Date(b.pushed_at || b.updated_at).getTime() - new Date(a.pushed_at || a.updated_at).getTime(),
    );

    const savedAt = Date.now();
    writeReposCache(login, collected, savedAt);
    return {
      repos: collected,
      source: "live",
      fetchedAt: savedAt,
    };
  } catch (err) {
    const stale = readReposCache(login, true);
    return {
      repos: stale?.repos ?? [],
      source: stale ? "cache" : "empty",
      fetchedAt: stale?.savedAt ?? Date.now(),
      error: err instanceof Error ? err.message : "Network error while loading GitHub repositories.",
    };
  }
}

export async function loadRepoReadmeSummary(fullName: string): Promise<string | null> {
  const key = `${README_CACHE_PREFIX}${fullName}`;
  try {
    const cached = localStorage.getItem(key);
    if (cached) {
      const parsed = JSON.parse(cached) as { savedAt: number; text: string };
      if (Date.now() - parsed.savedAt < CACHE_MS * 6) return parsed.text;
    }
  } catch {
    /* Ignore cache errors. */
  }

  try {
    const response = await fetch(`https://api.github.com/repos/${fullName}/readme`, {
      headers: { Accept: "application/vnd.github.raw+json" },
    });
    if (!response.ok) return null;
    const raw = await response.text();
    const cleaned = raw
      .replace(/```[\s\S]*?```/g, "")
      .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
      .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
      .replace(/^#+\s*/gm, "")
      .replace(/<[^>]+>/g, "")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 420);
    if (!cleaned) return null;
    try {
      localStorage.setItem(key, JSON.stringify({ savedAt: Date.now(), text: cleaned }));
    } catch {
      /* Ignore. */
    }
    return cleaned;
  } catch {
    return null;
  }
}

function readUserCache(): GithubUser | null {
  try {
    const raw = localStorage.getItem(USER_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as UserCacheEntry;
    if (Date.now() - parsed.savedAt > CACHE_MS) return null;
    return parsed.user;
  } catch {
    return null;
  }
}

function writeUserCache(user: GithubUser) {
  try {
    const entry: UserCacheEntry = { savedAt: Date.now(), user };
    localStorage.setItem(USER_CACHE_KEY, JSON.stringify(entry));
  } catch {
    /* Ignore. */
  }
}

function readReposCache(login: string, allowStale = false): ReposCacheEntry | null {
  try {
    const raw = localStorage.getItem(REPOS_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as ReposCacheEntry;
    if (parsed.login.toLowerCase() !== login.toLowerCase()) return null;
    if (!allowStale && Date.now() - parsed.savedAt > CACHE_MS) return null;
    return parsed;
  } catch {
    return null;
  }
}

function writeReposCache(login: string, repos: GithubRepo[], savedAt: number) {
  try {
    const entry: ReposCacheEntry = { savedAt, login, repos };
    localStorage.setItem(REPOS_CACHE_KEY, JSON.stringify(entry));
  } catch {
    /* Ignore. */
  }
}
