import type { PortfolioData } from "../types";

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL?.trim() ?? "";
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim() ?? "";
const PORTFOLIO_TABLE = "portfolio_state";
const PORTFOLIO_ROW_ID = "main";
const SESSION_KEY = "kalaiselvi_supabase_session_v1";

export interface SupabaseSession {
  access_token: string;
  refresh_token?: string;
  expires_at?: number;
  user: {
    id: string;
    email?: string;
  };
}

export const isSupabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);

function baseHeaders(token?: string): HeadersInit {
  const headers: Record<string, string> = {
    apikey: SUPABASE_ANON_KEY,
    "Content-Type": "application/json",
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  } else if (SUPABASE_ANON_KEY) {
    headers.Authorization = `Bearer ${SUPABASE_ANON_KEY}`;
  }
  return headers;
}

export function getStoredSupabaseSession(): SupabaseSession | null {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as SupabaseSession;
    if (!parsed.access_token) return null;
    if (parsed.expires_at && Date.now() / 1000 > parsed.expires_at) {
      sessionStorage.removeItem(SESSION_KEY);
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function clearSupabaseSession(): void {
  try {
    sessionStorage.removeItem(SESSION_KEY);
  } catch {
    /* Ignore. */
  }
}

export async function signInWithSupabase(email: string, password: string): Promise<SupabaseSession> {
  if (!isSupabaseConfigured) {
    throw new Error("Supabase environment variables are not configured.");
  }
  const response = await fetch(`${SUPABASE_URL}/auth/v1/token?grant_type=password`, {
    method: "POST",
    headers: baseHeaders(),
    body: JSON.stringify({ email, password }),
  });
  const json = await response.json();
  if (!response.ok) {
    throw new Error(json?.error_description || json?.msg || "Invalid email or password.");
  }
  const session: SupabaseSession = {
    access_token: json.access_token,
    refresh_token: json.refresh_token,
    expires_at: json.expires_at ?? Math.floor(Date.now() / 1000) + (json.expires_in ?? 3600),
    user: {
      id: json.user?.id ?? "",
      email: json.user?.email,
    },
  };
  sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
  return session;
}

export async function signOutSupabase(): Promise<void> {
  const session = getStoredSupabaseSession();
  if (isSupabaseConfigured && session?.access_token) {
    try {
      await fetch(`${SUPABASE_URL}/auth/v1/logout`, {
        method: "POST",
        headers: baseHeaders(session.access_token),
      });
    } catch {
      /* Ignore logout network failures. */
    }
  }
  clearSupabaseSession();
}

export async function fetchRemotePortfolio(): Promise<PortfolioData | null> {
  if (!isSupabaseConfigured) return null;
  try {
    const response = await fetch(
      `${SUPABASE_URL}/rest/v1/${PORTFOLIO_TABLE}?id=eq.${PORTFOLIO_ROW_ID}&select=payload`,
      { headers: baseHeaders() },
    );
    if (!response.ok) return null;
    const rows = (await response.json()) as Array<{ payload?: PortfolioData }>;
    return rows?.[0]?.payload ?? null;
  } catch {
    return null;
  }
}

export async function saveRemotePortfolio(
  payload: PortfolioData,
  accessToken: string,
): Promise<void> {
  if (!isSupabaseConfigured) {
    throw new Error("Supabase is not configured.");
  }
  const response = await fetch(`${SUPABASE_URL}/rest/v1/${PORTFOLIO_TABLE}`, {
    method: "POST",
    headers: {
      ...baseHeaders(accessToken),
      Prefer: "resolution=merge-duplicates,return=minimal",
    },
    body: JSON.stringify({
      id: PORTFOLIO_ROW_ID,
      payload,
      updated_at: new Date().toISOString(),
    }),
  });
  if (!response.ok) {
    const text = await response.text();
    throw new Error(text || `Failed to save portfolio to Supabase (${response.status}).`);
  }
}

export async function uploadFileToSupabaseStorage(
  bucket: "portfolio-assets",
  path: string,
  file: File | Blob,
  accessToken: string,
): Promise<string> {
  if (!isSupabaseConfigured) {
    throw new Error("Supabase is not configured.");
  }
  const cleanPath = path.replace(/^\/+/, "");
  const response = await fetch(`${SUPABASE_URL}/storage/v1/object/${bucket}/${cleanPath}`, {
    method: "POST",
    headers: {
      apikey: SUPABASE_ANON_KEY,
      Authorization: `Bearer ${accessToken}`,
      "x-upsert": "true",
      "Content-Type": file.type || "application/octet-stream",
    },
    body: file,
  });
  if (!response.ok) {
    const text = await response.text();
    throw new Error(text || `Upload failed (${response.status}).`);
  }
  return `${SUPABASE_URL}/storage/v1/object/public/${bucket}/${cleanPath}`;
}
