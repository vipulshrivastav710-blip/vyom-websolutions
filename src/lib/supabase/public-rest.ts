/**
 * Lightweight, zero-dependency public REST fetcher for read-only Supabase tables.
 * Avoids bundling the full @supabase/supabase-js SDK (~243 KB) on public pages
 * while providing memory + sessionStorage stale-while-revalidate caching.
 */

const SUPABASE_URL = (process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() ?? "").replace(/\/+$/, "");
const SUPABASE_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() ?? "";

export function isPublicSupabaseConfigured(): boolean {
  return Boolean(
    SUPABASE_URL &&
      SUPABASE_KEY &&
      SUPABASE_URL.startsWith("https://") &&
      !SUPABASE_URL.includes("YOUR_PROJECT_REF") &&
      !SUPABASE_KEY.includes("YOUR_SUPABASE"),
  );
}

export function getPublicSupabaseUrl(): string {
  return SUPABASE_URL;
}

export function getPublicSupabaseAnonKey(): string {
  return SUPABASE_KEY;
}

export function getPublicSupabaseOrigin(): string | null {
  if (!isPublicSupabaseConfigured()) return null;
  try {
    return new URL(SUPABASE_URL).origin;
  } catch {
    return null;
  }
}

interface CacheEntry<T> {
  data: T;
  timestamp: number;
}

const memoryCache = new Map<string, CacheEntry<unknown>>();
const inflightRequests = new Map<string, Promise<unknown>>();
const DEFAULT_TTL_MS = 120_000; // 2 minutes fresh window

export function readCachedValue<T>(key: string): CacheEntry<T> | null {
  const mem = memoryCache.get(key);
  if (mem) return mem as CacheEntry<T>;

  if (typeof window === "undefined") return null;
  try {
    const raw = window.sessionStorage.getItem(`vyom_cache:${key}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CacheEntry<T>;
    if (!parsed || typeof parsed.timestamp !== "number") return null;
    memoryCache.set(key, parsed);
    return parsed;
  } catch {
    return null;
  }
}

function writeCachedValue<T>(key: string, data: T): void {
  const entry: CacheEntry<T> = { data, timestamp: Date.now() };
  memoryCache.set(key, entry);
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(`vyom_cache:${key}`, JSON.stringify(entry));
  } catch {
    // ignore storage quota / privacy mode errors
  }
}

export function invalidatePublicCache(prefix?: string): void {
  if (!prefix) {
    memoryCache.clear();
    inflightRequests.clear();
    if (typeof window !== "undefined") {
      try {
        const toRemove: string[] = [];
        for (let i = 0; i < window.sessionStorage.length; i++) {
          const k = window.sessionStorage.key(i);
          if (k?.startsWith("vyom_cache:")) toRemove.push(k);
        }
        for (const k of toRemove) window.sessionStorage.removeItem(k);
      } catch {
        // ignore
      }
    }
    return;
  }

  for (const k of Array.from(memoryCache.keys())) {
    if (k.startsWith(prefix)) memoryCache.delete(k);
  }
  for (const k of Array.from(inflightRequests.keys())) {
    if (k.startsWith(prefix)) inflightRequests.delete(k);
  }
  if (typeof window !== "undefined") {
    try {
      const toRemove: string[] = [];
      for (let i = 0; i < window.sessionStorage.length; i++) {
        const k = window.sessionStorage.key(i);
        if (k?.startsWith(`vyom_cache:${prefix}`)) toRemove.push(k);
      }
      for (const k of toRemove) window.sessionStorage.removeItem(k);
    } catch {
      // ignore
    }
  }
}

export async function fetchPublicRestJson<T>(
  cacheKey: string,
  pathWithQuery: string,
  options?: { ttlMs?: number; timeoutMs?: number },
): Promise<T | null> {
  if (!isPublicSupabaseConfigured()) return null;

  const ttlMs = options?.ttlMs ?? DEFAULT_TTL_MS;
  const cached = readCachedValue<T>(cacheKey);
  if (cached && Date.now() - cached.timestamp < ttlMs) {
    return cached.data;
  }

  const existing = inflightRequests.get(cacheKey);
  if (existing) {
    return existing as Promise<T | null>;
  }

  const timeoutMs = options?.timeoutMs ?? 4500;
  const requestPromise = (async (): Promise<T | null> => {
    const controller = new AbortController();
    const timer =
      typeof window !== "undefined"
        ? window.setTimeout(() => controller.abort(), timeoutMs)
        : null;

    try {
      const res = await fetch(`${SUPABASE_URL}/rest/v1/${pathWithQuery}`, {
        method: "GET",
        headers: {
          apikey: SUPABASE_KEY,
          Accept: "application/json",
        },
        signal: controller.signal,
      });
      if (!res.ok) return cached?.data ?? null;
      const data = (await res.json()) as T;
      writeCachedValue(cacheKey, data);
      return data;
    } catch {
      return cached?.data ?? null;
    } finally {
      if (timer !== null) window.clearTimeout(timer);
      inflightRequests.delete(cacheKey);
    }
  })();

  inflightRequests.set(cacheKey, requestPromise);
  return requestPromise;
}
