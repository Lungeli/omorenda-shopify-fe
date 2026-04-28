const DEFAULT_API_BASE_URL = "http://localhost:8001/api";

export const API_BASE_URL: string =
  (import.meta.env.VITE_API_BASE_URL as string | undefined) || DEFAULT_API_BASE_URL;

export const TOKEN_EXPIRY_KEY = "token_expires_at";
export const TOKEN_MAX_AGE_SEC = 60 * 60; // should match backend access token age

export function resetTokenExpiry() {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(TOKEN_EXPIRY_KEY, String(Date.now() + TOKEN_MAX_AGE_SEC * 1000));
}

function isTokenExpired(): boolean {
  if (typeof window === "undefined") return false;
  const expiresAt = Number(window.localStorage.getItem(TOKEN_EXPIRY_KEY) || "0");
  return !expiresAt || Date.now() >= expiresAt;
}

async function attemptRefresh(): Promise<void> {
  const res = await fetch(`${API_BASE_URL}/auth/refresh-token`, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
  });
  if (!res.ok) {
    throw new Error("Refresh token failed");
  }
  resetTokenExpiry();
}

export async function fetchJson<T>(input: string, init?: RequestInit): Promise<T> {
  // Proactively refresh if expired (Skinhappy-like behavior).
  if (typeof window !== "undefined" && isTokenExpired() && !String(input).includes("/auth/")) {
    try {
      await attemptRefresh();
    } catch {
      // ignore here; request may still succeed or fail with 401
    }
  }

  const res = await fetch(input, { ...init, credentials: "include" });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`${res.status} ${res.statusText}${text ? ` - ${text}` : ""}`.slice(0, 800));
  }
  return (await res.json()) as T;
}

