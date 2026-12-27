import type { PortfolioData } from "../types";

const DB_NAME = "kalaiselvi_portfolio_db";
const DB_VERSION = 1;
const STORE_NAME = "portfolio";
const RECORD_KEY = "state_v2";
const LOCAL_FALLBACK_KEY = "kalaiselvi_portfolio_fallback_v2";

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === "undefined") {
      reject(new Error("IndexedDB unavailable"));
      return;
    }
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error("Failed to open IndexedDB"));
  });
}

export async function loadLocalPortfolio(): Promise<PortfolioData | null> {
  try {
    const db = await openDb();
    const result = await new Promise<PortfolioData | undefined>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readonly");
      const req = tx.objectStore(STORE_NAME).get(RECORD_KEY);
      req.onsuccess = () => resolve(req.result as PortfolioData | undefined);
      req.onerror = () => reject(req.error);
    });
    db.close();
    if (result) return result;
  } catch {
    /* Fall back to localStorage for environments without IndexedDB. */
  }

  try {
    const raw = localStorage.getItem(LOCAL_FALLBACK_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as PortfolioData;
  } catch {
    return null;
  }
}

export async function saveLocalPortfolio(data: PortfolioData): Promise<"indexeddb" | "localstorage"> {
  try {
    const db = await openDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readwrite");
      const req = tx.objectStore(STORE_NAME).put(data, RECORD_KEY);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
    db.close();
    return "indexeddb";
  } catch {
    localStorage.setItem(LOCAL_FALLBACK_KEY, JSON.stringify(data));
    return "localstorage";
  }
}

export async function clearLocalPortfolio(): Promise<void> {
  try {
    const db = await openDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readwrite");
      const req = tx.objectStore(STORE_NAME).delete(RECORD_KEY);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
    db.close();
  } catch {
    /* Ignore. */
  }
  try {
    localStorage.removeItem(LOCAL_FALLBACK_KEY);
  } catch {
    /* Ignore. */
  }
}

export function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") resolve(reader.result);
      else reject(new Error("Could not read file as data URL."));
    };
    reader.onerror = () => reject(new Error("File reading failed."));
    reader.readAsDataURL(file);
  });
}

export function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

export function isValidHttpUrl(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return true;
  try {
    const url = new URL(trimmed);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}
