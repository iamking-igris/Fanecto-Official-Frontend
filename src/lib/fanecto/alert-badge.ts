import { useSyncExternalStore } from "react";

const changed = "fanecto:badge-change";
function subscribe(listener: () => void) {
  window.addEventListener(changed, listener);
  window.addEventListener("storage", listener);
  return () => {
    window.removeEventListener(changed, listener);
    window.removeEventListener("storage", listener);
  };
}
export function useAlertBadge(id?: string) {
  const key = "fanecto:alert-badge:" + id;
  const enabled = useSyncExternalStore(
    subscribe,
    () => {
      try {
        return localStorage.getItem(key) !== "off";
      } catch {
        return true;
      }
    },
    () => true,
  );
  function setEnabled(value: boolean) {
    try {
      localStorage.setItem(key, value ? "on" : "off");
      window.dispatchEvent(new Event(changed));
      return true;
    } catch {
      return false;
    }
  }
  return { enabled, setEnabled };
}
