import { subscribePush, unsubscribePush, type PushDevice, type PushPreferences } from "../../api/services/notifications.ts";
import { getAccessToken, hasAccessToken } from "../../api/session.ts";

export const DEFAULT_PUSH_PREFERENCES: PushPreferences = { messages: true, activity: true, announcements: true };
const OWNER_KEY = "fanecto:device-push";
type Binding = { userId: string; id: string };
let cleanup: Promise<void> = Promise.resolve();
let registrationPromise: Promise<ServiceWorkerRegistration> | undefined;

export function isStandalone() {
  return typeof window !== "undefined" && (window.matchMedia("(display-mode: standalone)").matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true);
}
export function isAppleMobile() {
  return typeof navigator !== "undefined" && (/iPhone|iPad|iPod/.test(navigator.userAgent) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1));
}
export function pushSupported() {
  return typeof window !== "undefined" && window.isSecureContext && "serviceWorker" in navigator &&
    "PushManager" in window && "Notification" in window && (!isAppleMobile() || isStandalone());
}
export function deviceBinding(): Binding | null {
  try {
    const raw = localStorage.getItem(OWNER_KEY);
    if (!raw) return null;
    const value = JSON.parse(raw);
    return typeof value.id === "string" && typeof value.userId === "string" ? value : null;
  } catch { return null; }
}
function storeBinding(value: Binding | null) {
  if (value) localStorage.setItem(OWNER_KEY, JSON.stringify(value));
  else {
    try { localStorage.removeItem(OWNER_KEY); } catch { /* revoke at browser level too */ }
  }
}
export function registerPushWorker(): Promise<ServiceWorkerRegistration> {
  if (!pushSupported()) return Promise.reject(new Error("Push not supported"));
  if (!registrationPromise) {
    registrationPromise = navigator.serviceWorker.register("/sw.js", { scope: "/" })
      .then(() => navigator.serviceWorker.ready)
      .catch(error => { registrationPromise = undefined; throw error; });
  }
  return registrationPromise;
}
async function workerBinding(reg: ServiceWorkerRegistration, id: string | null) {
  if (!reg.active) throw new Error("Service worker unavailable");
  await new Promise<void>((resolve, reject) => {
    const channel = new MessageChannel();
    const timeout = setTimeout(() => { channel.port1.close(); reject(new Error("Service worker unavailable")); }, 5000);
    channel.port1.onmessage = event => {
      clearTimeout(timeout); channel.port1.close();
      if (event.data?.ok === true) resolve();
      else reject(new Error("Service worker unavailable"));
    };
    reg.active!.postMessage({ type: "FANECTO_PUSH_BINDING", id }, [channel.port2]);
  });
}
async function clearBrowserSubscription() {
  if (typeof navigator === "undefined" || !("serviceWorker" in navigator)) return;
  const reg = await navigator.serviceWorker.getRegistration("/");
  if (!reg) return;
  // Clear the local recipient even if the network is offline.
  try { await workerBinding(reg, null); } catch { /* unsubscribe as a fallback */ }
  const sub = await reg.pushManager.getSubscription();
  if (sub) await sub.unsubscribe();
}
export function detachOtherAccountPush(userId: string) {
  const existing = deviceBinding();
  if (existing && existing.userId !== userId) {
    storeBinding(null);
    cleanup = cleanup.catch(() => {}).then(clearBrowserSubscription);
    void cleanup.catch(() => {});
  }
}
export function revokePushOnSignOut() {
  const existing = deviceBinding();
  // Start authenticated revocation before the caller clears its token.
  if (existing && hasAccessToken()) void unsubscribePush(existing.id).catch(() => {});
  if (!existing) return;
  storeBinding(null);
  cleanup = cleanup.catch(() => {}).then(clearBrowserSubscription);
  void cleanup.catch(() => {});
}
function bytes(value: string) {
  const b64 = value.replace(/-/g, "+").replace(/_/g, "/");
  const binary = atob(b64 + "=".repeat((4 - b64.length % 4) % 4));
  return Uint8Array.from(binary, char => char.charCodeAt(0));
}
export async function enableDevicePush(userId: string, publicKey: string): Promise<PushDevice> {
  if (!pushSupported()) throw new Error("This device does not support Web Push");
  const token = getAccessToken();
  if (!token) throw new Error("Sign in again to enable notifications");
  const checkSession = () => { if (getAccessToken() !== token) throw new Error("Your session changed. Try again."); };
  // Request permission directly in the user's click handler, before awaiting
  // asynchronous registration or backend operations.
  const permission = await Notification.requestPermission();
  if (permission !== "granted") throw new Error("Notifications were not allowed");
  checkSession();
  detachOtherAccountPush(userId);
  await cleanup.catch(() => {});
  const registration = await registerPushWorker();
  checkSession();
  const binding = deviceBinding();
  let subscription = await registration.pushManager.getSubscription();
  if (subscription && (!binding || binding.userId !== userId)) {
    await workerBinding(registration, null);
    await subscription.unsubscribe();
    subscription = null;
  }
  // A key rotation requires creating a new browser subscription.
  const wantedKey = bytes(publicKey);
  if (subscription && subscription.options.applicationServerKey &&
      Array.from(new Uint8Array(subscription.options.applicationServerKey)).join(",") !== Array.from(wantedKey).join(",")) {
    if (binding) await unsubscribePush(binding.id).catch(() => {});
    await workerBinding(registration, null);
    await subscription.unsubscribe();
    subscription = null;
    storeBinding(null);
  }
  if (!subscription) {
    if (binding?.userId === userId) await unsubscribePush(binding.id).catch(() => {});
    checkSession();
    subscription = await registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: wantedKey });
  }
  const json = subscription.toJSON();
  if (!json.endpoint || !json.keys?.p256dh || !json.keys.auth) throw new Error("Browser did not return a valid subscription");
  let device: PushDevice | undefined;
  try {
    checkSession();
    device = await subscribePush(json.endpoint, { p256dh: json.keys.p256dh, auth: json.keys.auth }, DEFAULT_PUSH_PREFERENCES);
    checkSession();
    storeBinding({ userId, id: device.id });
    await workerBinding(registration, device.id);
    checkSession();
    return device;
  } catch (error) {
    if (device && getAccessToken() === token) await unsubscribePush(device.id).catch(() => {});
    storeBinding(null);
    await workerBinding(registration, null).catch(() => {});
    await subscription.unsubscribe().catch(() => {});
    throw error;
  }
}
export async function disableDevicePush(id: string) {
  // Server revocation may fail offline: clear the browser recipient regardless.
  const revoke = unsubscribePush(id).catch(() => {});
  storeBinding(null);
  await Promise.all([revoke, clearBrowserSubscription()]);
}
export async function browserSubscriptionActive() {
  if (!pushSupported() || Notification.permission !== "granted") return false;
  const registration = await navigator.serviceWorker.getRegistration("/");
  return !!(await registration?.pushManager.getSubscription());
}

// Confirm the active worker has the current account's verified device binding
// before testing. Never bind a different account or an unregistered device.
export async function refreshPushBinding(userId: string, deviceId: string) {
  const token = getAccessToken();
  const owner = deviceBinding();
  if (!token || owner?.userId !== userId || owner.id !== deviceId) throw new Error("Enable notifications again.");
  const reg = await registerPushWorker();
  if (!await reg.pushManager.getSubscription() || Notification.permission !== "granted") throw new Error("Enable notifications again.");
  if (getAccessToken() !== token || deviceBinding()?.id !== deviceId) throw new Error("Your session changed. Try again.");
  await workerBinding(reg, deviceId);
  if (getAccessToken() !== token || deviceBinding()?.id !== deviceId) throw new Error("Your session changed. Try again.");
}

export async function testDeviceDisplay() {
  const reg = await registerPushWorker();
  await reg.showNotification("Fanecto device test", {
    body: "This checks notification display on this device only.",
    icon: "/pwa/icon-192.png",
    badge: "/pwa/badge-128.png",
    tag: "fanecto-local-test",
  });
}
