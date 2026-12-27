import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowDown,
  ArrowUp,
  Award,
  Briefcase,
  Code2,
  Database,
  Download,
  Eye,
  EyeOff,
  FileText,
  FolderGit2,
  GraduationCap,
  LogOut,
  Mail,
  Palette,
  Plus,
  RefreshCw,
  RotateCcw,
  Save,
  Star,
  Trash2,
  Upload,
  User,
} from "lucide-react";
import { usePortfolio } from "../context/PortfolioContext";
import { usePageTitle } from "../hooks/usePageTitle";
import { accentPresets } from "../data/defaultPortfolio";
import { categories } from "../data/projects";
import { PhotoCropper } from "../components/PhotoCropper";
import { fileToDataUrl, isValidEmail, isValidHttpUrl } from "../lib/storage";
import { loadGithubRepos } from "../lib/github";
import type {
  AccentPreset,
  CertificateItem,
  EducationItem,
  ExperienceItem,
  ExperienceKind,
  GithubRepo,
  PortfolioData,
  Project,
  ProjectCategory,
  ProjectStatus,
  SkillGroup,
} from "../types";

type TabId =
  | "profile"
  | "skills"
  | "education"
  | "experience"
  | "projects"
  | "certificates"
  | "resume"
  | "appearance"
  | "contact"
  | "storage";

const TABS: Array<{ id: TabId; label: string; icon: typeof User }> = [
  { id: "profile", label: "Profile & Photo", icon: User },
  { id: "skills", label: "Skills", icon: Code2 },
  { id: "education", label: "Education", icon: GraduationCap },
  { id: "experience", label: "Experience", icon: Briefcase },
  { id: "projects", label: "Projects & GitHub", icon: FolderGit2 },
  { id: "certificates", label: "Certificates", icon: Award },
  { id: "resume", label: "Resume", icon: FileText },
  { id: "appearance", label: "Appearance", icon: Palette },
  { id: "contact", label: "Contact & Social", icon: Mail },
  { id: "storage", label: "Storage & Backup", icon: Database },
];

const PROJECT_STATUSES: Array<{ value: ProjectStatus; label: string }> = [
  { value: "planned", label: "Planned" },
  { value: "in-progress", label: "In Progress" },
  { value: "completed", label: "Completed" },
  { value: "source", label: "Source Code" },
  { value: "prototype", label: "Prototype" },
  { value: "simulation", label: "Simulation" },
  { value: "local-demo", label: "Local Demo" },
  { value: "live", label: "Live Demo" },
];

function moveItem<T>(list: T[], from: number, to: number): T[] {
  if (to < 0 || to >= list.length) return list;
  const copy = [...list];
  const [picked] = copy.splice(from, 1);
  copy.splice(to, 0, picked);
  return copy;
}

export function AdminDashboardPage() {
  usePageTitle("Admin Dashboard");
  const navigate = useNavigate();
  const {
    data,
    auth,
    storageMode,
    supabaseConfigured,
    savePortfolio,
    resetPortfolio,
    exportJson,
    importJson,
    logout,
    uploadAsset,
  } = usePortfolio();

  const [tab, setTab] = useState<TabId>("profile");
  const [draft, setDraft] = useState<PortfolioData>(data);
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ kind: "ok" | "error"; text: string } | null>(null);
  const [dirty, setDirty] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [githubRepos, setGithubRepos] = useState<GithubRepo[]>([]);
  const [reposLoading, setReposLoading] = useState(false);
  const importInputRef = useRef<HTMLInputElement | null>(null);
  const resumeInputRef = useRef<HTMLInputElement | null>(null);
  const certInputRefs = useRef<Record<string, HTMLInputElement | null>>({});

  useEffect(() => {
    if (!auth.isAuthenticated) {
      navigate("/admin/login", { replace: true });
    }
  }, [auth.isAuthenticated, navigate]);

  useEffect(() => {
    if (!dirty) setDraft(data);
  }, [data, dirty]);

  useEffect(() => {
    if (tab !== "projects" || githubRepos.length > 0) return;
    setReposLoading(true);
    loadGithubRepos(draft.profile.githubLogin, false)
      .then((res) => setGithubRepos(res.repos))
      .finally(() => setReposLoading(false));
  }, [tab, draft.profile.githubLogin, githubRepos.length]);

  if (!auth.isAuthenticated) return null;

  function patchDraft(updater: (current: PortfolioData) => PortfolioData) {
    setDirty(true);
    setDraft((prev) => updater(prev));
  }

  async function handleSave() {
    setStatusMsg(null);
    if (!isValidEmail(draft.profile.email)) {
      setStatusMsg({ kind: "error", text: "Please enter a valid email address in Profile / Contact." });
      return;
    }
    if (
      !isValidHttpUrl(draft.profile.github) ||
      !isValidHttpUrl(draft.profile.linkedin) ||
      !isValidHttpUrl(draft.profile.contactFormEndpoint)
    ) {
      setStatusMsg({ kind: "error", text: "One or more URLs are invalid. URLs must start with http:// or https://." });
      return;
    }
    setSaving(true);
    const result = await savePortfolio(draft);
    setSaving(false);
    if (result.ok) {
      setDirty(false);
      setStatusMsg({ kind: "ok", text: result.message });
    } else {
      setStatusMsg({ kind: "error", text: result.message });
    }
  }

  function handleCancel() {
    setDraft(data);
    setDirty(false);
    setStatusMsg({ kind: "ok", text: "Unsaved changes discarded." });
  }

  async function handlePhotoSave(dataUrl: string, fileName: string, blob: Blob) {
    let finalUrl = dataUrl;
    if (supabaseConfigured) {
      try {
        const uploaded = await uploadAsset(`profile/${Date.now()}-${fileName.replace(/\s+/g, "_")}`, blob);
        if (uploaded) finalUrl = uploaded;
      } catch {
        setStatusMsg({
          kind: "error",
          text: "Supabase Storage upload failed. Saving photo locally in browser instead.",
        });
      }
    }
    const next: PortfolioData = {
      ...draft,
      profile: {
        ...draft.profile,
        photoDataUrl: finalUrl,
        photoFileName: fileName,
      },
    };
    setDraft(next);
    const res = await savePortfolio(next);
    setDirty(false);
    setStatusMsg({ kind: res.ok ? "ok" : "error", text: res.ok ? "Profile photo saved and live on your portfolio!" : res.message });
  }

  async function handlePhotoRemove() {
    const next: PortfolioData = {
      ...draft,
      profile: {
        ...draft.profile,
        photoDataUrl: "",
        photoFileName: "",
      },
    };
    setDraft(next);
    const res = await savePortfolio(next);
    setDirty(false);
    setStatusMsg({ kind: res.ok ? "ok" : "error", text: res.ok ? "Profile photo removed." : res.message });
  }

  async function handleResumeUpload(file: File | undefined) {
    if (!file) return;
    if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
      setStatusMsg({ kind: "error", text: "Please select a valid PDF file for your resume." });
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setStatusMsg({ kind: "error", text: "Resume PDF must be 10 MB or smaller." });
      return;
    }
    try {
      let finalUrl = await fileToDataUrl(file);
      if (supabaseConfigured) {
        const uploaded = await uploadAsset(`resume/${Date.now()}-${file.name.replace(/\s+/g, "_")}`, file);
        if (uploaded) finalUrl = uploaded;
      }
      patchDraft((curr) => ({
        ...curr,
        resume: {
          ...curr.resume,
          fileName: file.name,
          fileDataUrl: finalUrl,
          updatedAt: new Date().toISOString(),
        },
      }));
      setStatusMsg({ kind: "ok", text: `Selected "${file.name}". Click Save Changes to publish it.` });
    } catch {
      setStatusMsg({ kind: "error", text: "Could not read the selected PDF file." });
    }
  }

  async function handleCertFileUpload(certId: string, file: File | undefined) {
    if (!file) return;
    const okType =
      file.type.startsWith("image/") ||
      file.type === "application/pdf" ||
      file.name.toLowerCase().endsWith(".pdf");
    if (!okType) {
      setStatusMsg({ kind: "error", text: "Certificate must be an image (JPG/PNG/WEBP) or PDF file." });
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      setStatusMsg({ kind: "error", text: "Certificate file must be 8 MB or smaller." });
      return;
    }
    try {
      let finalUrl = await fileToDataUrl(file);
      if (supabaseConfigured) {
        const uploaded = await uploadAsset(`certificates/${Date.now()}-${file.name.replace(/\s+/g, "_")}`, file);
        if (uploaded) finalUrl = uploaded;
      }
      patchDraft((curr) => ({
        ...curr,
        certificates: curr.certificates.map((c) =>
          c.id === certId ? { ...c, fileName: file.name, fileType: file.type, fileDataUrl: finalUrl } : c,
        ),
      }));
      setStatusMsg({ kind: "ok", text: `Attached "${file.name}". Click Save Changes to keep it.` });
    } catch {
      setStatusMsg({ kind: "error", text: "Could not read the selected certificate file." });
    }
  }

  return (
    <section className="mx-auto max-w-6xl px-4 py-10">
      {/* Top Bar */}
      <div className="panel flex flex-col gap-4 p-5 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="kicker">Admin Dashboard</span>
            <span className="badge" style={{ color: supabaseConfigured ? "var(--sky)" : "var(--accent)" }}>
              {supabaseConfigured ? "Supabase Cloud" : "Local Browser Storage"}
            </span>
          </div>
          <h1 className="mt-1 text-2xl font-semibold">Manage Portfolio Content</h1>
          <p className="muted mt-1 text-xs">
            Signed in as {auth.email ?? "Admin"} · Storage: {storageMode}
            {dirty ? " · Unsaved changes" : ""}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link to="/" className="btn btn-ghost min-h-10 px-3">
            View Public Site
          </Link>
          {dirty ? (
            <button type="button" className="btn btn-secondary min-h-10 px-3" onClick={handleCancel}>
              Cancel
            </button>
          ) : null}
          <button
            type="button"
            className="btn btn-primary min-h-10"
            disabled={saving}
            onClick={handleSave}
          >
            <Save size={15} />
            {saving ? "Saving…" : "Save Changes"}
          </button>
          <button
            type="button"
            className="btn btn-ghost min-h-10 px-3"
            onClick={async () => {
              await logout();
              navigate("/admin/login");
            }}
          >
            <LogOut size={15} /> Logout
          </button>
        </div>
      </div>

      {!supabaseConfigured ? (
        <div
          className="mt-4 rounded-xl border px-4 py-3 text-sm"
          style={{
            borderColor: "var(--accent)",
            background: "color-mix(in srgb, var(--accent) 10%, transparent)",
          }}
        >
          <strong>Local Development Mode:</strong> Changes are saved in this browser&apos;s IndexedDB so
          they survive page refreshes on this computer. Connect Supabase (see <code>.env.example</code> and{" "}
          <code>supabase/schema.sql</code>) for permanent public hosting across all visitors and devices.
        </div>
      ) : null}

      {statusMsg ? (
        <div
          role="status"
          className="mt-4 rounded-xl border px-4 py-3 text-sm"
          style={{
            borderColor: statusMsg.kind === "error" ? "var(--accent)" : "var(--sky)",
            background:
              statusMsg.kind === "error"
                ? "color-mix(in srgb, var(--accent) 12%, transparent)"
                : "color-mix(in srgb, var(--sky) 12%, transparent)",
          }}
        >
          {statusMsg.text}
        </div>
      ) : null}

      {/* Tabs */}
      <div className="mt-6 flex flex-wrap gap-2" role="tablist" aria-label="Admin sections">
        {TABS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            role="tab"
            aria-selected={tab === id}
            type="button"
            className={`btn min-h-10 px-3 text-sm ${tab === id ? "btn-primary" : "btn-secondary"}`}
            onClick={() => setTab(id)}
          >
            <Icon size={15} />
            {label}
          </button>
        ))}
      </div>

      {/* Active Tab Panel */}
      <div className="mt-6 space-y-6">
        {tab === "profile" ? (
          <>
            <PhotoCropper
              currentPhotoUrl={draft.profile.photoDataUrl}
              currentFileName={draft.profile.photoFileName}
              onSave={handlePhotoSave}
              onRemove={handlePhotoRemove}
            />
            <div className="panel grid gap-4 p-6 md:grid-cols-2">
              <h2 className="text-lg font-semibold md:col-span-2">Profile Details</h2>
              <label className="block text-sm">
                <span className="font-medium">Full Name</span>
                <input
                  className="field mt-1"
                  value={draft.profile.name}
                  onChange={(e) => patchDraft((c) => ({ ...c, profile: { ...c.profile, name: e.target.value } }))}
                />
              </label>
              <label className="block text-sm">
                <span className="font-medium">Navbar Wordmark</span>
                <input
                  className="field mt-1"
                  value={draft.profile.wordmark}
                  onChange={(e) => patchDraft((c) => ({ ...c, profile: { ...c.profile, wordmark: e.target.value } }))}
                />
              </label>
              <label className="block text-sm md:col-span-2">
                <span className="font-medium">Professional Headline</span>
                <input
                  className="field mt-1"
                  value={draft.profile.headline}
                  onChange={(e) => patchDraft((c) => ({ ...c, profile: { ...c.profile, headline: e.target.value } }))}
                />
              </label>
              <label className="block text-sm">
                <span className="font-medium">Top Kicker / Status</span>
                <input
                  className="field mt-1"
                  value={draft.profile.status}
                  onChange={(e) => patchDraft((c) => ({ ...c, profile: { ...c.profile, status: e.target.value } }))}
                />
              </label>
              <label className="block text-sm">
                <span className="font-medium">Location</span>
                <input
                  className="field mt-1"
                  value={draft.profile.location}
                  onChange={(e) => patchDraft((c) => ({ ...c, profile: { ...c.profile, location: e.target.value } }))}
                />
              </label>
              <label className="block text-sm md:col-span-2">
                <span className="font-medium">Hero Introduction</span>
                <textarea
                  rows={3}
                  className="field mt-1"
                  value={draft.profile.heroIntro}
                  onChange={(e) => patchDraft((c) => ({ ...c, profile: { ...c.profile, heroIntro: e.target.value } }))}
                />
              </label>
              <label className="block text-sm md:col-span-2">
                <span className="font-medium">About Me</span>
                <textarea
                  rows={4}
                  className="field mt-1"
                  value={draft.profile.about}
                  onChange={(e) => patchDraft((c) => ({ ...c, profile: { ...c.profile, about: e.target.value } }))}
                />
              </label>
              <label className="block text-sm md:col-span-2">
                <span className="font-medium">Career Interests &amp; Goals</span>
                <textarea
                  rows={2}
                  className="field mt-1"
                  value={draft.profile.careerGoals}
                  onChange={(e) => patchDraft((c) => ({ ...c, profile: { ...c.profile, careerGoals: e.target.value } }))}
                />
              </label>
            </div>

            <div className="panel space-y-4 p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-lg font-semibold">Home Page Highlight Stats (Editable Cards)</h2>
                  <p className="muted text-xs">
                    The 4 cards displayed right below your Hero section. Edit numbers/labels, reorder, add, or remove cards anytime.
                  </p>
                </div>
                <button
                  type="button"
                  className="btn btn-secondary min-h-9 px-3 text-xs"
                  onClick={() =>
                    patchDraft((c) => ({
                      ...c,
                      heroStats: [...(c.heroStats ?? []), { id: `stat-${Date.now()}`, value: "0", label: "Label" }],
                    }))
                  }
                >
                  <Plus size={14} /> Add Stat Card
                </button>
              </div>
              <div className="space-y-2">
                {(draft.heroStats ?? []).map((stat, sIdx) => (
                  <div key={stat.id} className="grid gap-2 md:grid-cols-[140px_1fr_auto]">
                    <input
                      className="field font-semibold"
                      placeholder="Value (e.g. 6.98)"
                      value={stat.value}
                      onChange={(e) =>
                        patchDraft((c) => ({
                          ...c,
                          heroStats: (c.heroStats ?? []).map((x) =>
                            x.id === stat.id ? { ...x, value: e.target.value } : x,
                          ),
                        }))
                      }
                    />
                    <input
                      className="field text-sm"
                      placeholder="Label (e.g. CGPA out of 10)"
                      value={stat.label}
                      onChange={(e) =>
                        patchDraft((c) => ({
                          ...c,
                          heroStats: (c.heroStats ?? []).map((x) =>
                            x.id === stat.id ? { ...x, label: e.target.value } : x,
                          ),
                        }))
                      }
                    />
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        className="btn btn-ghost min-h-10 px-2"
                        aria-label="Move stat up"
                        onClick={() =>
                          patchDraft((c) => ({ ...c, heroStats: moveItem(c.heroStats ?? [], sIdx, sIdx - 1) }))
                        }
                      >
                        <ArrowUp size={14} />
                      </button>
                      <button
                        type="button"
                        className="btn btn-ghost min-h-10 px-2"
                        aria-label="Move stat down"
                        onClick={() =>
                          patchDraft((c) => ({ ...c, heroStats: moveItem(c.heroStats ?? [], sIdx, sIdx + 1) }))
                        }
                      >
                        <ArrowDown size={14} />
                      </button>
                      <button
                        type="button"
                        className="btn btn-ghost min-h-10 px-2"
                        aria-label="Delete stat card"
                        onClick={() =>
                          patchDraft((c) => ({
                            ...c,
                            heroStats: (c.heroStats ?? []).filter((x) => x.id !== stat.id),
                          }))
                        }
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </>
        ) : null}

        {tab === "skills" ? (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-xl font-semibold">Skill Categories</h2>
              <button
                type="button"
                className="btn btn-primary min-h-10"
                onClick={() => {
                  const newGroup: SkillGroup = {
                    id: `group-${Date.now()}`,
                    title: "New Category",
                    note: "",
                    items: [],
                  };
                  patchDraft((c) => ({ ...c, skills: [...c.skills, newGroup] }));
                }}
              >
                <Plus size={15} /> Add Category
              </button>
            </div>

            {draft.skills.map((group, gIdx) => (
              <div key={group.id} className="panel space-y-4 p-5">
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    className="field max-w-xs font-semibold"
                    value={group.title}
                    aria-label="Category name"
                    onChange={(e) =>
                      patchDraft((c) => ({
                        ...c,
                        skills: c.skills.map((g) => (g.id === group.id ? { ...g, title: e.target.value } : g)),
                      }))
                    }
                  />
                  <button
                    type="button"
                    className="btn btn-ghost min-h-10 px-2"
                    aria-label="Move category up"
                    onClick={() => patchDraft((c) => ({ ...c, skills: moveItem(c.skills, gIdx, gIdx - 1) }))}
                  >
                    <ArrowUp size={15} />
                  </button>
                  <button
                    type="button"
                    className="btn btn-ghost min-h-10 px-2"
                    aria-label="Move category down"
                    onClick={() => patchDraft((c) => ({ ...c, skills: moveItem(c.skills, gIdx, gIdx + 1) }))}
                  >
                    <ArrowDown size={15} />
                  </button>
                  <button
                    type="button"
                    className="btn btn-ghost min-h-10 px-3 text-xs"
                    onClick={() =>
                      patchDraft((c) => ({
                        ...c,
                        skills: c.skills.filter((g) => g.id !== group.id),
                      }))
                    }
                  >
                    <Trash2 size={14} /> Delete Category
                  </button>
                </div>

                <input
                  className="field text-sm"
                  placeholder="Optional category note"
                  value={group.note}
                  onChange={(e) =>
                    patchDraft((c) => ({
                      ...c,
                      skills: c.skills.map((g) => (g.id === group.id ? { ...g, note: e.target.value } : g)),
                    }))
                  }
                />

                <div className="space-y-2">
                  {group.items.map((skill, sIdx) => (
                    <div
                      key={skill.id}
                      className="grid gap-2 rounded-xl border p-3 md:grid-cols-[1fr_140px_1.6fr_auto]"
                      style={{ borderColor: "var(--line)", background: "var(--bg)" }}
                    >
                      <input
                        className="field text-sm"
                        placeholder="Skill name"
                        value={skill.name}
                        onChange={(e) =>
                          patchDraft((c) => ({
                            ...c,
                            skills: c.skills.map((g) =>
                              g.id === group.id
                                ? {
                                    ...g,
                                    items: g.items.map((it) =>
                                      it.id === skill.id ? { ...it, name: e.target.value } : it,
                                    ),
                                  }
                                : g,
                            ),
                          }))
                        }
                      />
                      <input
                        className="field text-sm"
                        placeholder="Level (optional)"
                        value={skill.level ?? ""}
                        onChange={(e) =>
                          patchDraft((c) => ({
                            ...c,
                            skills: c.skills.map((g) =>
                              g.id === group.id
                                ? {
                                    ...g,
                                    items: g.items.map((it) =>
                                      it.id === skill.id ? { ...it, level: e.target.value } : it,
                                    ),
                                  }
                                : g,
                            ),
                          }))
                        }
                      />
                      <input
                        className="field text-sm"
                        placeholder="Brief verified note"
                        value={skill.detail}
                        onChange={(e) =>
                          patchDraft((c) => ({
                            ...c,
                            skills: c.skills.map((g) =>
                              g.id === group.id
                                ? {
                                    ...g,
                                    items: g.items.map((it) =>
                                      it.id === skill.id ? { ...it, detail: e.target.value } : it,
                                    ),
                                  }
                                : g,
                            ),
                          }))
                        }
                      />
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          className="btn btn-ghost min-h-9 px-2"
                          aria-label="Move skill up"
                          onClick={() =>
                            patchDraft((c) => ({
                              ...c,
                              skills: c.skills.map((g) =>
                                g.id === group.id ? { ...g, items: moveItem(g.items, sIdx, sIdx - 1) } : g,
                              ),
                            }))
                          }
                        >
                          <ArrowUp size={13} />
                        </button>
                        <button
                          type="button"
                          className="btn btn-ghost min-h-9 px-2"
                          aria-label="Move skill down"
                          onClick={() =>
                            patchDraft((c) => ({
                              ...c,
                              skills: c.skills.map((g) =>
                                g.id === group.id ? { ...g, items: moveItem(g.items, sIdx, sIdx + 1) } : g,
                              ),
                            }))
                          }
                        >
                          <ArrowDown size={13} />
                        </button>
                        <button
                          type="button"
                          className="btn btn-ghost min-h-9 px-2"
                          aria-label="Delete skill"
                          onClick={() =>
                            patchDraft((c) => ({
                              ...c,
                              skills: c.skills.map((g) =>
                                g.id === group.id ? { ...g, items: g.items.filter((it) => it.id !== skill.id) } : g,
                              ),
                            }))
                          }
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                <button
                  type="button"
                  className="btn btn-secondary min-h-9 px-3 text-xs"
                  onClick={() =>
                    patchDraft((c) => ({
                      ...c,
                      skills: c.skills.map((g) =>
                        g.id === group.id
                          ? {
                              ...g,
                              items: [...g.items, { id: `skill-${Date.now()}`, name: "", detail: "", level: "" }],
                            }
                          : g,
                      ),
                    }))
                  }
                >
                  <Plus size={14} /> Add Skill
                </button>
              </div>
            ))}
          </div>
        ) : null}

        {tab === "education" ? (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-xl font-semibold">Education Records</h2>
              <button
                type="button"
                className="btn btn-primary min-h-10"
                onClick={() => {
                  const item: EducationItem = {
                    id: `edu-${Date.now()}`,
                    title: "Degree / Certificate",
                    school: "Institution Name",
                    department: "",
                    period: "2024–2028",
                    detail: "",
                  };
                  patchDraft((c) => ({ ...c, education: [item, ...c.education] }));
                }}
              >
                <Plus size={15} /> Add Education
              </button>
            </div>
            {draft.education.map((edu) => (
              <div key={edu.id} className="panel grid gap-3 p-5 md:grid-cols-2">
                <input
                  className="field font-semibold"
                  placeholder="Degree / Qualification"
                  value={edu.title}
                  onChange={(e) =>
                    patchDraft((c) => ({
                      ...c,
                      education: c.education.map((x) => (x.id === edu.id ? { ...x, title: e.target.value } : x)),
                    }))
                  }
                />
                <input
                  className="field"
                  placeholder="Years (e.g. 2024–2028)"
                  value={edu.period}
                  onChange={(e) =>
                    patchDraft((c) => ({
                      ...c,
                      education: c.education.map((x) => (x.id === edu.id ? { ...x, period: e.target.value } : x)),
                    }))
                  }
                />
                <input
                  className="field"
                  placeholder="College / School"
                  value={edu.school}
                  onChange={(e) =>
                    patchDraft((c) => ({
                      ...c,
                      education: c.education.map((x) => (x.id === edu.id ? { ...x, school: e.target.value } : x)),
                    }))
                  }
                />
                <input
                  className="field"
                  placeholder="Department (optional)"
                  value={edu.department ?? ""}
                  onChange={(e) =>
                    patchDraft((c) => ({
                      ...c,
                      education: c.education.map((x) => (x.id === edu.id ? { ...x, department: e.target.value } : x)),
                    }))
                  }
                />
                <textarea
                  rows={2}
                  className="field md:col-span-2"
                  placeholder="Relevant details (CGPA, percentage, coursework)"
                  value={edu.detail}
                  onChange={(e) =>
                    patchDraft((c) => ({
                      ...c,
                      education: c.education.map((x) => (x.id === edu.id ? { ...x, detail: e.target.value } : x)),
                    }))
                  }
                />
                <div className="md:col-span-2">
                  <button
                    type="button"
                    className="btn btn-ghost min-h-9 px-3 text-xs"
                    onClick={() => patchDraft((c) => ({ ...c, education: c.education.filter((x) => x.id !== edu.id) }))}
                  >
                    <Trash2 size={14} /> Delete Record
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : null}

        {tab === "experience" ? (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-xl font-semibold">Internships, Training &amp; Experience</h2>
              <button
                type="button"
                className="btn btn-primary min-h-10"
                onClick={() => {
                  const item: ExperienceItem = {
                    id: `exp-${Date.now()}`,
                    kind: "Internship",
                    organization: "Organization Name",
                    role: "Role Title",
                    when: "Month Year",
                    where: "Location",
                    description: "",
                    points: [""],
                  };
                  patchDraft((c) => ({ ...c, experiences: [item, ...c.experiences] }));
                }}
              >
                <Plus size={15} /> Add Experience
              </button>
            </div>
            {draft.experiences.map((exp) => (
              <div key={exp.id} className="panel grid gap-3 p-5 md:grid-cols-2">
                <select
                  className="field"
                  value={exp.kind}
                  onChange={(e) =>
                    patchDraft((c) => ({
                      ...c,
                      experiences: c.experiences.map((x) =>
                        x.id === exp.id ? { ...x, kind: e.target.value as ExperienceKind } : x,
                      ),
                    }))
                  }
                >
                  <option value="Internship">Internship</option>
                  <option value="Training">Training</option>
                  <option value="Employment">Employment</option>
                </select>
                <input
                  className="field"
                  placeholder="Dates (e.g. June 2026 · 2 weeks)"
                  value={exp.when}
                  onChange={(e) =>
                    patchDraft((c) => ({
                      ...c,
                      experiences: c.experiences.map((x) => (x.id === exp.id ? { ...x, when: e.target.value } : x)),
                    }))
                  }
                />
                <input
                  className="field font-semibold"
                  placeholder="Role"
                  value={exp.role}
                  onChange={(e) =>
                    patchDraft((c) => ({
                      ...c,
                      experiences: c.experiences.map((x) => (x.id === exp.id ? { ...x, role: e.target.value } : x)),
                    }))
                  }
                />
                <input
                  className="field"
                  placeholder="Organization"
                  value={exp.organization}
                  onChange={(e) =>
                    patchDraft((c) => ({
                      ...c,
                      experiences: c.experiences.map((x) =>
                        x.id === exp.id ? { ...x, organization: e.target.value } : x,
                      ),
                    }))
                  }
                />
                <input
                  className="field md:col-span-2"
                  placeholder="Location"
                  value={exp.where}
                  onChange={(e) =>
                    patchDraft((c) => ({
                      ...c,
                      experiences: c.experiences.map((x) => (x.id === exp.id ? { ...x, where: e.target.value } : x)),
                    }))
                  }
                />
                <textarea
                  rows={3}
                  className="field md:col-span-2"
                  placeholder="Responsibilities (one bullet per line)"
                  value={exp.points.join("\n")}
                  onChange={(e) =>
                    patchDraft((c) => ({
                      ...c,
                      experiences: c.experiences.map((x) =>
                        x.id === exp.id ? { ...x, points: e.target.value.split("\n") } : x,
                      ),
                    }))
                  }
                />
                <div className="md:col-span-2">
                  <button
                    type="button"
                    className="btn btn-ghost min-h-9 px-3 text-xs"
                    onClick={() =>
                      patchDraft((c) => ({ ...c, experiences: c.experiences.filter((x) => x.id !== exp.id) }))
                    }
                  >
                    <Trash2 size={14} /> Delete Entry
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : null}

        {tab === "projects" ? (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-xl font-semibold">Manual / Featured Projects</h2>
              <button
                type="button"
                className="btn btn-primary min-h-10"
                onClick={() => {
                  const slug = `project-${Date.now()}`;
                  const item: Project = {
                    slug,
                    name: "New Project",
                    category: "Data Analytics & BI",
                    categories: ["Data Analytics & BI"],
                    status: "planned",
                    featured: false,
                    hidden: false,
                    summary: "Short honest summary of the project.",
                    problem: "",
                    purpose: "",
                    features: [],
                    technologies: ["Python"],
                    limitations: [],
                    repoUrl: "",
                    demoUrl: "",
                    inspection: "Added via Admin Dashboard.",
                  };
                  patchDraft((c) => ({ ...c, projects: [item, ...c.projects] }));
                }}
              >
                <Plus size={15} /> Add Project
              </button>
            </div>

            {draft.projects.map((proj, pIdx) => (
              <div key={proj.slug} className="panel space-y-3 p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      className={`chip inline-flex items-center gap-1 ${proj.featured ? "font-semibold" : ""}`}
                      data-active={Boolean(proj.featured)}
                      onClick={() =>
                        patchDraft((c) => ({
                          ...c,
                          projects: c.projects.map((x) =>
                            x.slug === proj.slug ? { ...x, featured: !x.featured } : x,
                          ),
                        }))
                      }
                    >
                      <Star size={12} /> {proj.featured ? "Featured" : "Mark Featured"}
                    </button>
                    <button
                      type="button"
                      className="chip inline-flex items-center gap-1"
                      data-active={Boolean(proj.hidden)}
                      onClick={() =>
                        patchDraft((c) => ({
                          ...c,
                          projects: c.projects.map((x) =>
                            x.slug === proj.slug ? { ...x, hidden: !x.hidden } : x,
                          ),
                        }))
                      }
                    >
                      {proj.hidden ? <EyeOff size={12} /> : <Eye size={12} />}
                      {proj.hidden ? "Hidden from Public" : "Visible"}
                    </button>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      className="btn btn-ghost min-h-9 px-2"
                      aria-label="Move project up"
                      onClick={() => patchDraft((c) => ({ ...c, projects: moveItem(c.projects, pIdx, pIdx - 1) }))}
                    >
                      <ArrowUp size={14} />
                    </button>
                    <button
                      type="button"
                      className="btn btn-ghost min-h-9 px-2"
                      aria-label="Move project down"
                      onClick={() => patchDraft((c) => ({ ...c, projects: moveItem(c.projects, pIdx, pIdx + 1) }))}
                    >
                      <ArrowDown size={14} />
                    </button>
                    <button
                      type="button"
                      className="btn btn-ghost min-h-9 px-2"
                      aria-label="Delete project"
                      onClick={() =>
                        patchDraft((c) => ({ ...c, projects: c.projects.filter((x) => x.slug !== proj.slug) }))
                      }
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>

                <div className="grid gap-3 md:grid-cols-3">
                  <input
                    className="field font-semibold md:col-span-2"
                    placeholder="Project title"
                    value={proj.name}
                    onChange={(e) =>
                      patchDraft((c) => ({
                        ...c,
                        projects: c.projects.map((x) => (x.slug === proj.slug ? { ...x, name: e.target.value } : x)),
                      }))
                    }
                  />
                  <select
                    className="field"
                    value={proj.status}
                    onChange={(e) =>
                      patchDraft((c) => ({
                        ...c,
                        projects: c.projects.map((x) =>
                          x.slug === proj.slug ? { ...x, status: e.target.value as ProjectStatus } : x,
                        ),
                      }))
                    }
                  >
                    {PROJECT_STATUSES.map((s) => (
                      <option key={s.value} value={s.value}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                  <select
                    className="field"
                    value={proj.category}
                    onChange={(e) => {
                      const cat = e.target.value as ProjectCategory;
                      patchDraft((c) => ({
                        ...c,
                        projects: c.projects.map((x) =>
                          x.slug === proj.slug ? { ...x, category: cat, categories: [cat] } : x,
                        ),
                      }));
                    }}
                  >
                    {categories
                      .filter((c) => c !== "All Projects")
                      .map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                  </select>
                  <input
                    className="field md:col-span-2"
                    placeholder="Technologies (comma-separated, e.g. Python, SQL, Power BI)"
                    value={proj.technologies.join(", ")}
                    onChange={(e) =>
                      patchDraft((c) => ({
                        ...c,
                        projects: c.projects.map((x) =>
                          x.slug === proj.slug
                            ? {
                                ...x,
                                technologies: e.target.value
                                  .split(",")
                                  .map((t) => t.trim())
                                  .filter(Boolean),
                              }
                            : x,
                        ),
                      }))
                    }
                  />
                </div>

                <textarea
                  rows={2}
                  className="field"
                  placeholder="Summary"
                  value={proj.summary}
                  onChange={(e) =>
                    patchDraft((c) => ({
                      ...c,
                      projects: c.projects.map((x) => (x.slug === proj.slug ? { ...x, summary: e.target.value } : x)),
                    }))
                  }
                />

                <div className="grid gap-3 md:grid-cols-2">
                  <input
                    className="field text-sm"
                    placeholder="GitHub repository URL"
                    value={proj.repoUrl ?? ""}
                    onChange={(e) =>
                      patchDraft((c) => ({
                        ...c,
                        projects: c.projects.map((x) => (x.slug === proj.slug ? { ...x, repoUrl: e.target.value } : x)),
                      }))
                    }
                  />
                  <input
                    className="field text-sm"
                    placeholder="Real live demo URL (leave empty if none)"
                    value={proj.demoUrl ?? ""}
                    onChange={(e) =>
                      patchDraft((c) => ({
                        ...c,
                        projects: c.projects.map((x) => (x.slug === proj.slug ? { ...x, demoUrl: e.target.value } : x)),
                      }))
                    }
                  />
                </div>
              </div>
            ))}

            {/* Discovered GitHub Repos Visibility Manager */}
            <div className="panel space-y-4 p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-lg font-semibold">Auto-Discovered GitHub Repositories</h3>
                  <p className="muted text-xs">
                    Hide or feature public repositories on your portfolio without deleting them on GitHub.
                  </p>
                </div>
                <button
                  type="button"
                  className="btn btn-secondary min-h-9 px-3 text-xs"
                  onClick={async () => {
                    setReposLoading(true);
                    const res = await loadGithubRepos(draft.profile.githubLogin, true);
                    setGithubRepos(res.repos);
                    setReposLoading(false);
                  }}
                >
                  <RefreshCw size={13} className={reposLoading ? "animate-spin" : ""} /> Refresh
                </button>
              </div>
              {reposLoading ? (
                <p className="muted text-sm">Loading repositories…</p>
              ) : githubRepos.length === 0 ? (
                <p className="muted text-sm">No GitHub repositories loaded yet.</p>
              ) : (
                <div className="grid gap-2 md:grid-cols-2">
                  {githubRepos.map((repo) => {
                    const isHidden = draft.hiddenGithubRepos.includes(repo.name);
                    const isFeatured = draft.featuredGithubRepos.includes(repo.name);
                    return (
                      <div
                        key={repo.id}
                        className="flex items-center justify-between gap-2 rounded-xl border p-3 text-sm"
                        style={{ borderColor: "var(--line)", background: "var(--bg)" }}
                      >
                        <div className="min-w-0">
                          <p className="truncate font-medium">{repo.name}</p>
                          <p className="muted text-xs">{repo.language ?? "Other"}</p>
                        </div>
                        <div className="flex shrink-0 gap-1.5">
                          <button
                            type="button"
                            className="chip px-2 py-1 text-xs"
                            data-active={isFeatured}
                            onClick={() =>
                              patchDraft((c) => ({
                                ...c,
                                featuredGithubRepos: isFeatured
                                  ? c.featuredGithubRepos.filter((n) => n !== repo.name)
                                  : [...c.featuredGithubRepos, repo.name],
                              }))
                            }
                          >
                            <Star size={12} />
                          </button>
                          <button
                            type="button"
                            className="chip px-2 py-1 text-xs"
                            data-active={isHidden}
                            onClick={() =>
                              patchDraft((c) => ({
                                ...c,
                                hiddenGithubRepos: isHidden
                                  ? c.hiddenGithubRepos.filter((n) => n !== repo.name)
                                  : [...c.hiddenGithubRepos, repo.name],
                              }))
                            }
                          >
                            {isHidden ? <EyeOff size={12} /> : <Eye size={12} />}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        ) : null}

        {tab === "certificates" ? (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-xl font-semibold">Certificates Gallery</h2>
              <button
                type="button"
                className="btn btn-primary min-h-10"
                onClick={() => {
                  const cert: CertificateItem = {
                    id: `cert-${Date.now()}`,
                    title: "New Certificate",
                    issuer: "Issuing Organization",
                    date: "",
                    credentialUrl: "",
                    skills: [],
                  };
                  patchDraft((c) => ({ ...c, certificates: [cert, ...c.certificates] }));
                }}
              >
                <Plus size={15} /> Add Certificate
              </button>
            </div>
            {draft.certificates.map((cert) => (
              <div key={cert.id} className="panel grid gap-3 p-5 md:grid-cols-2">
                <input
                  className="field font-semibold"
                  placeholder="Certificate title"
                  value={cert.title}
                  onChange={(e) =>
                    patchDraft((c) => ({
                      ...c,
                      certificates: c.certificates.map((x) => (x.id === cert.id ? { ...x, title: e.target.value } : x)),
                    }))
                  }
                />
                <input
                  className="field"
                  placeholder="Issuing organization"
                  value={cert.issuer}
                  onChange={(e) =>
                    patchDraft((c) => ({
                      ...c,
                      certificates: c.certificates.map((x) => (x.id === cert.id ? { ...x, issuer: e.target.value } : x)),
                    }))
                  }
                />
                <input
                  className="field text-sm"
                  placeholder="Date (optional, e.g. May 2026)"
                  value={cert.date ?? ""}
                  onChange={(e) =>
                    patchDraft((c) => ({
                      ...c,
                      certificates: c.certificates.map((x) => (x.id === cert.id ? { ...x, date: e.target.value } : x)),
                    }))
                  }
                />
                <input
                  className="field text-sm"
                  placeholder="Credential URL (optional)"
                  value={cert.credentialUrl ?? ""}
                  onChange={(e) =>
                    patchDraft((c) => ({
                      ...c,
                      certificates: c.certificates.map((x) =>
                        x.id === cert.id ? { ...x, credentialUrl: e.target.value } : x,
                      ),
                    }))
                  }
                />
                <input
                  className="field text-sm md:col-span-2"
                  placeholder="Related skills (comma-separated)"
                  value={cert.skills.join(", ")}
                  onChange={(e) =>
                    patchDraft((c) => ({
                      ...c,
                      certificates: c.certificates.map((x) =>
                        x.id === cert.id
                          ? {
                              ...x,
                              skills: e.target.value
                                .split(",")
                                .map((s) => s.trim())
                                .filter(Boolean),
                            }
                          : x,
                      ),
                    }))
                  }
                />
                <div className="flex flex-wrap items-center gap-2 md:col-span-2">
                  <input
                    ref={(el) => {
                      certInputRefs.current[cert.id] = el;
                    }}
                    type="file"
                    accept="image/*,application/pdf"
                    className="sr-only"
                    onChange={(e) => handleCertFileUpload(cert.id, e.target.files?.[0])}
                  />
                  <button
                    type="button"
                    className="btn btn-secondary min-h-9 px-3 text-xs"
                    onClick={() => certInputRefs.current[cert.id]?.click()}
                  >
                    <Upload size={14} /> {cert.fileDataUrl ? "Replace File" : "Upload Image / PDF"}
                  </button>
                  {cert.fileDataUrl ? (
                    <>
                      <a
                        className="btn btn-ghost min-h-9 px-3 text-xs"
                        href={cert.fileDataUrl}
                        download={cert.fileName || cert.title}
                      >
                        <Download size={14} /> {cert.fileName || "Download"}
                      </a>
                      <button
                        type="button"
                        className="btn btn-ghost min-h-9 px-3 text-xs"
                        onClick={() =>
                          patchDraft((c) => ({
                            ...c,
                            certificates: c.certificates.map((x) =>
                              x.id === cert.id ? { ...x, fileDataUrl: "", fileName: "", fileType: "" } : x,
                            ),
                          }))
                        }
                      >
                        Remove File
                      </button>
                    </>
                  ) : null}
                  <button
                    type="button"
                    className="btn btn-ghost ml-auto min-h-9 px-3 text-xs"
                    onClick={() =>
                      patchDraft((c) => ({ ...c, certificates: c.certificates.filter((x) => x.id !== cert.id) }))
                    }
                  >
                    <Trash2 size={14} /> Delete Certificate
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : null}

        {tab === "resume" ? (
          <div className="panel space-y-5 p-6">
            <div>
              <p className="kicker">Resume Manager</p>
              <h2 className="mt-1 text-xl font-semibold">Upload or replace your resume PDF</h2>
              <p className="muted mt-1 text-sm">
                The Download Resume button across your entire site automatically serves the latest saved PDF.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <input
                ref={resumeInputRef}
                type="file"
                accept=".pdf,application/pdf"
                className="sr-only"
                onChange={(e) => handleResumeUpload(e.target.files?.[0])}
              />
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => resumeInputRef.current?.click()}
              >
                <Upload size={16} /> Upload New Resume PDF
              </button>
              <a
                className="btn btn-secondary"
                href={draft.resume.fileDataUrl || draft.resume.fallbackHref}
                download={draft.resume.fileName || "Kalaiselvi_Resume.pdf"}
              >
                <Download size={16} /> Download Current Resume
              </a>
              {draft.resume.fileDataUrl ? (
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={() =>
                    patchDraft((c) => ({
                      ...c,
                      resume: { ...c.resume, fileDataUrl: "", fileName: "Kalaiselvi_Resume.pdf", updatedAt: "" },
                    }))
                  }
                >
                  <Trash2 size={15} /> Revert to Bundled PDF
                </button>
              ) : null}
            </div>
            <p className="muted text-sm">
              Current file: <strong>{draft.resume.fileName}</strong>{" "}
              {draft.resume.updatedAt
                ? `(Updated ${new Date(draft.resume.updatedAt).toLocaleString()})`
                : "(Using default bundled PDF)"}
            </p>
            <div className="overflow-hidden rounded-xl border" style={{ borderColor: "var(--line)" }}>
              <iframe
                title="Resume preview"
                src={draft.resume.fileDataUrl || draft.resume.fallbackHref}
                className="h-[460px] w-full bg-white"
              />
            </div>
          </div>
        ) : null}

        {tab === "appearance" ? (
          <div className="space-y-6">
            <div className="panel p-6">
              <h2 className="text-lg font-semibold">Accent Color Preset</h2>
              <p className="muted mt-1 text-sm">Choose the highlight color used across buttons, kickers, and photo ring.</p>
              <div className="mt-4 flex flex-wrap gap-3">
                {(Object.keys(accentPresets) as AccentPreset[]).map((presetKey) => {
                  const preset = accentPresets[presetKey];
                  const active = draft.appearance.accentPreset === presetKey;
                  return (
                    <button
                      key={presetKey}
                      type="button"
                      className="chip inline-flex items-center gap-2 px-3 py-2"
                      data-active={active}
                      onClick={() =>
                        patchDraft((c) => ({
                          ...c,
                          appearance: { ...c.appearance, accentPreset: presetKey },
                        }))
                      }
                    >
                      <span
                        className="h-3.5 w-3.5 rounded-full"
                        style={{ background: preset.swatch }}
                      />
                      {preset.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="panel space-y-3 p-6">
              <h2 className="text-lg font-semibold">Sections Visibility, Order &amp; Headings</h2>
              <p className="muted text-sm">Show, hide, reorder, or rename sections on your public Home page.</p>
              {draft.appearance.sections.map((sec, idx) => (
                <div
                  key={sec.id}
                  className="grid gap-3 rounded-xl border p-4 md:grid-cols-[160px_1fr_auto]"
                  style={{ borderColor: "var(--line)", background: "var(--bg)" }}
                >
                  <div className="flex flex-col gap-1">
                    <span className="font-semibold">{sec.label}</span>
                    <button
                      type="button"
                      className="chip w-fit px-2 py-0.5 text-xs"
                      data-active={sec.visible}
                      onClick={() =>
                        patchDraft((c) => ({
                          ...c,
                          appearance: {
                            ...c.appearance,
                            sections: c.appearance.sections.map((s) =>
                              s.id === sec.id ? { ...s, visible: !s.visible } : s,
                            ),
                          },
                        }))
                      }
                    >
                      {sec.visible ? "Visible" : "Hidden"}
                    </button>
                  </div>
                  <div className="grid gap-2">
                    <input
                      className="field text-sm font-medium"
                      value={sec.heading}
                      onChange={(e) =>
                        patchDraft((c) => ({
                          ...c,
                          appearance: {
                            ...c.appearance,
                            sections: c.appearance.sections.map((s) =>
                              s.id === sec.id ? { ...s, heading: e.target.value } : s,
                            ),
                          },
                        }))
                      }
                    />
                    <input
                      className="field text-xs"
                      value={sec.intro}
                      onChange={(e) =>
                        patchDraft((c) => ({
                          ...c,
                          appearance: {
                            ...c.appearance,
                            sections: c.appearance.sections.map((s) =>
                              s.id === sec.id ? { ...s, intro: e.target.value } : s,
                            ),
                          },
                        }))
                      }
                    />
                  </div>
                  <div className="flex items-start gap-1">
                    <button
                      type="button"
                      className="btn btn-ghost min-h-9 px-2"
                      aria-label={`Move ${sec.label} up`}
                      onClick={() =>
                        patchDraft((c) => ({
                          ...c,
                          appearance: {
                            ...c.appearance,
                            sections: moveItem(c.appearance.sections, idx, idx - 1),
                          },
                        }))
                      }
                    >
                      <ArrowUp size={14} />
                    </button>
                    <button
                      type="button"
                      className="btn btn-ghost min-h-9 px-2"
                      aria-label={`Move ${sec.label} down`}
                      onClick={() =>
                        patchDraft((c) => ({
                          ...c,
                          appearance: {
                            ...c.appearance,
                            sections: moveItem(c.appearance.sections, idx, idx + 1),
                          },
                        }))
                      }
                    >
                      <ArrowDown size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : null}

        {tab === "contact" ? (
          <div className="panel grid gap-4 p-6 md:grid-cols-2">
            <h2 className="text-lg font-semibold md:col-span-2">Contact Details &amp; Social Links</h2>
            <label className="block text-sm">
              <span className="font-medium">Email Address</span>
              <input
                type="email"
                className="field mt-1"
                value={draft.profile.email}
                onChange={(e) => patchDraft((c) => ({ ...c, profile: { ...c.profile, email: e.target.value } }))}
              />
            </label>
            <label className="block text-sm">
              <span className="font-medium">GitHub Username (for Auto Discovery)</span>
              <input
                className="field mt-1"
                value={draft.profile.githubLogin}
                onChange={(e) => patchDraft((c) => ({ ...c, profile: { ...c.profile, githubLogin: e.target.value } }))}
              />
            </label>
            <label className="block text-sm">
              <span className="font-medium">GitHub Profile URL</span>
              <input
                type="url"
                className="field mt-1"
                value={draft.profile.github}
                onChange={(e) => patchDraft((c) => ({ ...c, profile: { ...c.profile, github: e.target.value } }))}
              />
            </label>
            <label className="block text-sm">
              <span className="font-medium">LinkedIn Profile URL</span>
              <input
                type="url"
                className="field mt-1"
                value={draft.profile.linkedin}
                onChange={(e) => patchDraft((c) => ({ ...c, profile: { ...c.profile, linkedin: e.target.value } }))}
              />
            </label>
            <label className="block text-sm md:col-span-2">
              <span className="font-medium">LinkedIn Followers Count (optional)</span>
              <input
                className="field mt-1"
                placeholder="e.g. 250+ (leave blank if you don't want to display a number)"
                value={draft.profile.linkedinFollowers ?? ""}
                onChange={(e) =>
                  patchDraft((c) => ({ ...c, profile: { ...c.profile, linkedinFollowers: e.target.value } }))
                }
              />
              <span className="muted mt-1 block text-xs">
                LinkedIn blocks automatic follower count requests without OAuth, so enter your real count here if you want it displayed on your LinkedIn card.
              </span>
            </label>
            <div className="space-y-3 border-t pt-4 md:col-span-2" style={{ borderColor: "var(--line)" }}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-base font-semibold">Additional Coding &amp; Social Links</h3>
                  <p className="muted text-xs">LeetCode, HackerRank, SkillRack, Twitter (X), or any other profile URL.</p>
                </div>
                <button
                  type="button"
                  className="btn btn-secondary min-h-9 px-3 text-xs"
                  onClick={() =>
                    patchDraft((c) => ({
                      ...c,
                      profile: {
                        ...c.profile,
                        socialLinks: [
                          ...c.profile.socialLinks,
                          { id: `social-${Date.now()}`, label: "", url: "" },
                        ],
                      },
                    }))
                  }
                >
                  <Plus size={14} /> Add Link
                </button>
              </div>
              {draft.profile.socialLinks.map((social) => (
                <div key={social.id} className="grid gap-2 md:grid-cols-[180px_1fr_auto]">
                  <input
                    className="field text-sm"
                    placeholder="Label (e.g. LeetCode)"
                    value={social.label}
                    onChange={(e) =>
                      patchDraft((c) => ({
                        ...c,
                        profile: {
                          ...c.profile,
                          socialLinks: c.profile.socialLinks.map((s) =>
                            s.id === social.id ? { ...s, label: e.target.value } : s,
                          ),
                        },
                      }))
                    }
                  />
                  <input
                    type="url"
                    className="field text-sm"
                    placeholder="https://..."
                    value={social.url}
                    onChange={(e) =>
                      patchDraft((c) => ({
                        ...c,
                        profile: {
                          ...c.profile,
                          socialLinks: c.profile.socialLinks.map((s) =>
                            s.id === social.id ? { ...s, url: e.target.value } : s,
                          ),
                        },
                      }))
                    }
                  />
                  <button
                    type="button"
                    className="btn btn-ghost min-h-10 px-3"
                    aria-label="Remove social link"
                    onClick={() =>
                      patchDraft((c) => ({
                        ...c,
                        profile: {
                          ...c.profile,
                          socialLinks: c.profile.socialLinks.filter((s) => s.id !== social.id),
                        },
                      }))
                    }
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>
            <label className="block text-sm md:col-span-2">
              <span className="font-medium">Contact Form Delivery Endpoint (optional, e.g. Formspree URL)</span>
              <input
                type="url"
                className="field mt-1"
                placeholder="https://formspree.io/f/your-form-id"
                value={draft.profile.contactFormEndpoint}
                onChange={(e) =>
                  patchDraft((c) => ({ ...c, profile: { ...c.profile, contactFormEndpoint: e.target.value } }))
                }
              />
              <span className="muted mt-1 block text-xs">
                When empty, the public Contact section honestly shows email-only instructions instead of a fake form.
              </span>
            </label>
          </div>
        ) : null}

        {tab === "storage" ? (
          <div className="panel space-y-5 p-6">
            <div>
              <h2 className="text-lg font-semibold">Backup, Restore &amp; Reset</h2>
              <p className="muted mt-1 text-sm">
                Export your entire portfolio configuration as JSON, restore a backup, or reset to verified defaults.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  const blob = new Blob([exportJson()], { type: "application/json" });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement("a");
                  a.href = url;
                  a.download = "kalaiselvi-portfolio-backup.json";
                  a.click();
                  URL.revokeObjectURL(url);
                }}
              >
                <Download size={16} /> Export JSON Backup
              </button>
              <input
                ref={importInputRef}
                type="file"
                accept=".json,application/json"
                className="sr-only"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  const text = await file.text();
                  const res = await importJson(text);
                  setStatusMsg({ kind: res.ok ? "ok" : "error", text: res.message });
                  setDirty(false);
                }}
              />
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => importInputRef.current?.click()}
              >
                <Upload size={16} /> Import JSON Backup
              </button>
              {confirmReset ? (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={async () => {
                      await resetPortfolio();
                      setDirty(false);
                      setConfirmReset(false);
                      setStatusMsg({ kind: "ok", text: "Portfolio reset to verified default content." });
                    }}
                  >
                    Confirm Full Reset
                  </button>
                  <button type="button" className="btn btn-ghost" onClick={() => setConfirmReset(false)}>
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={() => setConfirmReset(true)}
                >
                  <RotateCcw size={15} /> Reset to Defaults
                </button>
              )}
            </div>
          </div>
        ) : null}
      </div>
    </section>
  );
}
