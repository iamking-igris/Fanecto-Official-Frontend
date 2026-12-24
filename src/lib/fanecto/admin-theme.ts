/**
 * Admin Control Centre theme preference.
 *
 * Light is the default. Only the exact value `"dark"` selects the dark look;
 * missing or invalid stored values fall back to light.
 */

export const ADMIN_THEME_KEY = "fanecto.adminTheme";
export const ADMIN_THEME_DEFAULT = "light" as const;

export type AdminTheme = "light" | "dark";

type StorageLike = {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
};

function memoryStorage(): StorageLike {
  const data = new Map<string, string>();
  return {
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => {
      data.set(key, value);
    },
  };
}

const fallbackStorage = memoryStorage();

function resolveStorage(storage?: StorageLike | null): StorageLike {
  if (storage) return storage;
  try {
    if (typeof localStorage !== "undefined") return localStorage;
  } catch {
    // Private mode or blocked storage.
  }
  return fallbackStorage;
}

export function parseAdminTheme(value: unknown): AdminTheme {
  return value === "dark" ? "dark" : ADMIN_THEME_DEFAULT;
}

export function readAdminTheme(storage?: StorageLike | null): AdminTheme {
  try {
    return parseAdminTheme(resolveStorage(storage).getItem(ADMIN_THEME_KEY));
  } catch {
    return ADMIN_THEME_DEFAULT;
  }
}

export function writeAdminTheme(
  theme: AdminTheme,
  storage?: StorageLike | null,
): AdminTheme {
  const next = parseAdminTheme(theme);
  try {
    resolveStorage(storage).setItem(ADMIN_THEME_KEY, next);
  } catch {
    // Ignore quota errors.
  }
  return next;
}

export function toggleAdminTheme(theme: AdminTheme): AdminTheme {
  return theme === "dark" ? "light" : "dark";
}
