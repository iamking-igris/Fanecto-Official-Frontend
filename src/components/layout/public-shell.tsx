import { Link, useRouterState } from "@tanstack/react-router";
import { Menu } from "lucide-react";
import { Logo } from "@/components/fanecto/logo";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { ROLE_HOME } from "@/lib/fanecto/constants";
import { useCurrentFanectoUser } from "@/lib/fanecto/store";
import { cn } from "@/lib/utils";
import { MaintenanceBanner } from "@/components/fanecto/maintenance-banner";
import { usePlatformConfig } from "@/lib/fanecto/use-platform-config";
import { formatPlatformFeeLabel } from "@/lib/fanecto/platform-config";

const links = [
  { to: "/properties", label: "Homes" },
  { to: "/roommates", label: "Roommates" },
  { to: "/how-it-works", label: "How it works" },
  { to: "/pricing", label: "Pricing" },
  { to: "/about", label: "About" },
];

export function PublicShell({ children }: { children: React.ReactNode }) {
  const user = useCurrentFanectoUser();
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  return (
    <div className="min-h-dvh bg-background text-foreground">
      <MaintenanceBanner />
      <header className="sticky top-0 z-40 border-b border-border/80 bg-background/90 backdrop-blur-md">
        <div className="flex h-16 w-full items-center justify-between gap-2 px-3 sm:gap-3 sm:px-6 lg:grid lg:grid-cols-[1fr_auto_1fr] lg:px-10 xl:px-12">
          <Logo className="min-w-0 shrink-0 max-[359px]:[&>span]:hidden lg:justify-self-start" />
          <nav aria-label="Main navigation" className="hidden items-center gap-6 lg:flex xl:gap-7">
            {links.map((l) => (
              <Link
                key={l.to}
                to={l.to}
                className={cn(
                  "relative inline-flex min-h-11 items-center px-1.5 py-2 text-sm text-muted-foreground transition-colors duration-200 hover:text-foreground",
                  pathname.startsWith(l.to) && "text-foreground",
                )}
              >
                {l.label}
                <span
                  className={cn(
                    "absolute -bottom-1 left-0 h-px bg-primary transition-[width] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]",
                    pathname.startsWith(l.to) ? "w-full" : "w-0",
                  )}
                />
              </Link>
            ))}
          </nav>
          <div className="flex shrink-0 items-center gap-1 sm:gap-2 lg:justify-self-end">
            {user ? (
              <Button asChild size="sm" className="h-10 px-3">
                <Link to={ROLE_HOME[user.role]}>Dashboard</Link>
              </Button>
            ) : (
              <div className="flex items-center gap-1 sm:gap-2" aria-label="Account actions">
                <Button asChild size="sm" variant="ghost" className="h-10 px-2.5 text-sm sm:px-4">
                  <Link to="/login">Sign in</Link>
                </Button>
                <Button asChild size="sm" className="h-10 px-2.5 text-sm sm:px-4">
                  <Link to="/register">Sign up</Link>
                </Button>
              </div>
            )}
            <Sheet>
              <SheetTrigger asChild>
                <Button size="icon" variant="ghost" className="size-10 shrink-0 lg:hidden" aria-label="Open menu">
                  <Menu className="size-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right">
                <SheetHeader>
                  <SheetTitle>Fanecto</SheetTitle>
                </SheetHeader>
                <div className="mt-6 flex flex-col gap-4">
                  {links.map((l) => (
                    <Link key={l.to} to={l.to} className="flex min-h-11 items-center text-base">
                      {l.label}
                    </Link>
                  ))}
                  {user ? (
                    <Button asChild>
                      <Link to={ROLE_HOME[user.role]}>Dashboard</Link>
                    </Button>
                  ) : (
                    <div className="flex flex-col gap-2 border-t border-border pt-4">
                      <Button asChild variant="charcoal">
                        <Link to="/login">Sign in</Link>
                      </Button>
                      <Button asChild variant="outline">
                        <Link to="/register">Sign up</Link>
                      </Button>
                    </div>
                  )}
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </header>
      <main className="page-enter">{children}</main>
      <SiteFooter />
    </div>
  );
}

export function SiteFooter() {
  const fee = formatPlatformFeeLabel(usePlatformConfig().platformFeePct);
  return (
    <footer className="mt-16 border-t border-border bg-card">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:grid-cols-2 lg:grid-cols-5">
        <div className="lg:col-span-2">
          <Logo />
          <p className="mt-4 max-w-sm text-sm text-muted-foreground">
            A Nigerian housing marketplace with identity checks, physical inspections and clear payments. Fanecto does
            not verify legal title from uploaded documents.
          </p>
        </div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">Product</p>
          <ul className="mt-3 space-y-2 text-sm">
            <li><Link to="/properties" className="inline-flex min-h-11 items-center transition-colors hover:text-primary">Homes</Link></li>
            <li><Link to="/roommates" className="inline-flex min-h-11 items-center transition-colors hover:text-primary">Roommates</Link></li>
            <li><Link to="/how-it-works" className="inline-flex min-h-11 items-center transition-colors hover:text-primary">How it works</Link></li>
            <li><Link to="/pricing" className="inline-flex min-h-11 items-center transition-colors hover:text-primary">Pricing</Link></li>
          </ul>
        </div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">Company</p>
          <ul className="mt-3 space-y-2 text-sm">
            <li><Link to="/about" className="inline-flex min-h-11 items-center transition-colors hover:text-primary">About</Link></li>
            <li><Link to="/faq" className="inline-flex min-h-11 items-center transition-colors hover:text-primary">FAQ</Link></li>
            <li><Link to="/contact" className="inline-flex min-h-11 items-center transition-colors hover:text-primary">Contact</Link></li>
            <li><Link to="/help" className="inline-flex min-h-11 items-center transition-colors hover:text-primary">Help & support</Link></li>
          </ul>
        </div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">Legal</p>
          <ul className="mt-3 space-y-2 text-sm">
            <li><Link to="/terms" className="inline-flex min-h-11 items-center transition-colors hover:text-primary">Terms</Link></li>
            <li><Link to="/privacy" className="inline-flex min-h-11 items-center transition-colors hover:text-primary">Privacy</Link></li>
            <li><Link to="/login" className="inline-flex min-h-11 items-center transition-colors hover:text-primary">Sign in</Link></li>
            <li><Link to="/register" className="inline-flex min-h-11 items-center transition-colors hover:text-primary">Create account</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-border px-4 py-4 text-center text-xs text-muted-foreground">
        © Fanecto · Fees: {fee} rental · ₦3,000 roommate connection · 20% inspection fee deducted from the inspector payout
      </div>
    </footer>
  );
}
