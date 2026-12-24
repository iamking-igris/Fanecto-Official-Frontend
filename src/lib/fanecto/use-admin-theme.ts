import { useCallback, useLayoutEffect, useState } from "react";
import {
  readAdminTheme,
  toggleAdminTheme,
  writeAdminTheme,
  type AdminTheme,
} from "./admin-theme";

function applyAdminTheme(theme: AdminTheme | null) {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  if (!theme) {
    delete root.dataset.adminTheme;
    root.style.removeProperty("color-scheme");
    return;
  }
  root.dataset.adminTheme = theme;
  root.style.colorScheme = theme;
}

export function useAdminTheme(enabled: boolean) {
  const [theme, setTheme] = useState<AdminTheme>("light");

  useLayoutEffect(() => {
    if (!enabled) {
      applyAdminTheme(null);
      return;
    }
    const stored = readAdminTheme();
    setTheme(stored);
    applyAdminTheme(stored);
    return () => applyAdminTheme(null);
  }, [enabled]);

  const setAdminTheme = useCallback((next: AdminTheme) => {
    const saved = writeAdminTheme(next);
    setTheme(saved);
    applyAdminTheme(saved);
  }, []);

  const toggle = useCallback(() => {
    setAdminTheme(toggleAdminTheme(theme));
  }, [setAdminTheme, theme]);

  return { theme, setAdminTheme, toggle, dark: enabled && theme === "dark" };
}
