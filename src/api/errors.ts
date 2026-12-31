/**
 * API error model.
 *
 * Covers HTTP-level failure modes only (status codes, transport problems,
 * timeouts). These are protocol concerns, not product contracts — they stay
 * valid whatever FastAPI returns.
 *
 * `detail` is parsed defensively because FastAPI's default error envelope is
 * `{"detail": ...}`. That envelope is treated as PROVISIONAL and is not yet an
 * agreed contract; see docs/api-contracts/README.md. Never branch product
 * behaviour on a `detail` field without an agreed contract.
 */

/** Failure categories the UI can react to without knowing backend internals. */
export type ApiErrorKind =
  | "not_configured" // no backend origin in this environment
  | "network" // request never completed (DNS, offline, CORS, connection reset)
  | "timeout" // exceeded the request deadline
  | "cancelled" // caller aborted the request deliberately
  | "unauthorized" // 401 — no/invalid/expired session
  | "forbidden" // 403 — authenticated but not permitted
  | "not_found" // 404
  | "conflict" // 409
  | "validation" // 422 (FastAPI pydantic default)
  | "rate_limited" // 429
  | "server" // 5xx
  | "unknown"; // anything else

/** A single field-level validation problem. Shape is provisional. */
export interface ApiFieldError {
  field?: string;
  message: string;
}

export interface ApiErrorInit {
  kind: ApiErrorKind;
  message: string;
  status?: number | null;
  /** Raw response body text. Never surfaced directly to end users. */
  raw?: string | null;
  /** Field-level errors, when the backend supplied them. Shape is provisional. */
  fieldErrors?: ApiFieldError[];
  cause?: unknown;
  retryAfterSeconds?: number;
}

export class ApiError extends Error {
  readonly kind: ApiErrorKind;
  /** HTTP status, or null when the request never reached the backend. */
  readonly status: number | null;
  /** Raw body for diagnostics/logging. Do not render this to users. */
  readonly raw: string | null;
  /** Provisional field errors — not an agreed contract. */
  readonly fieldErrors: ApiFieldError[];
  readonly retryAfterSeconds?: number;

  constructor(init: ApiErrorInit) {
    super(init.message, init.cause === undefined ? undefined : { cause: init.cause });
    this.name = "ApiError";
    this.kind = init.kind;
    this.status = init.status ?? null;
    this.raw = init.raw ?? null;
    this.fieldErrors = init.fieldErrors ?? [];
    this.retryAfterSeconds = init.retryAfterSeconds;
  }

  /** True when retrying the same request could plausibly succeed. */
  get retryable(): boolean {
    return (
      this.kind === "network" ||
      this.kind === "timeout" ||
      this.kind === "server" ||
      this.kind === "not_configured"
    );
  }
}

export function isApiError(e: unknown): e is ApiError {
  return e instanceof ApiError;
}

/** Map an HTTP status to a failure kind. Pure HTTP semantics — no invention. */
export function kindForStatus(status: number): ApiErrorKind {
  if (status === 401) return "unauthorized";
  if (status === 403) return "forbidden";
  if (status === 404) return "not_found";
  if (status === 409) return "conflict";
  if (status === 422) return "validation";
  if (status === 429) return "rate_limited";
  if (status >= 500) return "server";
  if (status >= 400) return "unknown";
  return "unknown";
}

/**
 * User-facing copy for each failure kind.
 * Wording is deliberately non-technical and never exposes server internals.
 */
const KIND_MESSAGE: Record<ApiErrorKind, string> = {
  not_configured: "This isn’t connected to the backend yet.",
  network: "Can’t reach the server. Check your connection and try again.",
  timeout: "That took too long. Please try again.",
  cancelled: "Request cancelled.",
  unauthorized: "Your session has expired. Please sign in again.",
  forbidden: "You don’t have permission to do that.",
  not_found: "We couldn’t find what you were looking for.",
  conflict: "That change conflicts with the current state. Refresh and try again.",
  validation: "Please check the highlighted fields and try again.",
  rate_limited: "Too many attempts. Please wait before trying again.",
  server: "Something went wrong on our side. Please try again.",
  unknown: "Something went wrong. Please try again.",
};

/** Safe end-user message — never leaks raw response bodies. */
export function userMessageFor(kind: ApiErrorKind): string {
  return KIND_MESSAGE[kind];
}

/**
 * Message from the agreed Fanecto envelope `{ error: { code, message, details } }`.
 * Returns null when the body is missing, unrelated, or looks like a server dump.
 */
export function readErrorEnvelopeMessage(raw: string | null): string | null {
  if (!raw) return null;
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!parsed || typeof parsed !== "object") return null;
  const error = (parsed as { error?: unknown }).error;
  if (!error || typeof error !== "object") return null;
  const message = (error as { message?: unknown }).message;
  if (typeof message !== "string") return null;
  const trimmed = message.trim();
  if (!trimmed || trimmed.length > 300) return null;
  if (/traceback|sqlalchemy|internal server error/i.test(trimmed)) return null;
  return trimmed;
}

/** Best-effort extraction of field errors from an unagreed response envelope. */
export function parseFieldErrors(raw: string | null): ApiFieldError[] {
  if (!raw) return [];
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return [];
  }
  if (!parsed || typeof parsed !== "object") return [];

  const container = parsed as Record<string, unknown>;
  // FastAPI default: { detail: string } or { detail: [{ loc, msg }, ...] }
  const detail = container.detail ?? container.errors;
  if (typeof detail === "string") return [{ message: detail }];
  if (!Array.isArray(detail)) return [];

  const out: ApiFieldError[] = [];
  for (const entry of detail) {
    if (!entry || typeof entry !== "object") continue;
    const e = entry as Record<string, unknown>;
    const message = typeof e.msg === "string" ? e.msg : typeof e.message === "string" ? e.message : null;
    if (!message) continue;
    // pydantic `loc` is ["body","field","nested"] — drop the transport prefix.
    const loc = Array.isArray(e.loc) ? e.loc.filter((x) => typeof x === "string") : [];
    const field = loc.length > 1 ? loc.slice(1).join(".") : loc.length === 1 ? String(loc[0]) : undefined;
    out.push(field ? { field, message } : { message });
  }
  return out;
}
