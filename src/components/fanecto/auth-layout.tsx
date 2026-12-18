import type { ReactNode } from "react";
import { Logo } from "./logo";

export function AuthLayout({ children }: { children: ReactNode }) {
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
      <section className="mx-auto my-auto w-full min-w-0 max-w-lg px-5 py-7 sm:px-8 sm:py-12 [&_input:not([type=radio])]:h-11 [&_button.w-full]:min-h-11">
        <Logo />
        {children}
      </section>
    </main>
  );
}
