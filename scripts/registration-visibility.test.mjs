import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { isApartmentSeekerSignupVisible, registrationRoles, isRegistrationRoleVisible } from "../src/lib/fanecto/registration-visibility.ts";

test("apartment seeker rollout is disabled unless explicitly enabled", () => {
  for (const value of [undefined, "", "false", false, "1", "unexpected"]) {
    assert.equal(isApartmentSeekerSignupVisible(value), false);
  }
  assert.equal(isApartmentSeekerSignupVisible("true"), true);
});
test("hidden registration offers the other four roles only", () => {
  assert.deepEqual(registrationRoles(false).map(r => r.value), ["student", "landlord", "agent", "inspector"]);
  assert.equal(isRegistrationRoleVisible("seeker", false), false);
  assert.equal(isRegistrationRoleVisible(undefined, false), false);
  assert.equal(isRegistrationRoleVisible("admin", true), false);
});
test("showing the role restores the original list", () => {
  assert.deepEqual(registrationRoles(true).map(r => r.value), ["student", "seeker", "landlord", "agent", "inspector"]);
  assert.equal(isRegistrationRoleVisible("seeker", true), true);
});
test("hidden direct-link selection cannot trigger email or Google signup", () => {
  const source = readFileSync(new URL("../src/routes/register.tsx", import.meta.url), "utf8");
  assert.match(source, /unavailableRole \? undefined : search.role/);
  assert.match(source, /!signupsOpen \|\| !role \|\| !roleVisible\) return/);
  assert.match(source, /<GoogleAuthButton[^>]+?!roleVisible/);
  assert.match(source, /disabled=\{!registrationReady \|\| submitting \|\| !signupsOpen \|\| !roleVisible\}/);
});
