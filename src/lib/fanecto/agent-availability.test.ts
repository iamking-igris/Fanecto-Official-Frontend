import assert from "node:assert/strict";
import { afterEach, beforeEach, describe, it } from "node:test";

import { getAgentAvailability, saveAgentAvailability } from "../../api/services/agent-availability.ts";
import { clearAccessToken, setAccessToken } from "../../api/session.ts";
import {
  agentAvailabilitySaveBody,
  agentAvailabilitySaveError,
  mapAgentAvailability,
} from "./agent-availability.ts";

const sample = {
  status: "open",
  accepting_enquiries: true,
  on: true,
  days: [
    { day: "mon", enabled: true, slots: [], notes: "" },
    { day: "tue", enabled: false, slots: [], notes: "" },
    { day: "wed", enabled: true, slots: [], notes: "" },
    { day: "thu", enabled: false, slots: [], notes: "" },
    { day: "fri", enabled: true, slots: [], notes: "" },
    { day: "sat", enabled: false, slots: [], notes: "" },
    { day: "sun", enabled: false, slots: [], notes: "" },
  ],
  day_toggles: { Mon: true, Tue: false, Wed: true, Thu: false, Fri: true, Sat: false, Sun: false },
  notes: "Campus viewings",
  service_areas: ["Yaba"],
  updated_at: "2026-12-23T12:00:00+00:00",
};

describe("agent availability mapping", () => {
  it("maps GET payload toggles, notes, and on flag", () => {
    const form = mapAgentAvailability(sample);
    assert.equal(form.on, true);
    assert.equal(form.days.Mon, true);
    assert.equal(form.days.Tue, false);
    assert.equal(form.notes, "Campus viewings");
    assert.deepEqual(form.serviceAreas, ["Yaba"]);
  });

  it("defaults an unconfigured schedule to away with no days", () => {
    const form = mapAgentAvailability({
      status: "not_configured",
      accepting_enquiries: false,
      on: false,
      day_toggles: { Mon: false, Tue: false, Wed: false, Thu: false, Fri: false, Sat: false, Sun: false },
    });
    assert.equal(form.on, false);
    assert.equal(form.days.Mon, false);
    assert.equal(form.status, "not_configured");
  });

  it("blocks saving open availability with zero enabled days", () => {
    assert.equal(
      agentAvailabilitySaveError(true, { Mon: false, Tue: false, Wed: false, Thu: false, Fri: false, Sat: false, Sun: false }),
      "Turn on at least one day before accepting enquiries.",
    );
    assert.equal(agentAvailabilitySaveError(false, { Mon: false }), null);
  });
});

describe("agent availability API", () => {
  const realFetch = globalThis.fetch;
  let lastCall: { url: string; init: RequestInit } | null = null;

  beforeEach(() => {
    process.env.VITE_API_BASE_URL = "https://api.test";
    setAccessToken("token");
    lastCall = null;
  });

  afterEach(() => {
    globalThis.fetch = realFetch;
    clearAccessToken();
  });

  it("loads the saved schedule from GET /api/v1/agents/me/availability", async () => {
    globalThis.fetch = (async (input, init) => {
      lastCall = { url: String(input), init: init ?? {} };
      return new Response(JSON.stringify(sample), { status: 200, headers: { "Content-Type": "application/json" } });
    }) as typeof fetch;
    const form = await getAgentAvailability();
    assert.equal(lastCall?.url, "https://api.test/api/v1/agents/me/availability");
    assert.equal(form.on, true);
    assert.equal(form.days.Wed, true);
  });

  it("persists the toggle map with PUT /api/v1/agents/me/availability", async () => {
    globalThis.fetch = (async (input, init) => {
      lastCall = { url: String(input), init: init ?? {} };
      return new Response(JSON.stringify(sample), { status: 200, headers: { "Content-Type": "application/json" } });
    }) as typeof fetch;
    const body = agentAvailabilitySaveBody({
      on: true,
      days: sample.day_toggles,
      notes: "Campus viewings",
      serviceAreas: ["Yaba"],
    });
    const form = await saveAgentAvailability(body);
    assert.equal(lastCall?.url, "https://api.test/api/v1/agents/me/availability");
    assert.equal(lastCall?.init.method, "PUT");
    assert.deepEqual(JSON.parse(String(lastCall?.init.body)), body);
    assert.equal(form.notes, "Campus viewings");
  });
});
