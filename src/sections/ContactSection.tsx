import { useEffect, useState, type FormEvent } from "react";
import { Check, Copy, ExternalLink, Mail, Send } from "lucide-react";
import { Github, Linkedin } from "../components/BrandIcons";
import { githubSnapshotNote } from "../data/githubSnapshot";
import { usePortfolio } from "../context/PortfolioContext";
import { SectionHeading } from "../components/SectionHeading";
import { loadGithubUser, type GithubResult } from "../lib/github";

export function ContactSection() {
  const { data } = usePortfolio();
  const { profile } = data;
  const section = data.appearance.sections.find((s) => s.id === "contact");

  const [copied, setCopied] = useState<"email" | "github" | "linkedin" | null>(null);
  const [github, setGithub] = useState<GithubResult | null>(null);
  const [githubState, setGithubState] = useState<"loading" | "ready" | "error">("loading");

  const [senderName, setSenderName] = useState("");
  const [senderEmail, setSenderEmail] = useState("");
  const [message, setMessage] = useState("");
  const [formStatus, setFormStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [formFeedback, setFormFeedback] = useState("");

  useEffect(() => {
    let active = true;
    loadGithubUser(profile.githubLogin)
      .then((result) => {
        if (!active) return;
        setGithub(result);
        setGithubState("ready");
      })
      .catch(() => {
        if (active) setGithubState("error");
      });
    return () => {
      active = false;
    };
  }, [profile.githubLogin]);

  async function copyText(kind: "email" | "github" | "linkedin", value: string) {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(kind);
      window.setTimeout(() => setCopied(null), 1800);
    } catch {
      if (kind === "email") window.location.href = `mailto:${value}`;
    }
  }

  async function handleFormSubmit(e: FormEvent) {
    e.preventDefault();
    if (!profile.contactFormEndpoint.trim()) return;
    setFormStatus("sending");
    setFormFeedback("");
    try {
      const response = await fetch(profile.contactFormEndpoint.trim(), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          name: senderName.trim(),
          email: senderEmail.trim(),
          message: message.trim(),
        }),
      });
      if (!response.ok) {
        throw new Error(`Delivery endpoint responded with status ${response.status}.`);
      }
      setFormStatus("sent");
      setFormFeedback("Thank you! Your message was submitted successfully.");
      setSenderName("");
      setSenderEmail("");
      setMessage("");
    } catch (err) {
      setFormStatus("error");
      setFormFeedback(
        err instanceof Error
          ? err.message
          : "Could not send message. Please email directly instead.",
      );
    }
  }

  return (
    <section id="contact" className="mx-auto max-w-6xl scroll-mt-24 px-4 py-16">
      <SectionHeading
        kicker={section?.kicker ?? "Contact"}
        title={section?.heading ?? "Open to data analytics and BI opportunities."}
        text={
          section?.intro ??
          "Email is the most direct way to reach me. Connect on GitHub and LinkedIn to see my latest work."
        }
      />

      <div className="mt-8 grid gap-4 lg:grid-cols-[0.95fr_1.05fr]">
        <div className="grid gap-4">
          <article className="panel p-6">
            <h3 className="text-lg font-semibold">Direct Contact</h3>
            <div className="mt-4 flex flex-wrap gap-2">
              <a className="btn btn-primary" href={`mailto:${profile.email}`}>
                <Mail size={16} />
                {profile.email}
              </a>
              <button className="btn btn-secondary" type="button" onClick={() => copyText("email", profile.email)}>
                {copied === "email" ? <Check size={16} /> : <Copy size={16} />}
                {copied === "email" ? "Copied" : "Copy email"}
              </button>
            </div>

            <p className="muted mt-5 text-xs font-medium uppercase tracking-wider">Coding &amp; Social Profiles</p>
            <div className="mt-2.5 flex flex-wrap gap-2">
              <a className="btn btn-ghost min-h-9 px-3 text-sm" href={profile.github} target="_blank" rel="noreferrer">
                <Github size={16} /> GitHub
              </a>
              <a className="btn btn-ghost min-h-9 px-3 text-sm" href={profile.linkedin} target="_blank" rel="noreferrer">
                <Linkedin size={16} /> LinkedIn
              </a>
              {profile.socialLinks.map((social) =>
                social.url ? (
                  <a
                    key={social.id}
                    className="btn btn-ghost min-h-9 px-3 text-sm"
                    href={social.url}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <ExternalLink size={14} /> {social.label}
                  </a>
                ) : null,
              )}
            </div>
          </article>

          <article className="panel p-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="kicker">GitHub Profile</p>
                <h3 className="mt-1 text-xl font-semibold">@{profile.githubLogin}</h3>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  className="btn btn-ghost min-h-9 px-3 text-xs"
                  onClick={() => copyText("github", profile.github)}
                >
                  {copied === "github" ? <Check size={14} /> : <Copy size={14} />}
                  {copied === "github" ? "Copied" : "Copy link"}
                </button>
                <a className="btn btn-secondary min-h-9 px-3 text-xs" href={profile.github} target="_blank" rel="noreferrer">
                  Open profile
                </a>
              </div>
            </div>
            {githubState === "loading" ? (
              <p className="muted mt-4 text-sm">Loading public profile…</p>
            ) : null}
            {githubState === "error" ? (
              <p className="muted mt-4 text-sm">GitHub could not be reached right now.</p>
            ) : null}
            {github ? (
              <>
                <p className="muted mt-3 text-sm leading-6">{github.user.bio}</p>
                <dl className="mt-4 grid grid-cols-3 gap-3 text-sm">
                  <div>
                    <dt className="muted">Public repos</dt>
                    <dd className="text-lg font-semibold">{github.user.public_repos}</dd>
                  </div>
                  <div>
                    <dt className="muted">Followers</dt>
                    <dd className="text-lg font-semibold">{github.user.followers}</dd>
                  </div>
                  <div>
                    <dt className="muted">Following</dt>
                    <dd className="text-lg font-semibold">{github.user.following}</dd>
                  </div>
                </dl>
                <p className="muted mt-3 text-xs">
                  {github.source === "live"
                    ? "Live from the public GitHub API."
                    : github.source === "cache"
                      ? "Cached in this browser after a successful API response."
                      : githubSnapshotNote}
                </p>
              </>
            ) : null}
          </article>

          <article className="panel p-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="kicker">LinkedIn Profile</p>
                <h3 className="mt-1 text-xl font-semibold">{profile.name}</h3>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  className="btn btn-ghost min-h-9 px-3 text-xs"
                  onClick={() => copyText("linkedin", profile.linkedin)}
                >
                  {copied === "linkedin" ? <Check size={14} /> : <Copy size={14} />}
                  {copied === "linkedin" ? "Copied" : "Copy link"}
                </button>
                <a className="btn btn-secondary min-h-9 px-3 text-xs" href={profile.linkedin} target="_blank" rel="noreferrer">
                  <Linkedin size={14} /> Open profile
                </a>
              </div>
            </div>
            <p className="muted mt-3 text-sm leading-6">{profile.role}</p>
            <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
              <div>
                <dt className="muted">Followers</dt>
                <dd className="text-lg font-semibold">
                  {profile.linkedinFollowers?.trim() || "—"}
                </dd>
              </div>
              <div>
                <dt className="muted">Education</dt>
                <dd className="text-sm font-semibold">{profile.college}</dd>
              </div>
            </dl>
            <p className="muted mt-3 text-xs">
              {profile.linkedinFollowers?.trim()
                ? "Follower count updated via Admin Dashboard."
                : "LinkedIn does not allow live unauthenticated follower counts. You can add your verified count anytime in Admin → Contact & Social."}
            </p>
          </article>
        </div>

        <article className="panel p-6">
          <h3 className="text-lg font-semibold">Send a Message</h3>
          {profile.contactFormEndpoint.trim() ? (
            <form className="mt-4 space-y-4" onSubmit={handleFormSubmit}>
              <label className="block text-sm">
                <span className="font-medium">Your Name</span>
                <input
                  required
                  className="field mt-1.5"
                  value={senderName}
                  onChange={(e) => setSenderName(e.target.value)}
                  placeholder="Enter your name"
                />
              </label>
              <label className="block text-sm">
                <span className="font-medium">Your Email</span>
                <input
                  required
                  type="email"
                  className="field mt-1.5"
                  value={senderEmail}
                  onChange={(e) => setSenderEmail(e.target.value)}
                  placeholder="you@example.com"
                />
              </label>
              <label className="block text-sm">
                <span className="font-medium">Message</span>
                <textarea
                  required
                  rows={4}
                  className="field mt-1.5"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Write your message here…"
                />
              </label>
              <button type="submit" className="btn btn-primary" disabled={formStatus === "sending"}>
                <Send size={15} />
                {formStatus === "sending" ? "Sending…" : "Send Message"}
              </button>
              {formFeedback ? (
                <p
                  role="status"
                  className="text-sm"
                  style={{ color: formStatus === "error" ? "var(--accent)" : "var(--sky)" }}
                >
                  {formFeedback}
                </p>
              ) : null}
            </form>
          ) : (
            <div
              className="mt-4 rounded-xl border border-dashed p-5 text-sm leading-6"
              style={{ borderColor: "var(--line)", background: "var(--bg)" }}
            >
              <p className="font-medium">Contact form is not yet connected to a mail service.</p>
              <p className="muted mt-2">
                To keep this honest, no fake submission button is shown. Please email{" "}
                <a className="underline" href={`mailto:${profile.email}`}>
                  {profile.email}
                </a>{" "}
                directly, or add a Formspree / email API endpoint in the Admin Dashboard under{" "}
                <strong>Contact &amp; Social Links</strong>.
              </p>
            </div>
          )}
        </article>
      </div>
    </section>
  );
}
