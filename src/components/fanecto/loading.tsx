import { Skeleton } from "@/components/ui/skeleton";
import { CardRows, HomeCards, ProfileSkeleton, PropertySkeleton } from "./page-loading";

// Local data placeholders never render another app header or navigation.
export function Loading({ kind = "rows" }: { kind?: "homes" | "rows" | "thread" | "profile" | "home" }) {
  return <div role="status" aria-label="Loading content" aria-busy="true">
    <div aria-hidden="true">
      {kind === "homes" ? <div className="mt-6"><HomeCards /></div>
        : kind === "profile" ? <ProfileSkeleton person />
        : kind === "home" ? <PropertySkeleton />
        : kind === "thread" ? <div className="space-y-4">{Array.from({ length: 4 }, (_, i) => <Skeleton key={i} className={i % 2 ? "ml-auto h-14 w-7/12 rounded-2xl rounded-br-sm" : "h-10 w-2/5 rounded-2xl rounded-bl-sm"} />)}</div>
        : <CardRows />}
    </div>
  </div>;
}
