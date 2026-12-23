import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";

import { inspectionHasReport } from "./inspection-report.ts";
import type { Inspection } from "./types.ts";

function job(over: Partial<Inspection> = {}): Inspection {
  return {
    id: "ins-1",
    propertyId: "p-1",
    seekerId: "s-1",
    inspectorId: "i-1",
    fee: 5000,
    status: "confirmed",
    chatUnlocked: true,
    createdAt: "2026-12-23T12:00:00Z",
    ...over,
  };
}

describe("agent inspections workspace", () => {
  it("loads the agent's listings on mount so a refresh is not empty", () => {
    const agent = readFileSync(new URL("../../routes/agent/inspections.tsx", import.meta.url), "utf8");
    const landlord = readFileSync(new URL("../../routes/landlord/inspections.tsx", import.meta.url), "utf8");
    assert.match(agent, /loadMyProperties/);
    assert.match(landlord, /loadMyProperties/);
    assert.match(agent, /useInspectionFeed/);
  });

  it("shows View report on completed inspections for agents and landlords", () => {
    const agent = readFileSync(new URL("../../routes/agent/inspections.tsx", import.meta.url), "utf8");
    const landlord = readFileSync(new URL("../../routes/landlord/inspections.tsx", import.meta.url), "utf8");
    assert.match(agent, /ViewInspectionReportButton/);
    assert.match(landlord, /ViewInspectionReportButton/);
    assert.equal(inspectionHasReport(job({ status: "report_ready", reportStatus: "ready" })), true);
    assert.equal(inspectionHasReport(job({ status: "confirmed" })), false);
  });
});
