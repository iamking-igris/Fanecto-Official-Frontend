import { Skeleton } from "@/components/ui/skeleton";

export function Loading({
  kind = "rows",
}: {
  kind?: "homes" | "rows" | "thread" | "profile" | "home";
}) {
  const cards = kind === "homes";
  return (
    <div
      role="status"
      aria-label="Loading"
      className={cards ? "grid gap-5 sm:grid-cols-2 lg:grid-cols-3" : "space-y-4"}
    >
      {kind === "profile" && (
        <div className="flex items-center gap-4 rounded-2xl border p-5">
          <Skeleton className="size-20 shrink-0 rounded-full" />
          <div className="flex-1 space-y-3">
            <Skeleton className="h-6 w-4/5" />
            <Skeleton className="h-4 w-1/2" />
          </div>
        </div>
      )}
      {kind === "home" && <Skeleton className="aspect-[2/1] max-h-96 w-full rounded-2xl" />}
      {Array.from({ length: cards ? 6 : 4 }, (_, i) =>
        kind === "thread" ? (
          <Skeleton
            key={i}
            className={
              i % 2
                ? "ml-auto h-14 w-7/12 rounded-2xl rounded-br-sm"
                : "h-10 w-2/5 rounded-2xl rounded-bl-sm"
            }
          />
        ) : (
          <div key={i} className={cards ? "space-y-3" : "flex items-center gap-3 py-2"}>
            {cards ? (
              <Skeleton className="aspect-[4/3] w-full rounded-2xl" />
            ) : kind === "rows" ? (
              <Skeleton className="size-10 shrink-0 rounded-full" />
            ) : null}
            <div className="flex-1 space-y-2">
              <Skeleton className={i % 2 ? "h-4 w-1/2" : "h-4 w-2/3"} />
              <Skeleton className="h-3 w-1/3" />
            </div>
          </div>
        ),
      )}
    </div>
  );
}
