import { Link } from "@tanstack/react-router";
import { ArrowRight, Check, ChevronDown, Home, LockKeyhole, MapPin, MessageCircle, Search, Send, Users, Wallet } from "lucide-react";
import { PublicShell } from "@/components/layout/public-shell";
import { Button } from "@/components/ui/button";
import { ROOMMATE_CONNECTION_FEE } from "@/lib/fanecto/constants";
import { formatNaira } from "@/lib/fanecto/format";

const fee = formatNaira(ROOMMATE_CONNECTION_FEE);

/** Public educational UI only. No real roommate profiles or connection data. */
export function RoommateLanding() {
  return (
    <PublicShell>
      <section className="bg-card">
        <div className="mx-auto grid max-w-6xl items-center gap-8 px-5 py-12 sm:px-6 sm:py-16 lg:grid-cols-[0.95fr_1.05fr] lg:gap-12 lg:py-20">
          <div>
            <p className="mb-4 inline-flex items-center gap-2 text-sm font-semibold text-primary"><Users className="size-5" aria-hidden="true" /> Fanecto Roommates</p>
            <h1 className="font-display text-5xl font-medium leading-[1.02] tracking-tight sm:text-6xl lg:text-[4.2rem]">Find your next roommate.</h1>
            <p className="mt-5 max-w-md text-base leading-relaxed text-muted-foreground sm:text-lg">Share a home, split the cost of living and connect with people looking for accommodation in the same area. All in one place.</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Button asChild size="lg"><Link to="/register" search={{ role: "student" }}>Find a roommate <ArrowRight aria-hidden="true" className="size-4" /></Link></Button>
              <Button asChild variant="outline" size="lg"><Link to="/login">Sign in</Link></Button>
            </div>
            <div className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted-foreground">
              <span className="flex items-center gap-1.5"><Check className="size-4 text-primary" aria-hidden="true" /> Free to post</span>
              <span className="flex items-center gap-1.5"><Check className="size-4 text-primary" aria-hidden="true" /> Free connection requests</span>
            </div>
          </div>
          <div className="relative overflow-hidden rounded-3xl bg-secondary">
            <img src="/brand/roommates-hero.webp" alt="Students discussing a shared home together" width={1152} height={768} fetchPriority="high" className="aspect-[4/3] w-full object-cover sm:aspect-[5/4]" />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-14 sm:px-6 sm:py-20">
        <div className="max-w-xl">
          <h2 className="font-display text-3xl font-medium tracking-tight sm:text-4xl">From house hunting to roommates.</h2>
          <p className="mt-3 text-muted-foreground">Here’s how a connection works on Fanecto.</p>
        </div>
        <div className="mt-8 grid gap-5 md:grid-cols-3">
          <Step title="Browse or post" description="Search by location, housing type and what you’re looking for. Or create your own roommate listing for free.">
            <div className="w-full max-w-[225px] rounded-xl border border-border bg-card p-3 shadow-[var(--shadow-lift)]">
              <div className="flex items-center gap-2 rounded-lg border border-border px-2.5 py-2 text-xs text-muted-foreground"><Search className="size-3.5 text-primary" /> Area or campus</div>
              <div className="mt-3 flex gap-2.5"><div className="flex size-12 shrink-0 items-center justify-center rounded-lg bg-accent text-primary"><Home className="size-6" /></div><div className="min-w-0 flex-1"><p className="text-xs font-semibold">Shared apartment</p><p className="mt-1 flex items-center gap-1 text-[11px] text-muted-foreground"><MapPin className="size-3" /> Preferred area</p><div className="mt-2 h-1.5 w-24 rounded-full bg-secondary" /></div></div>
            </div>
          </Step>
          <Step title="Send a free request" description="Found a promising post? Send a connection request. The poster can accept or decline before any payment is taken.">
            <div className="w-full max-w-[225px] rounded-xl border border-border bg-card p-3 shadow-[var(--shadow-lift)]">
              <div className="flex items-center gap-2"><div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-accent text-primary"><Send className="size-4" /></div><div><p className="text-xs font-semibold">Connection request</p><p className="text-[11px] text-muted-foreground">Waiting for a response</p></div></div>
              <div className="mt-3 flex items-center gap-2 rounded-lg bg-success/10 px-2.5 py-2 text-xs font-semibold text-success"><Check className="size-4" /> Request approved</div>
            </div>
          </Step>
          <Step title="Connect and chat" description={`If your request is approved, pay the one-time ${fee} connection fee to unlock chat after payment is confirmed. Discuss the housing details directly.`}>
            <div className="w-full max-w-[225px] rounded-xl border border-border bg-card p-3 shadow-[var(--shadow-lift)]">
              <div className="flex items-center gap-2"><div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-accent text-primary"><LockKeyhole className="size-4" /></div><div><p className="text-xs font-semibold">Connection unlocked</p><p className="text-[11px] text-muted-foreground">Payment confirmed</p></div></div>
              <div className="mt-3 flex justify-end"><span className="rounded-xl rounded-br-sm bg-primary px-2.5 py-2 text-xs text-primary-foreground">Let’s discuss the apartment.</span></div>
              <div className="mt-2 inline-flex items-center gap-1 rounded-xl rounded-bl-sm bg-secondary px-2.5 py-1.5 text-xs"><MessageCircle className="size-3" /> Sounds good!</div>
            </div>
          </Step>
        </div>
        <p className="mt-3 text-xs text-muted-foreground">Illustrative examples of the connection process; not live listings or conversations.</p>
      </section>

      <section className="border-y border-border bg-card">
        <div className="mx-auto grid max-w-6xl gap-8 px-5 py-12 sm:px-6 sm:py-16 md:grid-cols-[1fr_0.85fr] md:items-center">
          <div>
            <h2 className="font-display text-3xl font-medium tracking-tight sm:text-4xl">Only pay when you’re ready to connect.</h2>
            <p className="mt-4 max-w-md leading-relaxed text-muted-foreground">There’s no fee to create a roommate post or send a request. Once a request is approved, the person who requested the connection pays to unlock the private conversation.</p>
            <ul className="mt-6 space-y-3 text-sm">
              <li className="flex gap-2"><Check className="mt-0.5 size-4 shrink-0 text-primary" /> No payment to send a request</li>
              <li className="flex gap-2"><Check className="mt-0.5 size-4 shrink-0 text-primary" /> The poster chooses whether to accept</li>
              <li className="flex gap-2"><Check className="mt-0.5 size-4 shrink-0 text-primary" /> Chat unlocks after confirmed payment</li>
            </ul>
          </div>
          <div className="rounded-3xl bg-background p-7 sm:p-8">
            <div className="flex items-center gap-3"><div className="flex size-11 items-center justify-center rounded-xl bg-accent text-primary"><Wallet className="size-5" /></div><p className="font-semibold">Connection fee</p></div>
            <p className="mt-5 font-display text-5xl font-medium text-primary">{fee}</p>
            <p className="mt-1 text-sm text-muted-foreground">One-time per approved connection, paid by the requester.</p>
            <Button asChild className="mt-7 w-full" size="lg"><Link to="/register" search={{ role: "student" }}>Create your account <ArrowRight aria-hidden="true" className="size-4" /></Link></Button>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-3xl px-5 py-14 sm:px-6 sm:py-16">
        <h2 className="font-display text-3xl font-medium tracking-tight">Common questions</h2>
        <div className="mt-6 divide-y divide-border border-y border-border">
          {[
            ["Who can use Fanecto Roommates?", "Students and apartment seekers looking to share accommodation can browse, post and send requests after signing in."],
            ["Can I post a roommate listing for free?", "Yes. Creating a post and sending a connection request are both free."],
            ["When can I start chatting?", "Once the poster approves your request and the connection fee is confirmed, your private chat becomes available."],
            ["Does a connection guarantee the home is suitable?", "No. Discuss expectations, accommodation and costs before making commitments. A roommate connection is not a guarantee of a rental or compatibility."],
          ].map(([question, answer]) => <details key={question} className="group py-4"><summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium [&::-webkit-details-marker]:hidden">{question}<ChevronDown className="size-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180" aria-hidden="true" /></summary><p className="mt-3 text-sm leading-relaxed text-muted-foreground">{answer}</p></details>)}
        </div>
      </section>
    </PublicShell>
  );
}

function Step({ children, title, description }: { children: React.ReactNode; title: string; description: string }) {
  return <article className="overflow-hidden rounded-2xl border border-border bg-card"><div className="flex min-h-[190px] items-center justify-center bg-secondary/50 px-5 py-7" aria-hidden="true">{children}</div><div className="p-5"><h3 className="font-display text-2xl font-medium tracking-tight">{title}</h3><p className="mt-2 text-sm leading-relaxed text-muted-foreground">{description}</p></div></article>;
}
