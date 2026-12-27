import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Lock, ShieldAlert, ShieldCheck } from "lucide-react";
import { usePortfolio } from "../context/PortfolioContext";
import { usePageTitle } from "../hooks/usePageTitle";

export function AdminLoginPage() {
  usePageTitle("Admin Login");
  const navigate = useNavigate();
  const { auth, supabaseConfigured, loginSupabase, enterLocalDevAdmin } = usePortfolio();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (auth.isAuthenticated) {
      navigate("/admin", { replace: true });
    }
  }, [auth.isAuthenticated, navigate]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    const result = await loginSupabase(email.trim(), password);
    setSubmitting(false);
    if (!result.ok) {
      setError(result.message);
      return;
    }
    navigate("/admin", { replace: true });
  }

  return (
    <section className="mx-auto max-w-lg px-4 py-16">
      <Link to="/" className="muted inline-flex items-center gap-1.5 text-sm hover:text-[var(--text)]">
        <ArrowLeft size={15} /> Back to portfolio
      </Link>

      <div className="panel mt-6 p-7">
        <div className="flex items-center gap-3">
          <div
            className="flex h-11 w-11 items-center justify-center rounded-2xl"
            style={{
              background: "color-mix(in srgb, var(--accent) 16%, transparent)",
              color: "var(--accent)",
            }}
          >
            <Lock size={20} />
          </div>
          <div>
            <p className="kicker">Admin Access</p>
            <h1 className="text-2xl font-semibold">Portfolio Dashboard</h1>
          </div>
        </div>

        {supabaseConfigured ? (
          <>
            <p className="muted mt-4 flex items-center gap-2 text-sm">
              <ShieldCheck size={16} style={{ color: "var(--sky)" }} />
              Connected to Supabase Authentication. Sign in with your admin account.
            </p>
            <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
              <label className="block text-sm">
                <span className="font-medium">Admin Email</span>
                <input
                  required
                  type="email"
                  autoComplete="email"
                  className="field mt-1.5"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                />
              </label>
              <label className="block text-sm">
                <span className="font-medium">Password</span>
                <input
                  required
                  type="password"
                  autoComplete="current-password"
                  className="field mt-1.5"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                />
              </label>
              {error ? (
                <p
                  role="alert"
                  className="rounded-xl border px-3.5 py-2.5 text-sm"
                  style={{
                    borderColor: "var(--accent)",
                    background: "color-mix(in srgb, var(--accent) 12%, transparent)",
                  }}
                >
                  {error}
                </p>
              ) : null}
              <button type="submit" className="btn btn-primary w-full" disabled={submitting}>
                {submitting ? "Signing in…" : "Sign In"}
              </button>
            </form>
          </>
        ) : (
          <div className="mt-5 space-y-4">
            <div
              className="rounded-xl border p-4 text-sm leading-6"
              style={{
                borderColor: "var(--accent)",
                background: "color-mix(in srgb, var(--accent) 10%, transparent)",
              }}
            >
              <p className="flex items-center gap-2 font-semibold">
                <ShieldAlert size={16} style={{ color: "var(--accent)" }} />
                Local Development Mode (No Backend Configured)
              </p>
              <p className="muted mt-2">
                No hardcoded password is stored in this frontend. To enable real production login and
                cloud storage across all devices, configure <code>VITE_SUPABASE_URL</code> and{" "}
                <code>VITE_SUPABASE_ANON_KEY</code> (see <code>.env.example</code> and{" "}
                <code>supabase/schema.sql</code>).
              </p>
            </div>
            <p className="muted text-sm leading-6">
              While testing locally on your laptop, you can open the dashboard in browser-only
              development mode. Edits and uploads are saved inside this browser&apos;s IndexedDB.
            </p>
            <button
              type="button"
              className="btn btn-primary w-full"
              onClick={() => {
                enterLocalDevAdmin();
                navigate("/admin", { replace: true });
              }}
            >
              Open Local Development Dashboard
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
