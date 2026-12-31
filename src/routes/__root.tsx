import { createRootRoute, HeadContent, Outlet, Scripts, useRouter } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { PresenceProvider } from "@/lib/fanecto/presence";
import { PushRuntime } from "@/components/fanecto/device-push";
import { JourneyGuideGate } from "@/components/fanecto/journey-guide";
import { PaymentMonitor } from "@/components/fanecto/payment-monitor";
import { RealtimeBridge } from "@/lib/fanecto/realtime-bridge";
import { AuthProvider } from "@/lib/auth/provider";
import { BackendStatusNotice } from "@/components/backend-status-notice";
import { PreviewHostBridge } from "@/components/preview-host-bridge";
import { PlatformConfigBridge } from "@/components/fanecto/platform-config-bridge";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Toaster } from "sonner";
import { hasAccessToken, onUnauthorized } from "@/api";
import { fetchMe } from "@/api/services/auth";
import { useFanecto } from "@/lib/fanecto/store";
import appCss from "../styles.css?url";
import siteIdentity from "@/lib/og/site.json";
import { homeStructuredData, publicPageSeo, seoHead } from "@/lib/seo/site";

export const Route = createRootRoute({
  head: ({ matches }) => {
    const leaf = matches.at(-1);
    const isError = !leaf || matches.some(match => match._notFound || match.status === "error" || match.status === "notFound");
    const page = publicPageSeo(isError ? "" : leaf.routeId);
    const seo = seoHead(page);
    return {
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1, viewport-fit=cover" },
      ...seo.meta,
      ...(page.path === "/" ? [{ "script:ld+json": homeStructuredData() }] : []),
      { name: "theme-color", content: siteIdentity.pwaThemeColor },
      { name: "apple-mobile-web-app-status-bar-style", content: "default" },
    ],
    links: [
      ...seo.links,
      { rel: "icon", href: "/favicon.ico", sizes: "any" },
      { rel: "icon", type: "image/png", sizes: "96x96", href: "/favicon.png" },
      { rel: "stylesheet", href: appCss },
      { rel: "manifest", href: "/__grok/manifest.webmanifest" },
      { rel: "apple-touch-icon", sizes: "180x180", href: "/apple-touch-icon.png" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Newsreader:opsz,wght@6..72,400;6..72,500;6..72,600;6..72,700&family=Plus+Jakarta+Sans:ital,wght@0,400;0,500;0,600;0,700;0,800;1,400&display=swap",
      },
    ],
    };
  },
  component: Root,
});

function Root() {
  const [ready, setReady] = useState(false);
  return (
    <html lang="en" className="antialiased" suppressHydrationWarning>
      <head>
        <HeadContent />
      </head>
      <body>
        <PreviewHostBridge />
        <PlatformConfigBridge />
        <BackendStatusNotice />
        <SessionBootstrap setReady={setReady} />
        <PushRuntime />
        <AuthProvider ready={ready}>
          <PaymentMonitor ready={ready} />
          <RealtimeBridge />
          <PresenceProvider ready={ready}>
          <TooltipProvider delayDuration={200}>
            <JourneyGuideGate><Outlet /></JourneyGuideGate>
            <Toaster richColors position="top-center" />
          </TooltipProvider>
          </PresenceProvider>
        </AuthProvider>
        <Scripts />
      </body>
    </html>
  );
}

/**
 * Client-side session bootstrap, in order:
 *
 * 1. Rehydrate the Zustand store (existing behaviour — restores UI state).
 * 2. Restore the SESSION FROM THE BACKEND: a tab-scoped JWT (if any) is
 *    revalidated with `GET /auth/me`; the server's answer replaces whatever
 *    the store had persisted. A persisted `sessionUserId` with NO token is
 *    explicitly treated as signed out — localStorage is never proof of auth.
 * 3. Subscribe to 401s: any rejected token drops local session state and
 *    routes to sign-in once, with a friendly message.
 *
 * Runs after mount, so server-rendered HTML never claims a session.
 */
function SessionBootstrap({ setReady }: { setReady: (value: boolean) => void }) {
  const router = useRouter();

  useEffect(() => {
    let cancelled = false;

    async function restore() {
      try {
        await useFanecto.persist.rehydrate();
      } catch {
        // Persisted state is a cache; a broken cache must not block sign-in.
      }
      if (cancelled) return;

      if (!hasAccessToken()) {
        // Token is the only credential; a stale persisted id never authenticates.
        useFanecto.getState().signOut({ preserveDevicePush: true });
        return;
      }
      try {
        const user = await fetchMe();
        if (!cancelled) useFanecto.getState().setSessionUser(user);
      } catch (err) {
        // 401 → the client already cleared the token; drop the local session.
        // Any other failure (offline, backend down, env not configured) keeps
        // the cached profile — connectivity is surfaced by the API layer and
        // the status-notice banner, not by faking a sign-out.
        const status = (err as { status?: number | null })?.status;
        if (!cancelled && status === 401) {
          useFanecto.getState().signOut({ preserveDevicePush: true });
        }
      }
    }

    void restore().finally(() => {
      if (!cancelled) setReady(true);
    });

    const unsubscribe = onUnauthorized(() => {
      const hadSession = useFanecto.getState().sessionUserId !== null;
      useFanecto.getState().signOut({ preserveDevicePush: true });
      if (hadSession) {
        toast.error("Your session has expired. Please sign in again.");
        void router.navigate({ to: "/login" });
      }
    });

    return () => {
      cancelled = true;
      unsubscribe();
    };
  }, [router, setReady]);

  return null;
}


