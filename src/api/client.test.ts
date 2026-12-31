import { afterEach, beforeEach, describe, it } from "node:test";
import assert from "node:assert/strict";

import { api, request, ApiNotConfiguredError, DEFAULT_TIMEOUT_MS } from "./client.ts";
import { ApiError, isApiError, kindForStatus, parseFieldErrors, readErrorEnvelopeMessage, userMessageFor } from "./errors.ts";
import {
  clearAccessToken,
  getAccessToken,
  onUnauthorized,
  setAccessToken,
} from "./session.ts";
import { apiBaseUrl, isBackendConfigured } from "./config.ts";
import { ENDPOINTS, backendContractMissing, endpointStatus } from "./contracts.ts";

// ---------------------------------------------------------------------------
// fetch stub
// ---------------------------------------------------------------------------

type Stub = (input: RequestInfo | URL, init?: RequestInit) => Promise<Response>;

const realFetch = globalThis.fetch;
let stub: Stub | null = null;
let lastCall: { url: string; init: RequestInit } | null = null;

function useFetch(fn: Stub) {
  stub = fn;
  globalThis.fetch = ((input: RequestInfo | URL, init?: RequestInit) => {
    lastCall = { url: String(input), init: init ?? {} };
    return fn(input, init);
  }) as typeof fetch;
}

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

function restore() {
  stub = null;
  lastCall = null;
  globalThis.fetch = realFetch;
}

function withEnv(value: string | undefined, run: () => void | Promise<void>) {
  const had = "VITE_API_BASE_URL" in process.env;
  const prev = process.env.VITE_API_BASE_URL;
  if (value === undefined) delete process.env.VITE_API_BASE_URL;
  else process.env.VITE_API_BASE_URL = value;
  const done = () => {
    if (had && prev !== undefined) process.env.VITE_API_BASE_URL = prev;
    else if (!had) delete process.env.VITE_API_BASE_URL;
  };
  const out = run();
  if (out instanceof Promise) return out.then(done, (e) => (done(), Promise.reject(e)));
  done();
  return out;
}

beforeEach(() => {
  clearAccessToken();
  // Default: a backend is configured for these tests.
  process.env.VITE_API_BASE_URL = "https://api.test";
});

afterEach(restore);

// ---------------------------------------------------------------------------
// config
// ---------------------------------------------------------------------------

describe("api config", () => {
  it("reads and normalises VITE_API_BASE_URL", () =>
    withEnv("https://example.test///", () => {
      assert.equal(apiBaseUrl(), "https://example.test");
      assert.equal(isBackendConfigured(), true);
    }));

  it("is not configured when the variable is absent", () =>
    withEnv(undefined, () => {
      assert.equal(apiBaseUrl(), "");
      assert.equal(isBackendConfigured(), false);
    }));
});

// ---------------------------------------------------------------------------
// request execution
// ---------------------------------------------------------------------------

describe("api request", () => {
  it("refuses to call fetch when no backend origin is configured", async () => {
    await withEnv(undefined, async () => {
      let called = false;
      useFetch(async () => {
        called = true;
        return jsonResponse({});
      });
      await assert.rejects(
        async () => await api.get("/anything"),
        (e: unknown) => e instanceof ApiNotConfiguredError && (e as ApiError).kind === "not_configured",
      );
      assert.equal(called, false, "fetch must not be called when unconfigured");
    });
  });

  it("joins base URL, path and query parameters", async () => {
    useFetch(async () => jsonResponse({ ok: true }));
    await api.get("/properties", { query: { q: "yaba", page: 2, draft: true, skip: undefined } });

    const url = new URL(lastCall!.url);
    assert.equal(url.origin + url.pathname, "https://api.test/properties");
    assert.equal(url.searchParams.get("q"), "yaba");
    assert.equal(url.searchParams.get("page"), "2");
    assert.equal(url.searchParams.get("draft"), "true");
    assert.equal(url.searchParams.has("skip"), false, "undefined query values must be dropped");
  });

  it("prefixes a missing leading slash", async () => {
    useFetch(async () => jsonResponse({}));
    await api.get("properties");
    assert.ok(lastCall!.url.startsWith("https://api.test/properties"), lastCall!.url);
  });

  it("parses JSON and returns the body", async () => {
    useFetch(async () => jsonResponse({ id: "p-1", title: "Studio" }));
    const data = await api.get<{ id: string; title: string }>("/properties/p-1");
    assert.deepEqual(data, { id: "p-1", title: "Studio" });
  });

  it("serialises the request body and sets Content-Type", async () => {
    useFetch(async () => jsonResponse({}));
    await api.post("/messages", { body: "hello" });
    assert.equal(lastCall!.init.method, "POST");
    assert.equal(lastCall!.init.body, JSON.stringify({ body: "hello" }));
    assert.equal((lastCall!.init.headers as Record<string, string>)["Content-Type"], "application/json");
  });

  it("honours responseType none", async () => {
    useFetch(async () => new Response(null, { status: 204 }));
    const out = await request({ path: "/x", responseType: "none" });
    assert.equal(out, undefined);
  });

  it("exposes a sensible default timeout", () => {
    assert.equal(typeof DEFAULT_TIMEOUT_MS, "number");
    assert.ok(DEFAULT_TIMEOUT_MS > 0);
  });
});

// ---------------------------------------------------------------------------
// authentication
// ---------------------------------------------------------------------------

describe("api authentication", () => {
  it("attaches a bearer token when one is set", async () => {
    setAccessToken("tok-123");
    useFetch(async () => jsonResponse({}));
    await api.get("/me");
    assert.equal((lastCall!.init.headers as Record<string, string>).Authorization, "Bearer tok-123");
  });

  it("omits the Authorization header when no token exists", async () => {
    useFetch(async () => jsonResponse({}));
    await api.get("/me");
    assert.equal((lastCall!.init.headers as Record<string, string>).Authorization, undefined);
  });

  it("omits the token when auth is disabled for the call", async () => {
    setAccessToken("tok-123");
    useFetch(async () => jsonResponse({}));
    await api.post("/auth/login", { email: "a@b.c" }, { auth: false });
    assert.equal((lastCall!.init.headers as Record<string, string>).Authorization, undefined);
  });

  it("clears the token and notifies subscribers on 401", async () => {
    setAccessToken("tok-123");
    let notified = 0;
    const off = onUnauthorized(() => {
      notified++;
    });
    try {
      useFetch(async () => jsonResponse({ detail: "expired" }, 401));
      await assert.rejects(
        async () => await api.get("/me"),
        (e: unknown) => isApiError(e) && e.kind === "unauthorized" && e.status === 401,
      );
      assert.equal(getAccessToken(), null, "token must be cleared on 401");
      assert.equal(notified, 1, "subscriber notified exactly once");
    } finally {
      off();
    }
  });

  it("unsubscribes cleanly", async () => {
    let notified = 0;
    const off = onUnauthorized(() => {
      notified++;
    });
    off();
    setAccessToken("t");
    useFetch(async () => jsonResponse({}, 401));
    await assert.rejects(async () => await api.get("/x"));
    assert.equal(notified, 0);
  });
});

// ---------------------------------------------------------------------------
// error handling
// ---------------------------------------------------------------------------

describe("api error handling", () => {
  it("maps statuses to kinds", () => {
    assert.equal(kindForStatus(401), "unauthorized");
    assert.equal(kindForStatus(403), "forbidden");
    assert.equal(kindForStatus(404), "not_found");
    assert.equal(kindForStatus(409), "conflict");
    assert.equal(kindForStatus(422), "validation");
    assert.equal(kindForStatus(429), "rate_limited");
    assert.equal(kindForStatus(500), "server");
    assert.equal(kindForStatus(503), "server");
    assert.equal(kindForStatus(418), "unknown");
  });

  it("provides a user-safe message for every kind", () => {
    for (const kind of ["network", "timeout", "unauthorized", "forbidden", "not_found", "validation", "server", "unknown", "not_configured"] as const) {
      const msg = userMessageFor(kind);
      assert.ok(msg.length > 0);
      assert.ok(!/\b500\b|Traceback|sqlalchemy|Internal Server Error/i.test(msg), `unsafe copy for ${kind}`);
    }
  });

  it("throws a non-retryable validation error on 422", async () => {
    useFetch(async () => jsonResponse({ detail: [{ loc: ["body", "inspectionFee"], msg: "Must be at least 1000" }] }, 422));
    await assert.rejects(
      async () => await api.post("/x", {}),
      (e: unknown) => {
        if (!isApiError(e)) return false;
        assert.equal(e.kind, "validation");
        assert.equal(e.status, 422);
        assert.equal(e.retryable, false);
        assert.equal(e.fieldErrors[0]?.field, "inspectionFee");
        assert.equal(e.fieldErrors[0]?.message, "Must be at least 1000");
        return true;
      },
    );
  });

  it("shows the backend conflict message from the error envelope", async () => {
    useFetch(async () =>
      jsonResponse(
        {
          error: {
            code: "conflict",
            message: "Cannot delete this listing while it has an active paid rental",
            details: { property_id: "p-1", status: "rented" },
          },
        },
        409,
      ),
    );
    await assert.rejects(
      async () => await api.delete("/properties/p-1"),
      (e: unknown) =>
        isApiError(e) &&
        e.kind === "conflict" &&
        e.status === 409 &&
        e.message === "Cannot delete this listing while it has an active paid rental",
    );
  });

  it("reads a short envelope message and ignores dumps", () => {
    assert.equal(
      readErrorEnvelopeMessage(JSON.stringify({ error: { code: "conflict", message: "Already rented" } })),
      "Already rented",
    );
    assert.equal(readErrorEnvelopeMessage(JSON.stringify({ detail: "nope" })), null);
    assert.equal(
      readErrorEnvelopeMessage(JSON.stringify({ error: { message: "Traceback (most recent call last)" } })),
      null,
    );
  });

  it("preserves the Retry-After countdown for throttled requests", async () => {
    useFetch(async () => new Response(JSON.stringify({ error: { code: "rate_limited", message: "Too many attempts." } }), {
      status: 429, headers: { "Retry-After": "43" },
    }));
    await assert.rejects(() => api.post("/auth/login", {}), (e: unknown) =>
      isApiError(e) && e.kind === "rate_limited" && e.retryAfterSeconds === 43 && !e.retryable);
  });

  it("treats 5xx as retryable and never leaks the raw body in the message", async () => {
    useFetch(async () =>
      new Response(JSON.stringify({ detail: "Traceback (most recent call last): /srv/app/main.py" }), {
        status: 500,
        headers: { "Content-Type": "application/json" },
      }),
    );
    await assert.rejects(
      async () => await api.get("/x"),
      (e: unknown) => {
        if (!isApiError(e)) return false;
        assert.equal(e.kind, "server");
        assert.equal(e.retryable, true);
        assert.ok(!e.message.includes("Traceback"), "server internals must not reach the user message");
        return true;
      },
    );
  });

  it("parses a string detail into field errors", () => {
    const out = parseFieldErrors(JSON.stringify({ detail: "boom" }));
    assert.equal(out.length, 1);
    assert.equal(out[0].message, "boom");
  });

  it("returns no field errors for non-JSON or unrelated bodies", () => {
    assert.deepEqual(parseFieldErrors(null), []);
    assert.deepEqual(parseFieldErrors("not json at all"), []);
    assert.deepEqual(parseFieldErrors(JSON.stringify({ something: "else" })), []);
    assert.deepEqual(parseFieldErrors(JSON.stringify({ detail: 42 })), []);
  });

  it("classifies a network failure as retryable network error", async () => {
    useFetch(async () => {
      throw new TypeError("Failed to fetch");
    });
    await assert.rejects(
      async () => await api.get("/x"),
      (e: unknown) => isApiError(e) && e.kind === "network" && e.retryable === true && e.status === null,
    );
  });

  it("rejects a malformed success body as a server error", async () => {
    useFetch(
      async () =>
        new Response("<html>gateway</html>", { status: 200, headers: { "Content-Type": "application/json" } }),
    );
    await assert.rejects(
      async () => await api.get("/x"),
      (e: unknown) => isApiError(e) && e.kind === "server",
    );
  });
});

// ---------------------------------------------------------------------------
// cancellation
// ---------------------------------------------------------------------------

describe("api cancellation", () => {
  it("reports caller-initiated abort as cancelled, not a failure", async () => {
    const controller = new AbortController();
    useFetch(
      (_input, init) =>
        new Promise<Response>((_resolve, reject) => {
          init?.signal?.addEventListener("abort", () => reject(new DOMException("Aborted", "AbortError")));
        }),
    );

    const pending = request({ path: "/slow", signal: controller.signal });
    controller.abort();

    await assert.rejects(
      async () => await pending,
      (e: unknown) => isApiError(e) && e.kind === "cancelled" && e.retryable === false,
    );
  });

  it("times out and reports a timeout error", async () => {
    useFetch(
      (_input, init) =>
        new Promise<Response>((_resolve, reject) => {
          init?.signal?.addEventListener("abort", () => reject(new DOMException("Aborted", "AbortError")));
        }),
    );
    await assert.rejects(
      async () => await request({ path: "/slow", timeoutMs: 20 }),
      (e: unknown) => isApiError(e) && e.kind === "timeout" && e.retryable === true,
    );
  });
});

// ---------------------------------------------------------------------------
// contract registry
// ---------------------------------------------------------------------------

describe("api contracts registry", () => {
  it("declares every operation with a status and no URL", () => {
    assert.ok(ENDPOINTS.length > 50, "registry should cover all domains");
    for (const e of ENDPOINTS) {
      assert.ok(e.operation.length > 0);
      assert.ok(["GET", "POST", "PUT", "PATCH", "DELETE"].includes(e.method));
      assert.ok(["agreed", "proposed", "not_agreed"].includes(e.status));
      assert.ok(!e.operation.includes("http"), "operations must be keys, never URLs");
    }
  });

  it("tracks agreements against the real backend", () => {
    // 2026-12-03: the FastAPI contract was verified endpoint-by-endpoint
    // (docs/integration/INTEGRATION_AUDIT.md) and wave-1 operations were
    // promoted from not_agreed → agreed. Unimplemented operations must stay
    // not_agreed — never flipped to silence a warning.
    assert.equal(backendContractMissing(), false, "wave-1 contracts have been agreed");
    assert.equal(endpointStatus("inspections.quote.pay"), "agreed");
    assert.equal(endpointStatus("auth.login"), "agreed");
    assert.equal(endpointStatus("agreements.create"), "agreed", "management agreements are on the backend");
    assert.equal(endpointStatus("inspections.cancel"), "agreed", "inspection cancellation is on the backend");
    assert.equal(endpointStatus("leads.landlords.list"), "agreed", "agent landlord leads are on the backend");
    assert.equal(endpointStatus("does.not.exist"), undefined);
  });

  it("spans the product domains the frontend needs", () => {
    const domains = new Set(ENDPOINTS.map((e) => e.domain));
    for (const required of ["auth", "properties", "inspections", "messaging", "roommates", "agreements", "payments", "admin", "files"]) {
      assert.ok(domains.has(required), `missing domain: ${required}`);
    }
  });
});
