import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";

import { inspectionWorkspacePath, inspectionWorkspaceTarget } from "./inspection-links.ts";

describe("role-aware inspection links", () => {
  it("routes each role to its inspections workspace", () => {
    assert.equal(inspectionWorkspacePath("agent", "ins-1"), "/agent/inspections");
    assert.equal(inspectionWorkspacePath("landlord", "ins-1"), "/landlord/inspections");
    assert.equal(inspectionWorkspacePath("inspector", "ins-1"), "/inspector/inspections/ins-1");
    assert.equal(inspectionWorkspacePath("inspector"), "/inspector/inspections");
    assert.equal(inspectionWorkspacePath("student", "ins-1"), "/inspections?id=ins-1");
    assert.equal(inspectionWorkspacePath("seeker", "ins-1"), "/inspections?id=ins-1");
  });

  it("keeps inspector detail params for the job route", () => {
    assert.deepEqual(inspectionWorkspaceTarget("inspector", "ins-9"), {
      to: "/inspector/inspections/$id",
      params: { id: "ins-9" },
    });
  });

  it("wires the inbox Open inspection button through the role helper", () => {
    const inbox = readFileSync(new URL("../../components/fanecto/inbox.tsx", import.meta.url), "utf8");
    assert.match(inbox, /inspectionWorkspaceTarget/);
    assert.match(inbox, /OpenInspectionLink/);
    assert.doesNotMatch(inbox, /userRole === "inspector" \?/);
  });
});
