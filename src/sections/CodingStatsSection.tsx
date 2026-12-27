import { useEffect, useState } from "react";
import { Award, ExternalLink, RefreshCw } from "lucide-react";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { usePortfolio } from "../context/PortfolioContext";
import { SectionHeading } from "../components/SectionHeading";

interface LeetCodeStats {
  totalSolved: number;
  easySolved: number;
  mediumSolved: number;
  hardSolved: number;
  totalQuestions?: number;
}

const LEETCODE_CACHE_KEY = "kalaiselvi_leetcode_stats_v1";
const CACHE_MS = 1000 * 60 * 30;

function extractUsername(url: string, fallback: string): string {
  try {
    const cleaned = url.trim().replace(/\/+$/, "");
    const parts = cleaned.split("/").filter(Boolean);
    return parts[parts.length - 1] || fallback;
  } catch {
    return fallback;
  }
}

async function fetchLeetCodeStats(username: string, force = false): Promise<{
  stats: LeetCodeStats | null;
  source: "live" | "cache" | "error";
  error?: string;
}> {
  if (!force) {
    try {
      const raw = localStorage.getItem(LEETCODE_CACHE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as { savedAt: number; username: string; stats: LeetCodeStats };
        if (parsed.username === username && Date.now() - parsed.savedAt < CACHE_MS) {
          return { stats: parsed.stats, source: "cache" };
        }
      }
    } catch {
      /* Ignore cache error. */
    }
  }

  const endpoints = [
    `https://leetcode-stats-api.herokuapp.com/${encodeURIComponent(username)}`,
    `https://alfa-leetcode-api.onrender.com/${encodeURIComponent(username)}/solved`,
  ];

  for (const endpoint of endpoints) {
    try {
      const res = await fetch(endpoint);
      if (!res.ok) continue;
      const json = (await res.json()) as Record<string, unknown>;
      const easy = Number(json.easySolved ?? 0);
      const medium = Number(json.mediumSolved ?? 0);
      const hard = Number(json.hardSolved ?? 0);
      const total = Number(json.totalSolved ?? json.solvedProblem ?? easy + medium + hard);
      if (!Number.isFinite(total)) continue;
      const stats: LeetCodeStats = {
        totalSolved: total,
        easySolved: Number.isFinite(easy) ? easy : 0,
        mediumSolved: Number.isFinite(medium) ? medium : 0,
        hardSolved: Number.isFinite(hard) ? hard : 0,
        totalQuestions: Number(json.totalQuestions ?? 0) || undefined,
      };
      try {
        localStorage.setItem(LEETCODE_CACHE_KEY, JSON.stringify({ savedAt: Date.now(), username, stats }));
      } catch {
        /* Ignore storage error. */
      }
      return { stats, source: "live" };
    } catch {
      /* Try next endpoint. */
    }
  }

  return {
    stats: null,
    source: "error",
    error: "Live LeetCode stats API is temporarily unreachable. Visit the profile link directly or try Refresh.",
  };
}

// Verified from the user's logged-in HackerRank SQL badge screenshot (27 Dec 2026).
const HACKERRANK_SQL_POINTS = 210;
const HACKERRANK_NEXT_STAR_REMAINING = 90;

export function CodingStatsSection() {
  const { data } = usePortfolio();
  const leetcodeLink =
    data.profile.socialLinks.find((s) => s.label.toLowerCase().includes("leetcode"))?.url ??
    "https://leetcode.com/u/kalaiselvi2005975";
  const hackerrankLink =
    data.profile.socialLinks.find((s) => s.label.toLowerCase().includes("hackerrank"))?.url ??
    "https://hackerrank.com/profile/kalaiselvim";

  const leetcodeUser = extractUsername(leetcodeLink, "kalaiselvi2005975");

  const [lcState, setLcState] = useState<"loading" | "ready" | "error">("loading");
  const [lcStats, setLcStats] = useState<LeetCodeStats | null>(null);
  const [lcSource, setLcSource] = useState<"live" | "cache" | "error">("live");
  const [lcError, setLcError] = useState<string>("");
  const [refreshing, setRefreshing] = useState(false);

  async function load(force = false) {
    if (force) setRefreshing(true);
    else setLcState("loading");
    const result = await fetchLeetCodeStats(leetcodeUser, force);
    setLcStats(result.stats);
    setLcSource(result.source);
    setLcError(result.error ?? "");
    setLcState(result.stats ? "ready" : "error");
    setRefreshing(false);
  }

  useEffect(() => {
    load(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [leetcodeUser]);

  const hrChartData = [
    { name: "SQL Points Earned", value: HACKERRANK_SQL_POINTS, color: "#f04452" },
    { name: "To Next Star", value: HACKERRANK_NEXT_STAR_REMAINING, color: "#2b3b55" },
  ];

  const lcChartData = lcStats
    ? [
        { name: "Easy", value: lcStats.easySolved, color: "#22c55e" },
        { name: "Medium", value: lcStats.mediumSolved, color: "#f59e0b" },
        { name: "Hard", value: lcStats.hardSolved, color: "#f04452" },
      ].filter((d) => d.value > 0)
    : [];

  return (
    <section id="coding-progress" className="mx-auto max-w-6xl scroll-mt-24 px-4 py-16">
      <SectionHeading
        kicker="Coding Progress"
        title="LeetCode & HackerRank at a glance."
        text="LeetCode counts are fetched live when the public stats API responds. HackerRank points reflect the verified SQL Bronze badge from my profile screenshot."
      />

      <div className="mt-8 grid gap-4 md:grid-cols-2">
        {/* HackerRank Card */}
        <article className="panel flex flex-col p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="kicker">HackerRank · Verified Badge</p>
              <h3 className="mt-1 text-xl font-semibold">SQL — Bronze (★★)</h3>
            </div>
            <a className="btn btn-secondary min-h-9 px-3 text-xs" href={hackerrankLink} target="_blank" rel="noreferrer">
              <ExternalLink size={13} /> Open HackerRank
            </a>
          </div>

          <div className="mt-4 h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={hrChartData}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={56}
                  outerRadius={84}
                  paddingAngle={3}
                  stroke="none"
                >
                  {hrChartData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    background: "var(--card)",
                    border: "1px solid var(--line)",
                    borderRadius: 12,
                    color: "var(--text)",
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-2 grid grid-cols-2 gap-3 text-sm">
            <div className="rounded-xl border p-3" style={{ borderColor: "var(--line)", background: "var(--bg)" }}>
              <p className="muted text-xs">Points Earned</p>
              <p className="mt-0.5 text-lg font-semibold" style={{ color: "var(--accent)" }}>
                {HACKERRANK_SQL_POINTS}
              </p>
            </div>
            <div className="rounded-xl border p-3" style={{ borderColor: "var(--line)", background: "var(--bg)" }}>
              <p className="muted text-xs">To Next Star</p>
              <p className="mt-0.5 text-lg font-semibold">{HACKERRANK_NEXT_STAR_REMAINING}</p>
            </div>
          </div>

          <p className="muted mt-3 flex items-center gap-1.5 text-xs">
            <Award size={13} style={{ color: "var(--accent)" }} />
            HackerRank shows points only when logged in, so this reflects my verified badge (210 / 300 pts toward 3★).
          </p>
        </article>

        {/* LeetCode Card */}
        <article className="panel flex flex-col p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="kicker">LeetCode · Live Stats</p>
              <h3 className="mt-1 text-xl font-semibold">@{leetcodeUser}</h3>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                className="btn btn-ghost min-h-9 px-3 text-xs"
                disabled={refreshing || lcState === "loading"}
                onClick={() => load(true)}
                aria-label="Refresh LeetCode stats"
              >
                <RefreshCw size={13} className={refreshing ? "animate-spin" : ""} /> Refresh
              </button>
              <a className="btn btn-secondary min-h-9 px-3 text-xs" href={leetcodeLink} target="_blank" rel="noreferrer">
                <ExternalLink size={13} /> Open
              </a>
            </div>
          </div>

          {lcState === "loading" ? (
            <div className="flex h-56 items-center justify-center">
              <p className="muted text-sm">Loading live LeetCode progress…</p>
            </div>
          ) : lcState === "error" || !lcStats ? (
            <div className="flex h-56 flex-col items-center justify-center text-center">
              <p className="muted max-w-xs text-sm">{lcError}</p>
            </div>
          ) : lcStats.totalSolved === 0 ? (
            <div className="flex h-56 flex-col items-center justify-center text-center">
              <p className="text-3xl font-semibold">0</p>
              <p className="muted mt-2 max-w-xs text-sm">
                Connected live! No solved problems recorded publicly on @{leetcodeUser} yet.
              </p>
            </div>
          ) : (
            <div className="mt-4 h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={lcChartData}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={56}
                    outerRadius={84}
                    paddingAngle={3}
                    stroke="none"
                  >
                    {lcChartData.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      background: "var(--card)",
                      border: "1px solid var(--line)",
                      borderRadius: 12,
                      color: "var(--text)",
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}

          {lcStats ? (
            <div className="mt-2 grid grid-cols-4 gap-2 text-center text-xs">
              <div className="rounded-xl border p-2.5" style={{ borderColor: "var(--line)", background: "var(--bg)" }}>
                <p className="muted">Total</p>
                <p className="mt-0.5 text-base font-semibold">{lcStats.totalSolved}</p>
              </div>
              <div className="rounded-xl border p-2.5" style={{ borderColor: "var(--line)", background: "var(--bg)" }}>
                <p className="muted">Easy</p>
                <p className="mt-0.5 text-base font-semibold" style={{ color: "#22c55e" }}>
                  {lcStats.easySolved}
                </p>
              </div>
              <div className="rounded-xl border p-2.5" style={{ borderColor: "var(--line)", background: "var(--bg)" }}>
                <p className="muted">Med</p>
                <p className="mt-0.5 text-base font-semibold" style={{ color: "#f59e0b" }}>
                  {lcStats.mediumSolved}
                </p>
              </div>
              <div className="rounded-xl border p-2.5" style={{ borderColor: "var(--line)", background: "var(--bg)" }}>
                <p className="muted">Hard</p>
                <p className="mt-0.5 text-base font-semibold" style={{ color: "#f04452" }}>
                  {lcStats.hardSolved}
                </p>
              </div>
            </div>
          ) : null}

          <p className="muted mt-3 text-xs">
            {lcState === "ready"
              ? lcSource === "live"
                ? "Live from public LeetCode stats API."
                : "Cached in this browser for 30 minutes."
              : "Third-party public API fallback active."}
          </p>
        </article>
      </div>
    </section>
  );
}
