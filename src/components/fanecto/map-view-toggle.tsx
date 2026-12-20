import { useEffect, useState } from "react";
import { Map as MapIcon, Satellite } from "lucide-react";
import { cn } from "@/lib/utils";
import type { GoogleMapHandle, GoogleMapType } from "@/lib/fanecto/google-maps";

const buttonClass =
  "inline-flex min-h-9 items-center justify-center gap-1.5 rounded-full px-2.5 text-xs font-medium transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 sm:px-3 sm:text-sm motion-reduce:transition-none";

/** Shared controls for Google-backed maps only. The original pin and zoom stay put. */
export function MapViewToggle({ map }: { map: GoogleMapHandle }) {
  const [mode, setMode] = useState<"roadmap" | "satellite">("roadmap");
  const [labels, setLabels] = useState(true);
  const mapType: GoogleMapType = mode === "roadmap" ? "roadmap" : labels ? "hybrid" : "satellite";

  useEffect(() => {
    map.setMapType(mapType);
  }, [map, mapType]);

  const activeClass = "bg-primary text-primary-foreground shadow-sm";
  const inactiveClass = "text-muted-foreground hover:bg-secondary hover:text-foreground";

  return (
    <div className="absolute left-2 top-2 z-[1000] flex flex-col items-start gap-1.5">
      <div
        role="group"
        aria-label="Map view"
        className="inline-flex items-center gap-0.5 rounded-full border border-border bg-card/95 p-1 shadow-md backdrop-blur-sm"
      >
        <button
          type="button"
          aria-pressed={mode === "roadmap"}
          className={cn(buttonClass, mode === "roadmap" ? activeClass : inactiveClass)}
          onClick={() => setMode("roadmap")}
        >
          <MapIcon aria-hidden="true" className="size-3.5" /> Map
        </button>
        <button
          type="button"
          aria-pressed={mode === "satellite"}
          className={cn(buttonClass, mode === "satellite" ? activeClass : inactiveClass)}
          onClick={() => setMode("satellite")}
        >
          <Satellite aria-hidden="true" className="size-3.5" /> Satellite
        </button>
      </div>
      {mode === "satellite" && (
        <button
          type="button"
          aria-label="Show road labels"
          aria-pressed={labels}
          className={cn(
            "min-h-8 rounded-full border border-border bg-card/95 px-3 text-xs font-medium shadow-sm transition-colors focus-visible:ring-2 focus-visible:ring-primary motion-reduce:transition-none",
            labels ? "text-primary" : "text-muted-foreground",
          )}
          onClick={() => setLabels((value) => !value)}
        >
          Labels {labels ? "on" : "off"}
        </button>
      )}
    </div>
  );
}
