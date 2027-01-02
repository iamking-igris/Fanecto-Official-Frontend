import { createContext, useContext, type ReactNode } from "react";
import { useRouterState } from "@tanstack/react-router";
import { Skeleton } from "@/components/ui/skeleton";
import { useCurrentFanectoUser } from "@/lib/fanecto/store";
import { resolvePageSkeleton, type LoadingRole, type PageLayout } from "@/lib/fanecto/page-loading";
import { cn } from "@/lib/utils";

export const LoadingInsideShell = createContext(false);
const card = "rounded-2xl border border-border bg-card p-4 sm:p-5";
const repeat = (n: number, render: (i: number) => ReactNode) =>
  Array.from({ length: n }, (_, i) => <div key={i}>{render(i)}</div>);

function Lines({ count = 3 }: { count?: number }) {
  return <div className="space-y-2.5">{repeat(count, i => <Skeleton className={cn("h-4", i === count - 1 ? "w-3/5" : "w-full")} />)}</div>;
}
function Title({ actions = false, kicker = true }: { actions?: boolean; kicker?: boolean }) {
  return <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
    <div className="w-full max-w-2xl space-y-2">
      {kicker && <Skeleton className="h-3 w-24" />}
      <Skeleton className="h-9 w-3/5 max-w-80 sm:h-10" />
      <Skeleton className="h-4 w-full max-w-lg" />
      <Skeleton className="h-4 w-2/3 sm:hidden" />
    </div>
    {actions && <Skeleton className="h-10 w-32 shrink-0 rounded-xl" />}
  </div>;
}
function Tabs({ count = 3 }: { count?: number }) {
  return <div className="flex max-w-full flex-wrap gap-2">{repeat(count, i => <Skeleton className={cn("h-10 rounded-full", i === 0 ? "w-16" : "w-24")} />)}</div>;
}
export function Stats({ count = 4, admin = false }: { count?: number; admin?: boolean }) {
  return <div className={cn("grid gap-3", admin ? count === 6 ? "sm:grid-cols-2 xl:grid-cols-3" : "sm:grid-cols-2 xl:grid-cols-4" : "grid-cols-2 lg:grid-cols-4")}>{repeat(count, () => <div className={card + " space-y-3"}><Skeleton className="size-8 rounded-xl" /><Skeleton className="h-7 w-1/2" /><Skeleton className="h-3 w-4/5" /></div>)}</div>;
}
export function CardRows({ count = 3, avatar = false, actions = false }: { count?: number; avatar?: boolean; actions?: boolean }) {
  return <div className="space-y-3">{repeat(count, () => <div className={card + " space-y-3"}>
    <div className="flex items-center gap-3">{avatar && <Skeleton className="size-10 shrink-0 rounded-full" />}<div className="min-w-0 flex-1 space-y-2"><Skeleton className="h-5 w-3/5"/><Skeleton className="h-4 w-4/5"/></div><Skeleton className="h-6 w-16 rounded-full"/></div>
    {actions && <div className="flex gap-2 border-t pt-3"><Skeleton className="h-9 w-20"/><Skeleton className="h-9 w-28"/></div>}
  </div>)}</div>;
}
function InfoRows({ count = 4 }: { count?: number }) {
  return <div className="divide-y overflow-hidden rounded-2xl border bg-card">{repeat(count, () => <div className="flex items-center justify-between gap-4 px-4 py-4"><Skeleton className="h-4 w-1/3"/><Skeleton className="h-4 w-1/4"/></div>)}</div>;
}
function FormFields({ count = 4 }: { count?: number }) {
  return <div className={card + " space-y-5"}>{repeat(count, () => <div className="space-y-2"><Skeleton className="h-4 w-28"/><Skeleton className="h-11 w-full rounded-xl"/></div>)}<Skeleton className="h-11 w-32 rounded-xl"/></div>;
}
export function ProfileSkeleton({ person = false, provider = false }: { person?: boolean; provider?: boolean }) {
  return <div className="space-y-5">
    {!person && <Title />}
    <div className="flex flex-wrap items-center gap-4 rounded-2xl border border-border bg-gradient-to-br from-primary/10 to-card p-4 sm:p-6">
      <Skeleton className="size-16 shrink-0 rounded-full sm:size-20"/>
      <div className="min-w-0 flex-1 space-y-3"><Skeleton className="h-7 w-4/5"/><Skeleton className="h-6 w-24 rounded-full"/><Skeleton className="h-4 w-2/3"/><Skeleton className="h-4 w-4/5"/></div>
      {!person && <Skeleton className="h-10 w-24 rounded-xl"/>}
    </div>
    <InfoRows count={provider ? 6 : 4}/>
    {(person || provider) && <><CardRows count={1}/><CardRows count={1}/></>}
  </div>;
}
export function HomeCards({ count = 6 }: { count?: number }) {
  return <div className="grid gap-5 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">{repeat(count, () => <div className="overflow-hidden rounded-2xl border bg-card"><Skeleton className="h-52 w-full rounded-none sm:h-64"/><div className="space-y-3 p-4"><Skeleton className="h-5 w-4/5"/><Skeleton className="h-4 w-1/2"/><Skeleton className="h-4 w-3/5"/></div></div>)}</div>;
}
export function PropertySkeleton() {
  return <div className="mx-auto max-w-6xl space-y-6 px-4 py-6">
    <Skeleton className="h-9 w-24"/>
    <Skeleton className="aspect-[4/3] w-full rounded-2xl lg:hidden"/>
    <div className="hidden grid-cols-4 grid-rows-2 gap-2 overflow-hidden rounded-3xl lg:grid">
      <Skeleton className="col-span-2 row-span-2 h-96 rounded-none"/>{repeat(4, () => <Skeleton className="h-full min-h-40 rounded-none"/>)}
    </div>
    <div className="grid gap-8 lg:grid-cols-[1fr_20rem]"><div className="space-y-5"><Skeleton className="h-6 w-28 rounded-full"/><Title kicker={false}/><Tabs/><div className={card}><Lines count={4}/></div><InfoRows count={3}/></div><div className={card + " h-fit space-y-4"}><Skeleton className="h-8 w-2/3"/><Lines count={2}/><Skeleton className="h-12 w-full"/><Skeleton className="h-12 w-full"/></div></div>
  </div>;
}
export function InboxSkeleton({ thread = false }: { thread?: boolean }) {
  return <div className="flex h-[calc(100dvh-9rem-env(safe-area-inset-top)-env(safe-area-inset-bottom))] min-h-80 overflow-hidden rounded-2xl border bg-card lg:h-[calc(100dvh-5rem)]">
    <div className={cn("w-full shrink-0 border-r lg:block lg:w-72", thread && "hidden")}><div className="space-y-3 border-b p-3"><Skeleton className="h-5 w-24"/><Skeleton className="h-9 w-full"/><Tabs/></div><div className="divide-y">{repeat(6, () => <div className="flex items-center gap-3 p-3"><Skeleton className="size-10 shrink-0 rounded-full"/><div className="flex-1 space-y-2"><Skeleton className="h-4 w-4/5"/><Skeleton className="h-3 w-3/5"/></div></div>)}</div></div>
    <div className={cn("min-w-0 flex-1 flex-col", thread ? "flex" : "hidden lg:flex")}><div className="flex items-center gap-3 border-b p-3"><Skeleton className="size-10 rounded-full"/><div className="flex-1 space-y-2"><Skeleton className="h-5 w-40"/><Skeleton className="h-3 w-24"/></div></div><div className="flex-1 space-y-4 p-4">{repeat(5, i => <Skeleton className={cn("h-12 rounded-2xl", i % 2 ? "ml-auto w-2/5" : "w-3/5")}/>)}</div><div className="border-t p-3"><Skeleton className="h-11 w-full rounded-full"/></div></div>
    <div className="hidden w-64 shrink-0 space-y-4 border-l p-3 lg:block xl:w-72"><CardRows count={1} avatar/><Skeleton className="aspect-[4/3] w-full rounded-xl"/><Lines/></div>
  </div>;
}
export function AgreementSkeleton() {
  return <div className={card + " space-y-5"}><div className="flex items-center justify-between"><Skeleton className="h-8 w-3/5"/><Skeleton className="h-6 w-16 rounded-full"/></div><Skeleton className="h-5 w-4/5"/><div className="space-y-3 rounded-2xl bg-secondary/40 p-4"><Skeleton className="h-4 w-2/3"/><Skeleton className="h-8 w-16"/><Lines count={2}/></div><Lines/><Tabs count={2}/><Skeleton className="h-6 w-24"/><InfoRows count={2}/></div>;
}

export function AdminDataSkeleton({ layout, path, rows = 4 }: { layout: PageLayout; path: string; rows?: number }) {
  if (layout === "admin-overview" && path === "/admin") return <div className="space-y-4"><Stats admin count={6}/><div className="grid gap-4 xl:grid-cols-[1.1fr_0.9fr]"><InfoRows count={5}/><CardRows count={3}/></div></div>;
  if (layout === "admin-analytics") return <div className="space-y-4"><Stats admin count={8}/><div className={card + " space-y-5"}><Skeleton className="h-6 w-40"/><Skeleton className="h-56 w-full"/></div><div className="grid gap-4 lg:grid-cols-3">{repeat(3, () => <div className={card + " space-y-3"}><Skeleton className="h-5 w-32"/><Skeleton className="mx-auto size-32 rounded-full"/><Lines count={2}/></div>)}</div></div>;
  if (layout === "admin-detail") return <div className="space-y-4"><CardRows count={1} avatar actions/><InfoRows count={5}/><CardRows count={2}/></div>;
  if (layout === "admin-settings") return <FormFields count={5}/>;
  if (layout === "admin-backups") return <div className="space-y-5"><CardRows count={2}/><Stats/><CardRows count={3}/></div>;
  return <CardRows count={rows} avatar={path === "/admin/users"} actions/>;
}

function Content({ layout, role, frame, path, thread }: { layout: PageLayout; role: LoadingRole; frame: string; path: string; thread: boolean }) {
  const publicPadding = frame === "public" ? "px-4 py-12 sm:py-16" : "";
  const narrow = "mx-auto max-w-2xl space-y-5";
  switch (layout) {
    case "home": return <><div className="bg-charcoal/90"><div className="mx-auto max-w-6xl space-y-8 px-4 py-16 sm:py-24 lg:py-28"><Skeleton className="h-3 w-52 bg-white/20"/><Skeleton className="h-24 w-full max-w-3xl bg-white/20 sm:h-32"/><Skeleton className="h-12 w-full max-w-xl bg-white/20"/><Skeleton className="h-24 w-full max-w-xl rounded-2xl bg-white/80 sm:h-14"/><Skeleton className="h-4 w-3/4 max-w-lg bg-white/20"/></div></div><div className="mx-auto max-w-6xl space-y-6 px-4 py-12"><Title/><HomeCards/></div></>;
    case "about": return <div className="mx-auto max-w-3xl space-y-6 px-4 py-12 sm:py-16"><Skeleton className="h-3 w-16"/><Skeleton className="h-24 w-full sm:h-28"/><Lines count={4}/><Lines count={4}/><Lines count={3}/><div className="grid gap-3 pt-4 sm:grid-cols-3">{repeat(3, () => <div className={card + " space-y-2"}><Skeleton className="h-3 w-3/4"/><Skeleton className="h-7 w-1/2"/></div>)}</div><Skeleton className="mt-12 h-7 w-3/4"/><InfoRows/><Skeleton className="h-11 w-32"/></div>;
    case "article": return <div className={cn("mx-auto max-w-3xl space-y-6", publicPadding)}><Title/>{repeat(5, () => <div className="space-y-3"><Skeleton className="h-6 w-2/5"/><Lines count={5}/></div>)}</div>;
    case "help": return <div className="mx-auto max-w-3xl space-y-6 px-4 py-12 sm:py-16"><Title/><Skeleton className="h-11 w-full rounded-xl"/><CardRows count={4}/><FormFields count={3}/></div>;
    case "faq": return <div className={cn("mx-auto max-w-3xl space-y-6", publicPadding)}><Title/><InfoRows count={7}/></div>;
    case "pricing": return <div className={cn("mx-auto max-w-6xl space-y-6", publicPadding)}><Title/><div className="grid gap-4 sm:grid-cols-3">{repeat(3, () => <div className={card + " space-y-5"}><Skeleton className="h-6 w-2/3"/><Skeleton className="h-12 w-1/2"/><Lines count={5}/><Skeleton className="h-11 w-full"/></div>)}</div></div>;
    case "how": return <div className="mx-auto max-w-6xl space-y-8 px-4 py-12 sm:py-16"><Title/><div className="grid gap-3 sm:grid-cols-3">{repeat(6, () => <div className={card + " space-y-4"}><Skeleton className="size-10"/><Skeleton className="h-6 w-3/4"/><Lines/></div>)}</div></div>;
    case "contact": case "support": return <div className={cn("mx-auto max-w-xl space-y-5", publicPadding)}><Title/><FormFields count={4}/></div>;
    case "auth": case "register": return <div className="space-y-5"><Title kicker={false}/><Skeleton className="h-11 w-full rounded-xl"/><FormFields count={layout === "register" ? 6 : path === "/forgot-password" ? 1 : 2}/></div>;
    case "profile": return <div className={narrow + " p-3 sm:p-5"}><ProfileSkeleton provider={["landlord","agent","inspector"].includes(role)}/></div>;
    case "person": return <div className={narrow + " py-4 pb-10"}><Skeleton className="h-8 w-24"/><ProfileSkeleton person/></div>;
    case "property": return <PropertySkeleton/>;
    case "inbox": return <InboxSkeleton thread={thread}/>;
    case "homes": return <div className={cn("mx-auto max-w-6xl space-y-6", frame === "public" && "px-4 py-6")}><Title/>{path !== "/saved" && <><Skeleton className="h-12 w-full rounded-xl"/><Tabs count={4}/></>}<HomeCards/></div>;
    case "roommates": if (frame === "public") return <><div className="mx-auto grid max-w-6xl items-center gap-8 px-5 py-12 sm:px-6 sm:py-16 lg:grid-cols-[0.95fr_1.05fr] lg:gap-12 lg:py-20"><div className="space-y-5"><Title/><Lines/><Tabs count={2}/></div><Skeleton className="aspect-[4/3] w-full rounded-3xl"/></div><div className="mx-auto max-w-6xl space-y-6 px-5 py-14"><Title/><HomeCards count={3}/></div></>; return <div className={cn("mx-auto max-w-6xl space-y-6", publicPadding)}><Title actions/><Tabs/><HomeCards count={3}/></div>;
    case "roommate": return <div className={narrow}><ProfileSkeleton person/><FormFields count={2}/></div>;
    case "wizard": return <div className={narrow}><Title/><Skeleton className="h-2 w-full rounded-full"/><FormFields count={5}/><Tabs count={2}/></div>;
    case "inventory": return <div className="space-y-6"><Title actions/><Tabs/><CardRows actions count={4}/></div>;
    case "leads": return <div className="space-y-5"><Title actions/><Stats/><Tabs count={4}/><CardRows avatar actions count={3}/></div>;
    case "agreements": return <div className="space-y-5"><Title actions kicker={false}/>{role === "agent" && <Tabs count={4}/>}<CardRows avatar={role === "agent"} actions={role === "agent"}/></div>;
    case "agreement": return <AgreementSkeleton/>;
    case "inspections": case "reports": case "payments": case "directory": return <div className="space-y-5"><Title actions/><Tabs/><CardRows avatar={layout === "directory"} actions count={4}/></div>;
    case "inspection": return <div className={narrow}><Title/><InfoRows/><CardRows actions count={2}/></div>;
    case "settings": return <div className={narrow + " p-3 sm:p-5"}><Title/><InfoRows count={5}/><InfoRows count={3}/></div>;
    case "settings-form": case "availability": return <div className={narrow}><Title/><FormFields count={layout === "availability" ? 5 : 3}/></div>;
    case "verification": return <div className={narrow}><Title actions/><div className={card + " space-y-3"}><Lines count={2}/><Skeleton className="h-2 w-full"/></div><div className="grid gap-3 sm:grid-cols-[0.8fr_1fr]"><CardRows count={2}/><FormFields count={3}/></div></div>;
    case "dashboard": return <div className="space-y-8"><Title actions/>{role === "student" || role === "seeker" ? <><Skeleton className="h-7 w-32"/><div className={card + " space-y-4"}><Lines count={3}/><Skeleton className="h-2 w-full rounded-full"/><InfoRows count={3}/><Tabs count={2}/></div></> : <Stats/>}<div className="grid gap-4 xl:grid-cols-2"><CardRows actions count={2}/><CardRows count={2}/></div><Skeleton className="h-7 w-40"/><HomeCards count={3}/></div>;
    case "admin-overview": return <div className="mx-auto max-w-7xl space-y-6"><Title actions/><AdminDataSkeleton layout={layout} path={path}/></div>;
    case "admin-analytics": return <div className="mx-auto max-w-7xl space-y-6"><Title actions/><AdminDataSkeleton layout={layout} path={path}/></div>;
    case "admin-list": return <div className="mx-auto max-w-6xl space-y-5"><Title actions/><div className={card + " flex flex-wrap gap-2"}><Skeleton className="h-11 min-w-40 flex-1"/><Skeleton className="h-11 w-28"/><Skeleton className="h-11 w-28"/></div><CardRows count={5} avatar={path === "/admin/users"} actions/></div>;
    case "admin-detail": return <div className="mx-auto max-w-6xl space-y-5"><Title actions/><CardRows avatar actions count={1}/><InfoRows count={5}/><CardRows count={2}/></div>;
    case "admin-verification": return <div className="space-y-5"><Title actions/><Tabs count={3}/><div className="grid gap-4 lg:grid-cols-2"><CardRows avatar count={4}/><FormFields/></div></div>;
    case "admin-health": return <div className="mx-auto max-w-6xl space-y-5"><Title actions/><Stats/><CardRows actions count={3}/><InfoRows count={5}/></div>;
    case "admin-backups": return <div className="mx-auto max-w-6xl space-y-5"><Title actions/><CardRows count={2}/><Stats/><CardRows count={3}/></div>;
    case "admin-settings": return <div className="mx-auto max-w-6xl space-y-5"><Title actions/><FormFields count={5}/><InfoRows/></div>;
    default: return <div className={narrow}><Title/><CardRows count={2}/></div>;
  }
}

function Brand() {
  return <div className="inline-flex items-center gap-2.5"><img src="/brand/icon.jpg" alt="" className="size-8 rounded-[9px] object-cover sm:size-9"/><span className="text-[15px] font-extrabold tracking-[0.14em] max-[359px]:hidden sm:text-base">FANECTO</span></div>;
}
function Frame({ frame, role, path, children }: { frame: string; role: LoadingRole; path: string; children: ReactNode }) {
  if (frame === "auth") return <div className="mx-auto grid min-h-dvh max-w-screen-2xl bg-background lg:grid-cols-[45%_1fr]"><aside className="hidden h-dvh p-5 lg:block"><Skeleton className="h-full rounded-3xl"/></aside><div className="mx-auto w-full max-w-lg px-5 py-6 sm:px-8 sm:py-12 lg:my-auto"><Brand/><div className="mb-5 mt-6 grid grid-cols-2 gap-1 rounded-xl border p-1"><Skeleton className="h-11"/><Skeleton className="h-11"/></div>{children}</div></div>;
  if (frame === "public") return <div className="min-h-dvh bg-background"><header className="flex h-16 items-center justify-between gap-3 border-b px-3 sm:px-6 lg:px-10"><Brand/><div className="hidden items-center gap-6 lg:flex">{repeat(5, () => <Skeleton className="h-4 w-20"/>)}</div><div className="flex gap-2"><Skeleton className="h-10 w-16"/><Skeleton className="h-10 w-16"/><Skeleton className="size-10 lg:hidden"/></div></header>{children}</div>;
  const admin = role === "admin";
  return <div className="flex min-h-[calc(100dvh-env(safe-area-inset-top))] bg-background"><aside className={cn("sticky top-0 hidden h-dvh shrink-0 border-r lg:flex lg:flex-col", admin ? "w-64" : "w-60")}><div className="flex h-16 items-center px-4"><Brand/></div><div className="space-y-4 px-5 py-4">{repeat(admin ? 12 : 9, () => <div className="flex items-center gap-3"><Skeleton className="size-5"/><Skeleton className="h-4 w-28"/></div>)}</div></aside><div className="min-w-0 flex-1"><header className="sticky top-[env(safe-area-inset-top)] z-30 flex h-16 items-center gap-3 border-b bg-background px-4"><div className="lg:hidden"><Brand/></div>{admin && <Skeleton className="hidden h-10 flex-1 rounded-full lg:block"/>}<div className="ml-auto flex items-center gap-3">{admin && <Skeleton className="size-5"/>}<Skeleton className="size-5 rounded-full"/><Skeleton className="size-9 rounded-full"/></div></header><div className={path.endsWith("/messages") || path.endsWith("/inbox") ? "px-3 py-2 lg:px-5" : "px-4 py-6 pb-[calc(7rem+env(safe-area-inset-bottom))] lg:px-8 lg:pb-10"}>{children}</div></div><div className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t bg-background pb-[calc(0.35rem+env(safe-area-inset-bottom))] lg:hidden">{repeat(5, () => <div className="flex min-h-14 flex-col items-center justify-center gap-1"><Skeleton className="size-5"/><Skeleton className="h-3 w-9"/></div>)}</div></div>;
}

export function PageSkeleton({ roleHint, contentOnly = false }: { roleHint?: LoadingRole; contentOnly?: boolean } = {}) {
  const pathname = useRouterState({ select: s => s.location.pathname });
  const thread = useRouterState({select: s => Boolean((s.location.search as {c?: string}).c)});
  const user = useCurrentFanectoUser();
  const inside = useContext(LoadingInsideShell);
  const spec = resolvePageSkeleton(pathname, user?.role ?? roleHint);
  const content = <Content {...spec} thread={thread}/>;
  return <div role="status" aria-label="Loading page" aria-busy="true"><div aria-hidden="true" inert>{contentOnly || inside ? content : <Frame {...spec}>{content}</Frame>}</div></div>;
}
