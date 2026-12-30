import { openDB, type IDBPDatabase } from "idb";
import type { AppDatabaseState } from "@/types";

const DB_NAME = "ai-mastery-365-db";
const DB_VERSION = 1;
const STORE_NAME = "app_state";
const STATE_KEY = "primary";
const LS_FALLBACK_KEY = "ai_mastery_365_state_v1";

let dbPromise: Promise<IDBPDatabase> | null = null;

function getDb(): Promise<IDBPDatabase> {
  if (!dbPromise) {
    dbPromise = openDB(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME);
        }
      },
    });
  }
  return dbPromise;
}

export async function loadLocalState(): Promise<AppDatabaseState | null> {
  if (typeof window === "undefined") return null;
  try {
    const db = await getDb();
    const record = await db.get(STORE_NAME, STATE_KEY);
    if (record) return record as AppDatabaseState;
  } catch {
    // Fallback to localStorage if IndexedDB is unavailable
  }

  try {
    const raw = window.localStorage.getItem(LS_FALLBACK_KEY);
    if (raw) return JSON.parse(raw) as AppDatabaseState;
  } catch {
    return null;
  }
  return null;
}

export async function saveLocalState(state: AppDatabaseState): Promise<void> {
  if (typeof window === "undefined") return;
  try {
    const db = await getDb();
    await db.put(STORE_NAME, state, STATE_KEY);
  } catch {
    // Ignore IDB failure and persist to localStorage fallback
  }
  try {
    // Store lightweight mirror or full backup in localStorage if within quota
    window.localStorage.setItem(LS_FALLBACK_KEY, JSON.stringify(state));
  } catch {
    // Quota exceeded if large attachments exist; IndexedDB holds full state
  }
}

export async function clearLocalState(): Promise<void> {
  if (typeof window === "undefined") return;
  try {
    const db = await getDb();
    await db.delete(STORE_NAME, STATE_KEY);
  } catch {
    // ignore
  }
  try {
    window.localStorage.removeItem(LS_FALLBACK_KEY);
  } catch {
    // ignore
  }
}
