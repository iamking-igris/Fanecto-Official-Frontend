import assert from "node:assert/strict";
import { test } from "node:test";
import { guideForRole, GUIDE_VERSION, isMatchingGuideStatus, resumeGuideIndex, shouldStartDashboardTour } from "../src/lib/fanecto/journey-guide.ts";

test("mandatory guide counts, roles and optional actions match backend", () => {
  for (const [role, count] of [["student", 8], ["seeker", 8], ["landlord", 6], ["agent", 10]]) {
    const guide = guideForRole(role);
    assert.equal(guide.steps.length, count);
    assert.equal(new Set(guide.steps.map(s => s.title)).size, count);
    assert.ok(guide.steps.every(s => s.title && s.body && s.flow.length === 2));
  }
  assert.deepEqual(guideForRole("student").steps.map(s => Boolean(s.optional)), [false,false,false,false,false,true,true,true]);
  for (const role of ["inspector", "admin", undefined, "unknown"]) assert.equal(guideForRole(role), null);
});

test("resume progress is server-authoritative and rejects stale or inconsistent responses", () => {
  const guide = guideForRole("student");
  const status = { role: "student", version: GUIDE_VERSION, required: true, total_steps: 8, completed_steps: 3, completed: false, completed_at: null };
  assert.ok(isMatchingGuideStatus(status, "student", guide));
  assert.equal(resumeGuideIndex(status), 3);
  assert.equal(resumeGuideIndex({...status, completed_steps: 0}), 0);
  for (const patch of [{ version: 0 }, { role: "agent" }, { required: false }, { total_steps: 10 }, { completed_steps: 8 }, { completed_steps: -1 }, { completed: true }]) {
    assert.equal(isMatchingGuideStatus({...status, ...patch}, "student", guide), false);
  }
  assert.ok(isMatchingGuideStatus({...status, completed_steps: 8, completed: true, completed_at: "2026-12-29T00:00:00Z"}, "student", guide));
});

test("mandatory-guide roles never auto-launch the old dashboard tour, even on a fresh device", () => {
  for (const role of ["student", "seeker", "landlord", "agent"]) {
    assert.equal(shouldStartDashboardTour(role, false, false), false);
    assert.equal(shouldStartDashboardTour(role, true, false), false);
    assert.equal(shouldStartDashboardTour(role, false, true), true);
    assert.equal(shouldStartDashboardTour(role, true, true), true);
  }
});

test("inspector and admin retain first-login tour and manual replay", () => {
  for (const role of ["inspector", "admin"]) {
    assert.equal(shouldStartDashboardTour(role, false, false), true);
    assert.equal(shouldStartDashboardTour(role, true, false), false);
    assert.equal(shouldStartDashboardTour(role, true, true), true);
  }
});
