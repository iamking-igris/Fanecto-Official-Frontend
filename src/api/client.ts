/**
 * Central Fanecto API client.
 *
 * Every backend call in this application goes through here. Nothing else in
 * `src/` may call `fetch` against the API origin.
 *
 * Guarantees:
 *  - base URL comes from `VITE_API_BASE_URL` (never hardcoded)
 *  - no API keys or backend secrets exist in this file or any caller
 *  - a bearer token is attached only when the caller opts in
 *  - every failure rejects with an `ApiError` carrying a safe `kind`
 *  - requests are cancellable (`signal`) and time out on a deadline
 *  - a 401 clears the token and notifies subscribers exactly once per response
 *
 * This module defines transport only. Endpoint paths and payload shapes live in
 * the per-domain service modules under `src/api/services/`, and are only added
 * once the corresponding backend contract is agreed.
 */

import {
  apiBaseUrl,
  apiConfigurationErrorMessage,
  isBackendConfigured,
} from "./config.ts";
import {
  ApiError,
  kindForStatus,
  parseFieldErrors,
  readErrorEnvelopeMessage,
  userMessageFor,
  type ApiErrorKind,
} from "./errors.ts";
import { emitUnauthorized, getAccessToken, setAccessToken } from "./session.ts";

export type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

/** Default deadline for a single request. */
export const DEFAULT_TIMEOUT_MS = 15_000;

export interface RequestOptions {
  method?: HttpMethod;
  /** Path relative to the API origin, e.g. `"/properties"`. Must NOT be hardcoded. */
  path: string;
  /** Query parameters; `undefined`/`null` entries are dropped. */
  query?: Record<string, string | number | boolean | undefined | null>;
  /** JSON-serialised request body. */
  body?: unknown;
  /** Caller-controlled cancellation, composed with the internal timeout. */
  signal?: AbortSignal;
  /** Per-request deadline override. */
  timeoutMs?: number;
  /** Extra headers. Never use for secrets. */
  headers?: Record<string, string>;
  /**
   * Attach the bearer token. Defaults to true — flip off only for genuinely
   * pre-auth endpoints (e.g. login, register).
   */
  auth?: boolean;
  /**
   * Expected response encoding.
   * - "json" (default): parse as JSON
   * - "text": return raw text
   * - "none": skip body parsing (204 / no content)
   */
  responseType?: "json" | "text" | "none";
}

/** Standard envelope: payload plus whether the backend defined a contract. */
export interface ApiResult<T> {
  data: T;
  status: number;
}

export class ApiNotConfiguredError extends ApiError {
  constructor(message = apiConfigurationErrorMessage()) {
    super({ kind: "not_configured", message, status: null });
    this.name = "ApiNotConfiguredError";
  }
}

function buildUrl(path: string, query: RequestOptions["query"]): string {
  const base = apiBaseUrl();
  const normalisedPath = path.startsWith("/") ? path : `/${path}`;
  // apiBaseUrl() has no trailing slash, so simple concatenation is safe.
  const url = new URL(`${base}${normalisedPath}`);
  if (query) {
    for (const [key, value] of Object.entries(query)) {
      if (value === undefined || value === null) continue;
      url.searchParams.set(key, String(value));
    }
  }
  return url.toString();
}

/** Compose caller cancellation with the timeout deadline. */
function composeSignal(
  callerSignal: AbortSignal | undefined,
  timeoutMs: number,
): { signal: AbortSignal; dispose: () => void; timedOut: () => boolean } {
  const controller = new AbortController();
  let didTimeout = false;

  const timer = setTimeout(() => {
    didTimeout = true;
    controller.abort();
  }, timeoutMs);

  const onCallerAbort = () => controller.abort();
  if (callerSignal) {
    if (callerSignal.aborted) controller.abort();
    else callerSignal.addEventListener("abort", onCallerAbort, { once: true });
  }

  return {
    signal: controller.signal,
    dispose: () => {
      clearTimeout(timer);
      callerSignal?.removeEventListener("abort", onCallerAbort);
    },
    timedOut: () => didTimeout,
  };
}

function transportError(kind: ApiErrorKind, cause: unknown): ApiError {
  return new ApiError({ kind, message: userMessageFor(kind), status: null, cause });
}

/**
 * Perform an API request.
 *
 * Resolves with the parsed body (or `ApiResult` for non-JSON types).
 * Rejects with `ApiError` for every failure mode.
 */
export async function request<T = unknown>(options: RequestOptions): Promise<T> {
  const {
    method = "GET",
    path,
    query,
    body,
    signal,
    timeoutMs = DEFAULT_TIMEOUT_MS,
    headers = {},
    auth = true,
    responseType = "json",
  } = options;

  if (!isBackendConfigured()) throw new ApiNotConfiguredError();

  const url = buildUrl(path, query);

  const requestHeaders: Record<string, string> = { Accept: "application/json", ...headers };
  if (body !== undefined && requestHeaders["Content-Type"] === undefined) {
    requestHeaders["Content-Type"] = "application/json";
  }
  if (auth) {
    const token = getAccessToken();
    if (token) requestHeaders.Authorization = `Bearer ${token}`;
  }

  const { signal: composed, dispose, timedOut } = composeSignal(signal, timeoutMs);

  let response: Response;
  try {
    response = await fetch(url, {
      method,
      headers: requestHeaders,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: composed,
    });
  } catch (cause) {
    // Caller-initiated abort must not be reported as a failure to the user.
    if (signal?.aborted && !timedOut()) {
      dispose();
      throw transportError("cancelled", cause);
    }
    if (timedOut()) {
      dispose();
      throw transportError("timeout", cause);
    }
    dispose();
    throw transportError("network", cause);
  } finally {
    dispose();
  }

  return handleResponse<T>(response, responseType);
}

async function handleResponse<T>(response: Response, responseType: RequestOptions["responseType"]): Promise<T> {
  const { status } = response;

  // Auth failure: drop the token so the app cannot keep using a dead session.
  if (status === 401) {
    setAccessToken(null);
    emitUnauthorized();
  }

  let raw: string | null = null;
  if (responseType !== "none") {
    try {
      raw = await response.text();
    } catch {
      raw = null;
    }
  }

  if (!response.ok) {
    const fieldErrors = status === 422 ? parseFieldErrors(raw) : [];
    const kind = kindForStatus(status);
    // 5xx stays on the generic copy so a traceback in `error.message` never
    // reaches the toast. 4xx prefers the agreed envelope, then field errors.
    const envelopeMessage = status < 500 ? readErrorEnvelopeMessage(raw) : null;
    const message =
      fieldErrors.length > 0 ? fieldErrors[0].message : envelopeMessage ?? userMessageFor(kind);
    const retry = Number(response.headers.get("Retry-After"));
    const retryAfterSeconds = status === 429 && Number.isSafeInteger(retry) && retry > 0 ? retry : undefined;
    throw new ApiError({ kind, message, status, raw, fieldErrors, retryAfterSeconds });
  }

  if (responseType === "none" || status === 204 || raw === null || raw === "") {
    return undefined as T;
  }

  if (responseType === "text") return raw as unknown as T;

  try {
    return JSON.parse(raw) as T;
  } catch (cause) {
    throw new ApiError({
      kind: "server",
      message: userMessageFor("server"),
      status,
      raw,
      cause,
    });
  }
}

/** Verb helpers. Thin wrappers so call sites read clearly. */
export const api = {
  get: <T = unknown>(path: string, options: Omit<RequestOptions, "path" | "method" | "body"> = {}) =>
    request<T>({ ...options, path, method: "GET" }),

  post: <T = unknown>(path: string, body?: unknown, options: Omit<RequestOptions, "path" | "method" | "body"> = {}) =>
    request<T>({ ...options, path, method: "POST", body }),

  put: <T = unknown>(path: string, body?: unknown, options: Omit<RequestOptions, "path" | "method" | "body"> = {}) =>
    request<T>({ ...options, path, method: "PUT", body }),

  patch: <T = unknown>(path: string, body?: unknown, options: Omit<RequestOptions, "path" | "method" | "body"> = {}) =>
    request<T>({ ...options, path, method: "PATCH", body }),

  delete: <T = unknown>(path: string, options: Omit<RequestOptions, "path" | "method" | "body"> = {}) =>
    request<T>({ ...options, path, method: "DELETE" }),
};

export interface UploadOptions {
  /** Absolute URL returned by POST /uploads/presign (may be off-origin for R2). */
  url: string;
  method?: "PUT" | "POST";
  /** Raw body: a File/Blob works directly; headers must include Content-Type. */
  bytes: BodyInit;
  /** Headers from the presign slot (Content-Type, X-Max-Bytes …). */
  headers?: Record<string, string>;
  /**
   * Attach the bearer token. True for the local backend storage endpoint
   * (it authenticates the caller); false for an external presigned URL,
   * which must receive the exact signed headers and nothing else.
   */
  auth?: boolean;
  signal?: AbortSignal;
  timeoutMs?: number;
}

/**
 * Upload raw bytes to a presigned slot.
 *
 * This is the only place outside `request()` that touches the network, and it
 * exists because an upload body is not JSON and a presigned URL can be
 * off-origin. Failures reject with the same `ApiError` model.
 */
export async function upload<T = unknown>(options: UploadOptions): Promise<T> {
  const {
    url,
    method = "PUT",
    bytes,
    headers = {},
    auth = false,
    signal,
    timeoutMs = DEFAULT_TIMEOUT_MS,
  } = options;

  const requestHeaders: Record<string, string> = { ...headers };
  if (auth) {
    const token = getAccessToken();
    if (token) requestHeaders.Authorization = `Bearer ${token}`;
  }

  const { signal: composed, dispose, timedOut } = composeSignal(signal, timeoutMs);

  let response: Response;
  try {
    response = await fetch(url, { method, headers: requestHeaders, body: bytes, signal: composed });
  } catch (cause) {
    if (signal?.aborted && !timedOut()) {
      dispose();
      throw transportError("cancelled", cause);
    }
    if (timedOut()) {
      dispose();
      throw transportError("timeout", cause);
    }
    dispose();
    throw transportError("network", cause);
  } finally {
    dispose();
  }

  return handleResponse<T>(response, "json");
}
