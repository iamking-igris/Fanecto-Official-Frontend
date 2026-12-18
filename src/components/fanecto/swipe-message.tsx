import { useRef, useState, type ReactNode } from "react";
import { Reply } from "lucide-react";
import { cn } from "@/lib/utils";

const threshold = 56;

export function SwipeMessage({
  id,
  mine,
  animate,
  onReply,
  children,
}: {
  id: string;
  mine: boolean;
  animate: boolean;
  onReply?: () => void;
  children: ReactNode;
}) {
  const start = useRef<{ x: number; y: number } | null>(null);
  const [enter] = useState(animate);
  const [distance, setDistance] = useState(0);
  const suppress = useRef(false);
  const travel = useRef(0);
  const reset = () => {
    travel.current = 0;
    start.current = null;
    setDistance(0);
  };
  return (
    <div
      id={"chat-message-" + id}
      className={cn(
        "relative flex w-full min-w-0 flex-col [touch-action:pan-y_pinch-zoom]",
        mine ? "items-end" : "items-start",
        enter && "chat-arrive",
      )}
      onTouchStart={(e) => {
        suppress.current = false;
        if (
          !onReply ||
          e.touches.length !== 1 ||
          (e.target as Element).closest("input, audio, video, a, button")
        )
          return reset();
        start.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
      }}
      onTouchMove={(e) => {
        if (!start.current || e.touches.length !== 1) return reset();
        const dx = e.touches[0].clientX - start.current.x;
        const dy = Math.abs(e.touches[0].clientY - start.current.y);
        travel.current = dx;
        if (Math.max(Math.abs(dx), dy) < 8) return setDistance(0);
        if (dy > Math.abs(dx) * 0.7) return reset();
        suppress.current = true;
        setDistance(Math.sign(dx) * Math.min(Math.abs(dx), 72));
      }}
      onTouchCancel={reset}
      onTouchEnd={() => {
        if (start.current && Math.abs(travel.current) >= threshold) onReply?.();
        reset();
      }}
      onClickCapture={(e) => {
        if (suppress.current && e.detail) {
          e.preventDefault();
          e.stopPropagation();
          suppress.current = false;
        }
      }}
    >
      <span
        aria-hidden="true"
        style={{ opacity: Math.min(1, Math.abs(distance) / threshold) }}
        className={cn(
          "pointer-events-none absolute top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-full",
          distance > 0 ? "left-1" : "right-1",
          Math.abs(distance) >= threshold
            ? "bg-primary text-primary-foreground"
            : "bg-secondary text-muted-foreground",
        )}
      >
        <Reply className="size-4" />
      </span>
      <div
        className={cn(
          "flex w-full min-w-0 flex-col",
          mine ? "items-end" : "items-start",
          !distance &&
            "motion-safe:transition-transform motion-safe:duration-200",
        )}
        style={{
          transform: distance ? "translateX(" + distance + "px)" : undefined,
        }}
      >
        {children}
      </div>
    </div>
  );
}
