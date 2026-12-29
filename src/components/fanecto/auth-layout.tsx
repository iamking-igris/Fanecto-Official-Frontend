import type { ReactNode } from "react";
import { Logo } from "./logo";
import { Link, useRouterState } from "@tanstack/react-router";
import { cn } from "@/lib/utils";

export function AuthLayout({ children }: { children: ReactNode }) {
  const registering = useRouterState({ select: s => s.location.pathname === "/register" });
  return (
    <main className="mx-auto grid min-h-dvh max-w-screen-2xl bg-background lg:grid-cols-[45%_1fr]">
      <aside className="sticky top-0 hidden h-dvh p-5 lg:block">
        <div className="relative flex h-full items-end overflow-hidden rounded-3xl bg-charcoal p-10 xl:p-14">
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-cover bg-[position:61%_center]"
            style={{
              backgroundImage:
                "linear-gradient(to top, rgba(21,12,10,0.92), rgba(21,12,10,0.64) 28%, rgba(21,12,10,0.08) 63%, transparent), url('/og.jpg')",
            }}
          />
          <div className="relative text-white">
            <p className="mb-4 text-xs font-semibold tracking-[0.2em]">
              STUDENT HOUSING
            </p>
            <p className="max-w-sm font-display text-4xl leading-tight tracking-tight xl:text-5xl">
              Find your next home near campus.
            </p>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-white/85">
              Explore listings, arrange inspections and keep your conversations
              in one place.
            </p>
          </div>
        </div>
      </aside>
      <section className="mx-auto w-full min-w-0 max-w-lg px-5 py-6 sm:px-8 sm:py-12 lg:my-auto [&_input:not([type=radio])]:text-base [&_input:not([type=radio])]:h-11 [&_button.w-full]:min-h-11">
        <div className="flex items-center justify-between gap-4">
          <Logo />
          <Link to="/" className="shrink-0 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground">Back to home</Link>
        </div>
        <nav aria-label="Account access" className="mt-6 grid grid-cols-2 gap-1 rounded-xl border border-border bg-muted p-1">
          <Link to="/login" aria-current={!registering ? "page" : undefined} className={cn("flex min-h-11 items-center justify-center rounded-lg px-3 text-sm font-semibold transition-colors focus-visible:ring-2 focus-visible:ring-ring", !registering ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground")}>Sign in</Link>
          <Link to="/register" aria-current={registering ? "page" : undefined} className={cn("flex min-h-11 items-center justify-center rounded-lg px-3 text-sm font-semibold transition-colors focus-visible:ring-2 focus-visible:ring-ring", registering ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground")}>Sign up</Link>
        </nav>
        {children}
      </section>
    </main>
  );
}
