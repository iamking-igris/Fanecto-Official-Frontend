import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { addServiceArea } from "@/lib/fanecto/service-areas";

export function ServiceAreasEditor({
  value,
  onChange,
}: {
  value: string[];
  onChange: (next: string[]) => void;
}) {
  const [draft, setDraft] = useState("");
  const [error, setError] = useState("");

  function add() {
    const result = addServiceArea(value, draft);
    if (result.error) {
      setError(result.error);
      return;
    }
    onChange(result.areas);
    setDraft("");
    setError("");
  }

  return (
    <div className="space-y-2">
      <Label htmlFor="service-areas">Service areas</Label>
      <p className="text-xs text-muted-foreground">
        Add the neighbourhoods you cover. Seekers and landlords use this to find you.
      </p>
      <div className="flex flex-wrap gap-2">
        {value.map((area) => (
          <span
            key={area}
            className="inline-flex items-center gap-1 rounded-full bg-secondary px-3 py-1 text-sm"
          >
            {area}
            <button
              type="button"
              className="text-muted-foreground hover:text-foreground"
              aria-label={`Remove ${area}`}
              onClick={() => onChange(value.filter((item) => item !== area))}
            >
              ×
            </button>
          </span>
        ))}
      </div>
      <div className="flex flex-wrap gap-2">
        <Input
          id="service-areas"
          value={draft}
          maxLength={120}
          placeholder="e.g. Yaba"
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              add();
            }
          }}
        />
        <Button type="button" variant="outline" onClick={add}>
          Add area
        </Button>
      </div>
      {error ? <p role="alert" className="text-sm text-destructive">{error}</p> : null}
    </div>
  );
}
