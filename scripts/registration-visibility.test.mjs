import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { registrationRoles, isRegistrationRoleVisible } from "../src/lib/fanecto/registration-visibility.ts";
import { mapPlatformConfig, DEFAULT_PLATFORM_CONFIG } from "../src/lib/fanecto/platform-config.ts";

test("backend config defaults to hidden, even on an older backend", () => {
  assert.equal(DEFAULT_PLATFORM_CONFIG.seekerSignupsEnabled, false);
  assert.equal(mapPlatformConfig({}).seekerSignupsEnabled, false);
  assert.equal(mapPlatformConfig({ seeker_signups_enabled: false }).seekerSignupsEnabled, false);
  assert.equal(mapPlatformConfig({ seeker_signups_enabled: true }).seekerSignupsEnabled, true);
  assert.equal(mapPlatformConfig({ signups_enabled: false, seeker_signups_enabled: true }).signupsEnabled, false);
});
test("hidden and enabled configs offer the appropriate roles", () => {
  assert.deepEqual(registrationRoles(false).map(r => r.value), ["student", "landlord", "agent", "inspector"]);
  assert.deepEqual(registrationRoles(true).map(r => r.value), ["student", "seeker", "landlord", "agent", "inspector"]);
  assert.equal(isRegistrationRoleVisible("seeker", false), false);
  assert.equal(isRegistrationRoleVisible("seeker", true), true);
  assert.equal(isRegistrationRoleVisible(undefined, false), false);
  assert.equal(isRegistrationRoleVisible("admin", true), false);
});
test("registration reacts to live config and guards email and Google signup", () => {
  const source = readFileSync(new URL("../src/routes/register.tsx", import.meta.url), "utf8");
  assert.match(source, /registrationRoles\(config.seekerSignupsEnabled\)/);
  assert.match(source, /isRegistrationRoleVisible\(requestedRole, config.seekerSignupsEnabled\)/);
  assert.match(source, /!signupsOpen \|\| !role \|\| !roleVisible\) return/);
  assert.match(source, /<GoogleAuthButton[^>]+?!roleVisible/);
  assert.match(source, /disabled=\{!registrationReady \|\| submitting \|\| !signupsOpen \|\| !roleVisible\}/);
});
test("admin writes only the role setting through the audited settings endpoint", () => {
  const source = readFileSync(new URL("../src/components/fanecto/admin-screen.tsx", import.meta.url), "utf8");
  assert.match(source, /admin.patchAdminSettings\(\{\s*platform: \{ seeker_signups_enabled: next \}/);
  assert.match(source, /fetchPlatformConfig\(\)/);
  assert.match(source, /<Switch id="seeker-signup-toggle"/);
});
