import { useEffect, useMemo, useReducer, useRef, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import {
  ClipboardCheck,
  FileText,
  Handshake,
  Home,
  LifeBuoy,
  MessageSquare,
  Search,
  UserRound,
  Wallet,
} from "lucide-react";
import { searchAdmin } from "@/api/services/admin";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  flattenSearchResults,
  highlightMatch,
  INITIAL_PALETTE,
  paletteReducer,
  pushRecentSearch,
  readRecentSearches,
  SEARCH_DEBOUNCE_MS,
  SEARCH_MIN_CHARS,
  type AdminSearchGroup,
  type AdminSearchItem,
} from "@/lib/fanecto/admin-search";
import { cn } from "@/lib/utils";

const ICONS: Record<string, typeof Search> = {
  user: UserRound,
  property: Home,
  payment: Wallet,
  inspection: ClipboardCheck,
  support: LifeBuoy,
  dispute: FileText,
  agreement: Handshake,
  conversation: MessageSquare,
};

function Highlight({ text, query }: { text: string; query: string }) {
  return (
    <>
      {highlightMatch(text, query).map((part, index) =>
        part.match ? (
          <mark key={index} className="rounded bg-primary/30 text-inherit">
            {part.text}
          </mark>
        ) : (
          <span key={index}>{part.text}</span>
        ),
      )}
    </>
  );
}

function ResultRow({
  item,
  query,
  active,
  onSelect,
}: {
  item: AdminSearchItem;
  query: string;
  active: boolean;
  onSelect: () => void;
}) {
  const Icon = ICONS[item.type] ?? Search;
  return (
    <button
      type="button"
      onClick={onSelect}
      className={cn(
        "flex w-full items-start gap-3 rounded-xl px-3 py-2.5 text-left transition-colors",
        active ? "bg-primary/20 text-ops-foreground" : "hover:bg-ops-foreground/10",
      )}
    >
      <Icon className="mt-0.5 size-4 shrink-0 text-primary" />
      <span className="min-w-0 flex-1">
        <span className="block truncate font-medium">
          <Highlight text={item.title} query={query} />
        </span>
        {item.subtitle ? (
          <span className="block truncate text-xs text-ops-foreground/60">
            <Highlight text={item.subtitle} query={query} />
          </span>
        ) : null}
      </span>
      {item.badge ? (
        <span className="rounded-full bg-ops-foreground/10 px-2 py-0.5 text-[10px] uppercase tracking-wide">
          {item.badge}
        </span>
      ) : null}
    </button>
  );
}

export function AdminSearch({ mobile = false }: { mobile?: boolean }) {
  const navigate = useNavigate();
  const [state, dispatch] = useReducer(paletteReducer, INITIAL_PALETTE);
  const [groups, setGroups] = useState<AdminSearchGroup[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [recent, setRecent] = useState<string[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);
  const items = useMemo(() => flattenSearchResults(groups), [groups]);

  useEffect(() => {
    setRecent(readRecentSearches());
  }, [state.open]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const typing =
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable);
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        dispatch({ type: "toggle" });
        return;
      }
      if (event.key === "/" && !typing && !state.open) {
        event.preventDefault();
        dispatch({ type: "open" });
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [state.open]);

  useEffect(() => {
    if (state.open) inputRef.current?.focus();
  }, [state.open]);

  useEffect(() => {
    dispatch({ type: "results", count: items.length });
  }, [items.length]);

  useEffect(() => {
    if (!state.open) return;
    const q = state.query.trim();
    if (q.length < SEARCH_MIN_CHARS) {
      setGroups([]);
      setError("");
      setLoading(false);
      return;
    }
    let live = true;
    setLoading(true);
    const timer = window.setTimeout(() => {
      searchAdmin(q)
        .then((result) => {
          if (!live) return;
          setGroups(result.groups);
          setError("");
        })
        .catch((err: unknown) => {
          if (!live) return;
          setGroups([]);
          setError(err instanceof Error ? err.message : "Search is unavailable.");
        })
        .finally(() => {
          if (live) setLoading(false);
        });
    }, SEARCH_DEBOUNCE_MS);
    return () => {
      live = false;
      window.clearTimeout(timer);
    };
  }, [state.open, state.query]);

  function go(item: AdminSearchItem) {
    setRecent(pushRecentSearch(state.query || item.title));
    dispatch({ type: "close" });
    void navigate({ href: item.href });
  }

  function onPaletteKey(event: React.KeyboardEvent) {
    if (event.key === "Escape") {
      event.preventDefault();
      dispatch({ type: "close" });
    } else if (event.key === "ArrowDown") {
      event.preventDefault();
      dispatch({ type: "move", delta: 1, count: items.length });
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      dispatch({ type: "move", delta: -1, count: items.length });
    } else if (event.key === "Enter") {
      event.preventDefault();
      const item = items[state.activeIndex];
      if (item) go(item);
    }
  }

  const panel = (
    <div
      className={cn(
        "flex flex-col overflow-hidden bg-ops text-ops-foreground",
        mobile ? "h-full" : "max-h-[min(32rem,70dvh)] rounded-2xl border border-ops-foreground/15 shadow-2xl",
      )}
      onKeyDown={onPaletteKey}
    >
      <div className="flex items-center gap-2 border-b border-ops-foreground/10 px-3 py-2">
        <Search className="size-4 text-ops-foreground/50" />
        <Input
          ref={inputRef}
          value={state.query}
          onChange={(e) => dispatch({ type: "setQuery", query: e.target.value })}
          placeholder="Search people, listings, payments…"
          className="border-0 bg-transparent text-ops-foreground shadow-none focus-visible:ring-0"
        />
        <kbd className="hidden rounded border border-ops-foreground/15 px-1.5 py-0.5 text-[10px] text-ops-foreground/50 sm:inline">
          Esc
        </kbd>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto p-2">
        {state.query.trim().length < SEARCH_MIN_CHARS ? (
          <div className="space-y-2 p-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-ops-foreground/50">
              Recent searches
            </p>
            {recent.length ? (
              recent.map((item) => (
                <button
                  key={item}
                  type="button"
                  className="block w-full rounded-lg px-2 py-2 text-left text-sm hover:bg-ops-foreground/10"
                  onClick={() => dispatch({ type: "setQuery", query: item })}
                >
                  {item}
                </button>
              ))
            ) : (
              <p className="text-sm text-ops-foreground/60">Type at least 2 characters.</p>
            )}
          </div>
        ) : loading ? (
          <p className="p-3 text-sm text-ops-foreground/60">Searching…</p>
        ) : error ? (
          <div className="space-y-2 p-3">
            <p className="text-sm text-ops-foreground/70">{error}</p>
            <Button
              size="sm"
              variant="outline"
              onClick={() => dispatch({ type: "setQuery", query: state.query })}
            >
              Retry
            </Button>
          </div>
        ) : !items.length ? (
          <p className="p-3 text-sm text-ops-foreground/60">No matches for “{state.query}”.</p>
        ) : (
          groups.map((group) => (
            <div key={group.type} className="mb-2">
              <p className="px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-ops-foreground/50">
                {group.label}
              </p>
              {group.items.map((item) => {
                const index = items.findIndex((row) => row.type === item.type && row.id === item.id);
                return (
                  <ResultRow
                    key={`${item.type}-${item.id}`}
                    item={item}
                    query={state.query}
                    active={index === state.activeIndex}
                    onSelect={() => go(item)}
                  />
                );
              })}
            </div>
          ))
        )}
      </div>
    </div>
  );

  return (
    <>
      {mobile ? (
        <button
          type="button"
          aria-label="Search Control Centre"
          className="grid size-11 place-items-center rounded-full hover:bg-ops-foreground/10 lg:hidden"
          onClick={() => dispatch({ type: "open" })}
        >
          <Search className="size-4" />
        </button>
      ) : (
        <button
          type="button"
          onClick={() => dispatch({ type: "open" })}
          className="hidden min-w-0 flex-1 items-center gap-2 rounded-xl border border-ops-foreground/15 bg-ops-foreground/5 px-3 py-2 text-left text-sm text-ops-foreground/60 hover:bg-ops-foreground/10 lg:flex"
        >
          <Search className="size-4" />
          <span className="truncate">Search Control Centre</span>
          <kbd className="ml-auto rounded border border-ops-foreground/15 px-1.5 py-0.5 text-[10px]">
            ⌘K
          </kbd>
        </button>
      )}
      {state.open ? (
        <div className="fixed inset-0 z-50">
          <button
            type="button"
            aria-label="Close search"
            className="absolute inset-0 bg-black/50"
            onClick={() => dispatch({ type: "close" })}
          />
          <div
            className={cn(
              "absolute bg-ops",
              mobile
                ? "inset-0"
                : "left-1/2 top-20 w-[min(40rem,calc(100vw-2rem))] -translate-x-1/2",
            )}
          >
            {mobile ? (
              <div className="flex items-center justify-between px-4 py-3">
                <p className="font-semibold">Search</p>
                <Button variant="ghost" size="sm" onClick={() => dispatch({ type: "close" })}>
                  Close
                </Button>
              </div>
            ) : null}
            {panel}
          </div>
        </div>
      ) : null}
    </>
  );
}
