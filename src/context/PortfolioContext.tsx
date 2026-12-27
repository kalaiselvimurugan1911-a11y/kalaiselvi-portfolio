import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { PortfolioData } from "../types";
import { accentPresets, defaultPortfolio } from "../data/defaultPortfolio";
import { clearLocalPortfolio, loadLocalPortfolio, saveLocalPortfolio } from "../lib/storage";
import {
  clearSupabaseSession,
  fetchRemotePortfolio,
  getStoredSupabaseSession,
  isSupabaseConfigured,
  saveRemotePortfolio,
  signInWithSupabase,
  signOutSupabase,
  uploadFileToSupabaseStorage,
  type SupabaseSession,
} from "../lib/supabase";
import { useTheme } from "./ThemeContext";

const LOCAL_ADMIN_SESSION_KEY = "kalaiselvi_local_admin_session_v1";

export type StorageMode = "supabase" | "local-indexeddb" | "local-storage";

interface AuthState {
  isAuthenticated: boolean;
  email: string | null;
  mode: "supabase" | "local-dev" | "none";
}

interface PortfolioContextValue {
  data: PortfolioData;
  loading: boolean;
  storageMode: StorageMode;
  supabaseConfigured: boolean;
  auth: AuthState;
  lastSavedMessage: string | null;
  savePortfolio: (next: PortfolioData) => Promise<{ ok: boolean; message: string }>;
  resetPortfolio: () => Promise<void>;
  exportJson: () => string;
  importJson: (jsonText: string) => Promise<{ ok: boolean; message: string }>;
  loginSupabase: (email: string, password: string) => Promise<{ ok: boolean; message: string }>;
  enterLocalDevAdmin: () => void;
  logout: () => Promise<void>;
  uploadAsset: (path: string, file: File | Blob) => Promise<string | null>;
}

const PortfolioContext = createContext<PortfolioContextValue | null>(null);

function mergeWithDefaults(incoming: Partial<PortfolioData> | null | undefined): PortfolioData {
  if (!incoming) return defaultPortfolio;
  return {
    ...defaultPortfolio,
    ...incoming,
    profile: {
      ...defaultPortfolio.profile,
      ...(incoming.profile ?? {}),
      socialLinks:
        Array.isArray(incoming.profile?.socialLinks) && incoming.profile.socialLinks.length > 0
          ? incoming.profile.socialLinks
          : defaultPortfolio.profile.socialLinks,
    },
    resume: { ...defaultPortfolio.resume, ...(incoming.resume ?? {}) },
    appearance: {
      ...defaultPortfolio.appearance,
      ...(incoming.appearance ?? {}),
      sections:
        Array.isArray(incoming.appearance?.sections) && incoming.appearance.sections.length > 0
          ? incoming.appearance.sections
          : defaultPortfolio.appearance.sections,
    },
    skills: Array.isArray(incoming.skills) ? incoming.skills : defaultPortfolio.skills,
    heroStats:
      Array.isArray(incoming.heroStats) && incoming.heroStats.length > 0
        ? incoming.heroStats
        : defaultPortfolio.heroStats,
    learningFocus: Array.isArray(incoming.learningFocus)
      ? incoming.learningFocus
      : defaultPortfolio.learningFocus,
    education: Array.isArray(incoming.education) ? incoming.education : defaultPortfolio.education,
    experiences: Array.isArray(incoming.experiences)
      ? incoming.experiences
      : defaultPortfolio.experiences,
    activities: Array.isArray(incoming.activities)
      ? incoming.activities
      : defaultPortfolio.activities,
    projects: Array.isArray(incoming.projects)
      ? incoming.projects.filter((p) => p.slug !== "zomato-restaurant-analytics")
      : defaultPortfolio.projects,
    certificates: Array.isArray(incoming.certificates)
      ? incoming.certificates
      : defaultPortfolio.certificates,
    hiddenGithubRepos: Array.isArray(incoming.hiddenGithubRepos)
      ? incoming.hiddenGithubRepos
      : [],
    featuredGithubRepos: Array.isArray(incoming.featuredGithubRepos)
      ? incoming.featuredGithubRepos
      : [],
  };
}

export function PortfolioProvider({ children }: { children: ReactNode }) {
  const { theme } = useTheme();
  const [data, setData] = useState<PortfolioData>(defaultPortfolio);
  const [loading, setLoading] = useState(true);
  const [storageMode, setStorageMode] = useState<StorageMode>(
    isSupabaseConfigured ? "supabase" : "local-indexeddb",
  );
  const [lastSavedMessage, setLastSavedMessage] = useState<string | null>(null);
  const [supabaseSession, setSupabaseSession] = useState<SupabaseSession | null>(() =>
    getStoredSupabaseSession(),
  );
  const [localDevSignedIn, setLocalDevSignedIn] = useState<boolean>(() => {
    if (isSupabaseConfigured) return false;
    try {
      return sessionStorage.getItem(LOCAL_ADMIN_SESSION_KEY) === "true";
    } catch {
      return false;
    }
  });

  useEffect(() => {
    let active = true;
    async function hydrate() {
      try {
        if (isSupabaseConfigured) {
          const remote = await fetchRemotePortfolio();
          if (active && remote) {
            setData(mergeWithDefaults(remote));
            setStorageMode("supabase");
            setLoading(false);
            return;
          }
        }
        const local = await loadLocalPortfolio();
        if (active && local) {
          setData(mergeWithDefaults(local));
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    hydrate();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const preset = accentPresets[data.appearance.accentPreset] ?? accentPresets.crimson;
    document.documentElement.style.setProperty(
      "--accent",
      theme === "light" ? preset.light : preset.dark,
    );
  }, [data.appearance.accentPreset, theme]);

  const savePortfolio = useCallback(
    async (next: PortfolioData): Promise<{ ok: boolean; message: string }> => {
      const stamped: PortfolioData = { ...next, updatedAt: new Date().toISOString() };
      if (isSupabaseConfigured) {
        if (!supabaseSession?.access_token) {
          return {
            ok: false,
            message: "You must be signed in with your admin account to save changes to Supabase.",
          };
        }
        try {
          await saveRemotePortfolio(stamped, supabaseSession.access_token);
          await saveLocalPortfolio(stamped);
          setData(stamped);
          setStorageMode("supabase");
          const msg = "Saved to Supabase (live database) and cached locally.";
          setLastSavedMessage(msg);
          return { ok: true, message: msg };
        } catch (err) {
          return {
            ok: false,
            message: err instanceof Error ? err.message : "Failed to save to Supabase.",
          };
        }
      }

      try {
        const mode = await saveLocalPortfolio(stamped);
        setData(stamped);
        setStorageMode(mode === "indexeddb" ? "local-indexeddb" : "local-storage");
        const msg =
          "Saved in this browser (local development mode). Connect Supabase for permanent cloud persistence across devices.";
        setLastSavedMessage(msg);
        return { ok: true, message: msg };
      } catch (err) {
        return {
          ok: false,
          message: err instanceof Error ? err.message : "Failed to save changes locally.",
        };
      }
    },
    [supabaseSession],
  );

  const resetPortfolio = useCallback(async () => {
    await clearLocalPortfolio();
    const fresh: PortfolioData = { ...defaultPortfolio, updatedAt: new Date().toISOString() };
    setData(fresh);
    if (isSupabaseConfigured && supabaseSession?.access_token) {
      await saveRemotePortfolio(fresh, supabaseSession.access_token);
    }
    setLastSavedMessage("Reset portfolio to default verified content.");
  }, [supabaseSession]);

  const exportJson = useCallback(() => JSON.stringify(data, null, 2), [data]);

  const importJson = useCallback(
    async (jsonText: string): Promise<{ ok: boolean; message: string }> => {
      try {
        const parsed = JSON.parse(jsonText) as Partial<PortfolioData>;
        const merged = mergeWithDefaults(parsed);
        return await savePortfolio(merged);
      } catch {
        return { ok: false, message: "Invalid JSON backup file." };
      }
    },
    [savePortfolio],
  );

  const loginSupabase = useCallback(async (email: string, password: string) => {
    try {
      const session = await signInWithSupabase(email, password);
      setSupabaseSession(session);
      setLocalDevSignedIn(false);
      return { ok: true, message: "Signed in successfully." };
    } catch (err) {
      return {
        ok: false,
        message: err instanceof Error ? err.message : "Sign in failed.",
      };
    }
  }, []);

  const enterLocalDevAdmin = useCallback(() => {
    if (isSupabaseConfigured) return;
    setLocalDevSignedIn(true);
    try {
      sessionStorage.setItem(LOCAL_ADMIN_SESSION_KEY, "true");
    } catch {
      /* Ignore. */
    }
  }, []);

  const logout = useCallback(async () => {
    if (supabaseSession) {
      await signOutSupabase();
    } else {
      clearSupabaseSession();
    }
    setSupabaseSession(null);
    setLocalDevSignedIn(false);
    try {
      sessionStorage.removeItem(LOCAL_ADMIN_SESSION_KEY);
    } catch {
      /* Ignore. */
    }
  }, [supabaseSession]);

  const uploadAsset = useCallback(
    async (path: string, file: File | Blob): Promise<string | null> => {
      if (isSupabaseConfigured && supabaseSession?.access_token) {
        return await uploadFileToSupabaseStorage(
          "portfolio-assets",
          path,
          file,
          supabaseSession.access_token,
        );
      }
      return null;
    },
    [supabaseSession],
  );

  const auth: AuthState = useMemo(() => {
    if (isSupabaseConfigured) {
      return {
        isAuthenticated: Boolean(supabaseSession?.access_token),
        email: supabaseSession?.user.email ?? null,
        mode: supabaseSession ? "supabase" : "none",
      };
    }
    return {
      isAuthenticated: localDevSignedIn,
      email: localDevSignedIn ? "Local Development Session" : null,
      mode: localDevSignedIn ? "local-dev" : "none",
    };
  }, [localDevSignedIn, supabaseSession]);

  const value = useMemo<PortfolioContextValue>(
    () => ({
      data,
      loading,
      storageMode,
      supabaseConfigured: isSupabaseConfigured,
      auth,
      lastSavedMessage,
      savePortfolio,
      resetPortfolio,
      exportJson,
      importJson,
      loginSupabase,
      enterLocalDevAdmin,
      logout,
      uploadAsset,
    }),
    [
      data,
      loading,
      storageMode,
      auth,
      lastSavedMessage,
      savePortfolio,
      resetPortfolio,
      exportJson,
      importJson,
      loginSupabase,
      enterLocalDevAdmin,
      logout,
      uploadAsset,
    ],
  );

  return <PortfolioContext.Provider value={value}>{children}</PortfolioContext.Provider>;
}

export function usePortfolio() {
  const ctx = useContext(PortfolioContext);
  if (!ctx) throw new Error("usePortfolio must be used within PortfolioProvider");
  return ctx;
}
