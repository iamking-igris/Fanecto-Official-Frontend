import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  ADMIN_THEME_DEFAULT,
  ADMIN_THEME_KEY,
  parseAdminTheme,
  readAdminTheme,
  toggleAdminTheme,
  writeAdminTheme,
} from "./admin-theme.ts";

function memory() {
  const data = new Map<string, string>();
  return {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => {
      data.set(key, value);
    },
    data,
  };
}

describe("admin theme preference", () => {
  it("defaults to light when nothing is stored", () => {
    const storage = memory();
    assert.equal(ADMIN_THEME_DEFAULT, "light");
    assert.equal(readAdminTheme(storage), "light");
    assert.equal(parseAdminTheme(null), "light");
    assert.equal(parseAdminTheme(undefined), "light");
  });

  it("persists light and dark in localStorage", () => {
    const storage = memory();
    assert.equal(writeAdminTheme("dark", storage), "dark");
    assert.equal(storage.getItem(ADMIN_THEME_KEY), "dark");
    assert.equal(readAdminTheme(storage), "dark");

    assert.equal(writeAdminTheme("light", storage), "light");
    assert.equal(storage.getItem(ADMIN_THEME_KEY), "light");
    assert.equal(readAdminTheme(storage), "light");
  });

  it("falls back to light for invalid stored values", () => {
    const storage = memory();
    storage.setItem(ADMIN_THEME_KEY, "system");
    assert.equal(readAdminTheme(storage), "light");

    storage.setItem(ADMIN_THEME_KEY, "DARK");
    assert.equal(readAdminTheme(storage), "light");

    storage.setItem(ADMIN_THEME_KEY, "");
    assert.equal(readAdminTheme(storage), "light");

    storage.setItem(ADMIN_THEME_KEY, "night");
    assert.equal(parseAdminTheme(storage.getItem(ADMIN_THEME_KEY)), "light");
  });

  it("toggles between light and dark", () => {
    assert.equal(toggleAdminTheme("light"), "dark");
    assert.equal(toggleAdminTheme("dark"), "light");
  });
});
