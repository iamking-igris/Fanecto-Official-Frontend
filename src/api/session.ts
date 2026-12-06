/**
 * API access-token holder.
 *
 * The backend issues a stateless JWT (HS256, 60-minute TTL) in the
 * `TokenResponse` of register/login; there is no cookie and no refresh
 * endpoint, so the client owns the token.
 *
 * Storage: **sessionStorage** (per tab). This satisfies the session policy —
 * a page refresh within the tab restores the token and `GET /auth/me` can
 * revalidate it — while keeping the token out of `localStorage` (shared across
 * tabs, longer-lived) and never persisting passwords. The tab closing clears
 * it. SSR has no `sessionStorage`; reads degrade to null (signed out), and the
 * authenticated UI only upgrades after the client-side bootstrap runs, so the
 * server-rendered HTML never claims a session it cannot prove.
 */

const STORAGE_KEY = "fanecto.access.token";

function readStoredToken(): string | null {
  try {
    if (typeof sessionStorage === "undefined") return null;
    return sessionStorage.getItem(STORAGE_KEY);
  } catch {
    // Storage unavailable (privacy mode, disabled cookies) — memory-only session.
    return null;
  }
}

let accessToken: string | null = readStoredToken();

/** Current bearer token, or null when signed out. */
export function getAccessToken(): string | null {
  return accessToken;
}

/**
 * Record the token returned by a successful authentication call.
 * Pass null to sign out. Persists for the tab session only.
 */
export function setAccessToken(token: string | null): void {
  accessToken = token;
  try {
    if (typeof sessionStorage === "undefined") return;
    if (token) sessionStorage.setItem(STORAGE_KEY, token);
    else sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    // Fall back to the in-memory value already set above.
  }
}

export function hasAccessToken(): boolean {
  return accessToken !== null;
}

/** Test/seam helper — clears state between cases. */
export function clearAccessToken(): void {
  setAccessToken(null);
}

// ---------------------------------------------------------------------------
// Session-expiry notification
// ---------------------------------------------------------------------------

type UnauthorizedListener = () => void;
const unauthorizedListeners = new Set<UnauthorizedListener>();

/**
 * Subscribe to "backend rejected our credentials" events (HTTP 401).
 * The app bootstrap uses this to drop local session state and route to sign-in.
 * Returns an unsubscribe function.
 */
export function onUnauthorized(listener: UnauthorizedListener): () => void {
  unauthorizedListeners.add(listener);
  return () => unauthorizedListeners.delete(listener);
}

/** Called by the API client when a response is 401. */
export function emitUnauthorized(): void {
  for (const listener of [...unauthorizedListeners]) listener();
}
