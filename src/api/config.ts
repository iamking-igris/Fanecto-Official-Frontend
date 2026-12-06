/**
 * Environment-driven API configuration.
 *
 * The frontend discovers its backend origin from the PUBLIC
 * `VITE_API_BASE_URL` variable. `VITE_`-prefixed variables are the only ones
 * Vite compiles into the browser bundle, which is what keeps backend secrets
 * out of client code.
 *
 * No URL is hardcoded anywhere in this module. The same variable name is used
 * across local, staging and production; only its value differs.
 *
 * Reads are deliberately deferred to call time (rather than a module-level
 * constant) so the value is resolved after environment injection and remains
 * inspectable in tests.
 */

type EnvBag = Record<string, string | undefined>;

/** Vite injects `import.meta.env`; Node (test runners) falls back to `process.env`. */
const viteEnv: EnvBag = (import.meta as unknown as { env?: EnvBag }).env ?? {};

function readVar(name: string): string | undefined {
  const fromVite = viteEnv[name];
  if (typeof fromVite === "string") return fromVite;
  if (typeof process !== "undefined" && typeof process.env?.[name] === "string") {
    return process.env[name];
  }
  return undefined;
}

/**
 * Backend origin, normalised: whitespace stripped and trailing slashes removed.
 * Returns an empty string when the environment declares no backend.
 */
export function apiBaseUrl(): string {
  return (readVar("VITE_API_BASE_URL") ?? "").replace(/\s+/g, "").replace(/\/+$/, "");
}

/**
 * True once this environment declares a backend origin.
 *
 * When false the API client must refuse to issue network calls and surface an
 * explicit "not configured" state instead. The frontend must never fabricate a
 * response to paper over an unreachable or unbuilt backend.
 */
export function isBackendConfigured(): boolean {
  return apiBaseUrl().length > 0;
}
