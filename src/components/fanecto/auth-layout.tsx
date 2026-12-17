import type { ReactNode } from "react";
import { Logo } from "./logo";

export function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <main className="mx-auto grid min-h-dvh max-w-screen-2xl bg-background lg:grid-cols-[45%_1fr]">
      <aside className="sticky top-0 hidden h-dvh p-5 lg:block">
        <div className="relative flex h-full items-end overflow-hidden rounded-3xl bg-charcoal p-10 xl:p-14">
          <svg aria-hidden="true" viewBox="0 0 600 800" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full">
            <defs>
              <linearGradient id="auth-sky" x2="0" y2="1">
                <stop stopColor="#164b50" />
                <stop offset="1" stopColor="#9bbab0" />
              </linearGradient>
              <linearGradient id="auth-wall" x2="1" y2="1">
                <stop stopColor="#f0e6d2" />
                <stop offset="1" stopColor="#b4b5a1" />
              </linearGradient>
            </defs>
            <path fill="url(#auth-sky)" d="M0 0h600v800H0z" />
            <circle cx="460" cy="145" r="85" fill="#f5dfac" opacity=".7" />
            <path fill="#527a70" d="M0 400 150 280 310 420 470 260 600 370V800H0z" />
            <path fill="#274d48" d="M0 560 600 490V800H0z" />
            <path fill="#213b39" d="m72 340 238-146 235 146-25 32-210-125-215 125z" />
            <path fill="url(#auth-wall)" d="M105 350 310 228 510 350V615H105z" />
            <path fill="#899b8d" d="M510 350 560 390V590L510 615z" />
            <path fill="#254e50" d="M140 390h118v105H140zM360 390h115v105H360z" />
            <path stroke="#e6ddc7" strokeWidth="6" d="M199 390v105m-59-52h118m160-53v105m-58-52h115" />
            <path fill="#bd8e58" d="M280 456h62v159h-62z" />
            <circle cx="330" cy="540" r="4" fill="#f9e4b7" />
            <path fill="#d1c4a9" d="M260 615h100l80 185H180z" />
            <path fill="#365d50" d="M0 650Q90 550 160 680T320 800H0zM600 600Q500 550 440 710L400 800H600z" />
          </svg>
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-transparent" />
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
