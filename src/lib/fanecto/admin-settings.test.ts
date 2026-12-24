import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  buildSettingsPatch,
  diffSettings,
  isRiskySettingChange,
  mapAdminSettings,
  mapSettingsHistory,
  schemaToForm,
  validateSettingsForm,
  valuesFromForm,
} from "./admin-settings.ts";
import { mapPlatformConfig } from "./platform-config.ts";

const schema = [
  {
    key: "fees.platform_fee_pct",
    label: "Fanecto platform fee",
    type: "percent",
    min: 0,
    max: 50,
    help: "Charged on each rent payment",
    group: "Fees",
  },
  {
    key: "platform.maintenance_mode",
    label: "Maintenance mode",
    type: "boolean",
    group: "Platform",
  },
  {
    key: "platform.support_email",
    label: "Support email",
    type: "text",
    group: "Platform",
  },
];

describe("settings schema mapping", () => {
  it("renders groups from schema and defaults missing values", () => {
    const payload = mapAdminSettings({
      settings: { fees: { platform_fee_pct: 5 } },
      schema,
    });
    const groups = schemaToForm(payload.schema, payload.settings);
    assert.equal(groups[0]?.group, "Fees");
    assert.equal(groups[0]?.fields[0]?.value, 5);
    assert.equal(groups[1]?.fields[0]?.value, false);
    assert.equal(groups[1]?.fields[1]?.value, "");
  });

  it("never throws on empty payloads", () => {
    const payload = mapAdminSettings(null);
    assert.deepEqual(payload.schema, []);
    assert.equal(payload.updatedAt, null);
  });
});

describe("settings validation and confirm diff", () => {
  it("enforces min and max", () => {
    const payload = mapAdminSettings({ settings: { fees: { platform_fee_pct: 5 } }, schema });
    const values = valuesFromForm(schemaToForm(payload.schema, payload.settings));
    values["fees.platform_fee_pct"] = 80;
    const errors = validateSettingsForm(payload.schema, values);
    assert.match(errors["fees.platform_fee_pct"] ?? "", /at most 50/);
  });

  it("builds a confirm diff and nested patch", () => {
    const before = { "fees.platform_fee_pct": 5, "platform.maintenance_mode": false };
    const after = { "fees.platform_fee_pct": 6, "platform.maintenance_mode": true };
    const mapped = mapAdminSettings({ schema }).schema;
    const changes = diffSettings(mapped, before, after);
    assert.equal(changes.length, 2);
    assert.equal(isRiskySettingChange(changes), true);
    const patch = buildSettingsPatch(mapped, before, after, "Fee review");
    assert.equal((patch.fees as { platform_fee_pct: number }).platform_fee_pct, 6);
    assert.equal((patch.platform as { maintenance_mode: boolean }).maintenance_mode, true);
    assert.equal(patch.reason, "Fee review");
  });
});

describe("settings history and public config", () => {
  it("maps history rows and public config defaults", () => {
    const history = mapSettingsHistory([
      {
        id: "h1",
        changed_at: "2026-12-01T00:00:00Z",
        actor: { id: "a1", name: "Ops" },
        reason: "Launch",
        changes: [{ key: "fees.platform_fee_pct", before: 5, after: 6 }],
      },
    ]);
    assert.equal(history[0]?.actor?.name, "Ops");
    assert.equal(history[0]?.changes[0]?.after, 6);
    const config = mapPlatformConfig({});
    assert.equal(config.platformFeePct, 5);
    assert.equal(config.signupsEnabled, true);
    assert.equal(config.maintenanceMode, false);
  });
});
