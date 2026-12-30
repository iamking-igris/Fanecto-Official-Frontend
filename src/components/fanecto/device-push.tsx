import { useEffect, useState } from "react";
import { Bell, BellRing, Download, Smartphone } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { toast } from "sonner";
import { ApiError } from "@/api/errors";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { SettingsSection } from "@/components/fanecto/settings-ui";
import {
  getPushConfig, getPushTestStatus, testPush, updatePushPreferences, type PushConfig, type PushDevice, type PushPreferences,
} from "@/api/services/notifications";
import {
  browserSubscriptionActive, deviceBinding, disableDevicePush, enableDevicePush,
  isAppleMobile, isStandalone, pushSupported, registerPushWorker, refreshPushBinding, testDeviceDisplay,
} from "@/lib/fanecto/device-push";

type InstallEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};
let installEvent: InstallEvent | null = null;
const installChange = "fanecto:install-change";

export function PushRuntime() {
  useEffect(() => {
    if (pushSupported()) void registerPushWorker().catch(() => {});
    const capture = (event: Event) => {
      event.preventDefault();
      installEvent = event as InstallEvent;
      window.dispatchEvent(new Event(installChange));
    };
    const installed = () => { installEvent = null; window.dispatchEvent(new Event(installChange)); };
    window.addEventListener("beforeinstallprompt", capture);
    window.addEventListener("appinstalled", installed);
    return () => {
      window.removeEventListener("beforeinstallprompt", capture);
      window.removeEventListener("appinstalled", installed);
    };
  }, []);
  return null;
}

function useDeviceConfig(userId: string) {
  const [config, setConfig] = useState<PushConfig | null>(null);
  const [failed, setFailed] = useState(false);
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    let current = true;
    setConfig(null);
    setFailed(false);
    if (!pushSupported()) return;
    const owner = deviceBinding();
    const id = owner?.userId === userId ? owner.id : undefined;
    void Promise.all([getPushConfig(id), browserSubscriptionActive()]).then(([result, active]) => {
      if (current) setConfig({ ...result, device: active ? result.device : null });
    }).catch(() => { if (current) setFailed(true); });
    return () => { current = false; };
  }, [userId, retry]);
  const setDevice = (device: PushDevice | null) =>
    setConfig(current => current ? { ...current, device } : current);
  return { config, failed, setDevice, reload: () => setRetry(value => value + 1) };
}
function pushError(error: unknown) {
  if (typeof Notification !== "undefined" && Notification.permission === "denied") {
    return "Notifications are blocked in your browser settings. Allow Fanecto notifications there and try again.";
  }
  return error instanceof Error && error.message ? error.message : "Could not update device notifications.";
}

function FanectoAppIcon() {
  return <img src="/pwa/icon-192.png" alt="" width={52} height={52} className="size-[52px] shrink-0 rounded-2xl border bg-white shadow-sm" />;
}

export function PwaInstallCard() {
  const [installed, setInstalled] = useState(false);
  const [apple, setApple] = useState(false);
  const [canPrompt, setCanPrompt] = useState(false);
  useEffect(() => {
    const refresh = () => {
      setInstalled(isStandalone());
      setApple(isAppleMobile());
      setCanPrompt(installEvent !== null);
    };
    refresh();
    window.addEventListener(installChange, refresh);
    return () => window.removeEventListener(installChange, refresh);
  }, []);
  if (installed) return null;
  return <SettingsSection title="Install Fanecto" description="Open Fanecto directly from your Home Screen.">
    <div className="flex items-start gap-3 p-4">
      <FanectoAppIcon />
      <div className="min-w-0 flex-1 space-y-2">
        <p className="text-sm font-semibold">Fanecto</p>
        <p className="text-xs leading-relaxed text-muted-foreground">{apple
          ? "On iPhone or iPad, open the Share menu, choose Add to Home Screen, then open Fanecto from your Home Screen."
          : "Install Fanecto for a standalone app experience. You can also use Install app or Add to Home Screen in your browser menu."}</p>
        {canPrompt && <Button size="sm" type="button" onClick={async () => {
          const prompt = installEvent;
          if (!prompt) return;
          installEvent = null;
          setCanPrompt(false);
          try { await prompt.prompt(); await prompt.userChoice; }
          catch { toast.error("Use your browser menu to install Fanecto."); }
        }}><Download className="size-4" /> Install app</Button>}
      </div>
    </div>
  </SettingsSection>;
}

const categories: { key: keyof PushPreferences; title: string; description: string }[] = [
  { key: "messages", title: "New messages", description: "Sender name and message preview. May appear on your lock screen depending on device settings." },
  { key: "activity", title: "Account & activity", description: "Inspections, rentals, payments, roommate requests and other account updates." },
  { key: "announcements", title: "Important announcements", description: "Updates and news from Fanecto." },
];

export function DevicePushSettings({ userId }: { userId: string }) {
  const { config, failed, setDevice, reload } = useDeviceConfig(userId);
  const [busy, setBusy] = useState(false);
  const [supported, setSupported] = useState(false);
  const [needsInstall, setNeedsInstall] = useState(false);
  const [blocked, setBlocked] = useState(false);
  const [error, setError] = useState("");
  const [testJob, setTestJob] = useState<{ deviceId: string; jobId: string } | null>(null);
  const [testFeedback, setTestFeedback] = useState("");
  const [testQueued, setTestQueued] = useState(false);
  useEffect(() => {
    if (!testJob) return;
    let live = true;
    const started = Date.now();
    let timer: ReturnType<typeof setTimeout>;
    async function poll() {
      if (!testJob || !live) return;
      try {
        const result = await getPushTestStatus(testJob.deviceId, testJob.jobId);
        if (!live) return;
        if (result.status === "sent") {
          setTestFeedback("The browser push service accepted the test. If it did not appear, check device notification settings or use Test device display.");
          return;
        }
        if (result.status === "failed" || result.status === "cancelled") {
          setTestFeedback("The server could not deliver the test. Contact support or check server delivery logs.");
          return;
        }
        setTestFeedback(result.attempts ? "Delivery failed temporarily; the server is retrying." : "Waiting for the server to deliver the test…");
      } catch (err) {
        if (!live) return;
        if (err instanceof ApiError && err.status === 404) {
          setTestFeedback("The test or device subscription is no longer registered. Turn notifications off and enable them again.");
          return;
        }
        setTestFeedback("Could not check delivery status. The test may still be queued.");
      }
      if (Date.now() - started < 55_000) timer = setTimeout(poll, 3000);
      else setTestFeedback("The test is still unconfirmed. Check the server delivery logs.");
    }
    void poll();
    return () => { live = false; clearTimeout(timer); };
  }, [testJob]);
  useEffect(() => {
    if (!testQueued) return;
    const timer = setTimeout(() => setTestQueued(false), 60000);
    return () => clearTimeout(timer);
  }, [testQueued]);
  useEffect(() => {
    setTestJob(null); setTestFeedback(""); setTestQueued(false);
  }, [userId]);
  useEffect(() => {
    const refresh = () => {
      setSupported(pushSupported());
      setNeedsInstall(isAppleMobile() && !isStandalone());
      setBlocked(typeof Notification !== "undefined" && Notification.permission === "denied");
    };
    refresh();
    window.addEventListener("focus", refresh);
    return () => window.removeEventListener("focus", refresh);
  }, []);
  const device = config?.device;
  async function perform(action: () => Promise<void>) {
    setBusy(true); setError("");
    try { await action(); } catch (err) { setError(pushError(err)); }
    finally {
      setBusy(false);
      if (typeof Notification !== "undefined") setBlocked(Notification.permission === "denied");
    }
  }
  return <>
    <PwaInstallCard />
    <SettingsSection title="Device notifications" description="Get Fanecto alerts on this browser or installed app, even when Fanecto is closed.">
      <div className="flex items-start gap-3 p-4">
        <FanectoAppIcon />
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold">{device ? "Notifications enabled" : "Web Push notifications"}</p>
          <p className="mt-1 text-xs text-muted-foreground leading-relaxed">
            {needsInstall ? "Install Fanecto on your Home Screen first, then enable notifications there."
              : !supported ? "This browser does not support device notifications."
              : device ? "You can choose the updates you receive on this device."
              : blocked ? "Notifications are blocked. Allow them in your device or browser settings."
              : failed ? "Could not check notification availability."
              : !config ? "Checking availability…"
              : !config.available ? "Device delivery is not configured yet."
              : "Turn on notifications to receive important updates without keeping Fanecto open."}
          </p>
          {failed && <Button className="mt-3" size="sm" variant="outline" onClick={reload}>Retry</Button>}
          {!device && supported && config?.available && config.public_key && <Button className="mt-3" size="sm" disabled={busy || blocked}
            onClick={() => void perform(async () => { setDevice(await enableDevicePush(userId, config.public_key!)); })}>
            <Bell className="size-4" /> {busy ? "Enabling…" : "Enable notifications"}
          </Button>}
        </div>
      </div>
      {device && <>
        {categories.map(category => <div key={category.key} className="flex items-center justify-between gap-4 border-t px-4 py-3">
          <div><Label htmlFor={`push-${category.key}`}>{category.title}</Label><p className="mt-1 text-xs leading-relaxed text-muted-foreground">{category.description}</p></div>
          <Switch id={`push-${category.key}`} checked={device[category.key]} disabled={busy}
            onCheckedChange={value => void perform(async () => {
              const { id, ...preferences } = device;
              setDevice(await updatePushPreferences(id, { ...preferences, [category.key]: value }));
            })} />
        </div>)}
        <div className="space-y-2 border-t p-4">
          <div className="flex flex-wrap gap-2">
            <Button type="button" size="sm" variant="outline" disabled={busy || testQueued} onClick={() => void perform(async () => {
              await refreshPushBinding(userId, device.id);
              const result = await testPush(device.id);
              if (result.queued) {
                setTestQueued(true);
                setTestFeedback("Waiting for the server to deliver the test…");
                setTestJob({ deviceId: device.id, jobId: result.job_id });
              }
            })}><BellRing className="size-4" /> Send test</Button>
            <Button type="button" size="sm" variant="outline" disabled={busy} onClick={() => void perform(async () => {
              await testDeviceDisplay();
              toast.info("Local display test requested. This does not test server delivery.");
            })}>Test device display</Button>
            <Button type="button" size="sm" variant="ghost" disabled={busy} onClick={() => void perform(async () => {
              await disableDevicePush(device.id); setDevice(null); setTestJob(null); setTestFeedback(""); setTestQueued(false);
            })}>Turn off on this device</Button>
          </div>
          {testFeedback && <p role="status" className="text-xs text-muted-foreground">{testFeedback}</p>}
        </div>
      </>}
      {error && <p role="alert" className="border-t p-4 text-sm text-destructive">{error}</p>}
    </SettingsSection>
  </>;
}

export function PushOffer({ userId }: { userId: string }) {
  const [show, setShow] = useState(false);
  const [key, setKey] = useState<string | null>(null);
  const [installRequired, setInstallRequired] = useState(false);
  const [busy, setBusy] = useState(false);
  const dismissalKey = `fanecto:push-offer:${userId}`;
  useEffect(() => {
    let live = true;
    setShow(false);
    try {
      if (localStorage.getItem(dismissalKey) || deviceBinding()?.userId === userId) return;
    } catch { return; }
    const install = isAppleMobile() && !isStandalone();
    if (!install && (!pushSupported() || Notification.permission === "denied")) return;
    void getPushConfig().then(config => {
      if (!live || !config.available || !config.public_key) return;
      setKey(config.public_key);
      setInstallRequired(install);
      setShow(true);
    }).catch(() => {});
    return () => { live = false; };
  }, [userId, dismissalKey]);
  function dismiss() {
    try { localStorage.setItem(dismissalKey, "1"); } catch { /* dismiss this view */ }
    setShow(false);
  }
  if (!show) return null;
  return <div className="mb-5 flex flex-wrap items-center gap-3 rounded-2xl border border-primary/15 bg-card p-4 shadow-sm">
    <FanectoAppIcon />
    <div className="min-w-[170px] flex-1">
      <h2 className="text-sm font-semibold">Stay up to date on Fanecto</h2>
      <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{installRequired
        ? "Install Fanecto on your Home Screen to receive device notifications."
        : "Get notified about messages, inspections and important updates."}</p>
    </div>
    <div className="flex flex-wrap gap-2">
      {installRequired
        ? <Button asChild size="sm"><Link to="/settings/notifications"><Smartphone className="size-4" /> Set up</Link></Button>
        : <Button type="button" size="sm" disabled={busy || !key} onClick={async () => {
          if (!key) return;
          setBusy(true);
          try { await enableDevicePush(userId, key); dismiss(); toast.success("Device notifications enabled."); }
          catch (err) { toast.error(pushError(err)); }
          finally { setBusy(false); }
        }}> <Bell className="size-4" /> {busy ? "Enabling…" : "Enable notifications"}</Button>}
      <Button type="button" size="sm" variant="ghost" disabled={busy} onClick={dismiss}>Not now</Button>
    </div>
  </div>;
}
