import { Loading } from "@/components/fanecto/loading";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect } from "react";
import { EmptyState, ErrorState } from "@/components/fanecto/empty-state";
import { PageHeader } from "@/components/fanecto/page-header";
import { PropertyCard } from "@/components/fanecto/property-card";
import { RoleGate } from "@/components/layout/role-gate";
import { Button } from "@/components/ui/button";
import { useFanecto } from "@/lib/fanecto/store";

export const Route = createFileRoute("/saved")({ component: SavedRoute });

function SavedRoute() {
  return (
    <RoleGate allow={["student", "seeker"]}>
      <SavedPage />
    </RoleGate>
  );
}

function SavedPage() {
  const loadSaved = useFanecto((s) => s.loadSaved);
  const loader = useFanecto((s) => s.loaders.saved);
  const saved = useFanecto((s) => s.properties.filter((p) => s.savedIds.includes(p.id)));
  useEffect(() => {
    void loadSaved();
  }, [loadSaved]);
  return (
    <div className="space-y-6">
      <PageHeader
        kicker="Shortlist"
        title="Saved homes"
        description="Homes you heart are kept on your Fanecto account. Open a listing when you are ready to inspect."
      />
      {(!loader.loaded && !loader.error) && saved.length === 0 ? (
        <Loading kind="homes"/>
      ) : loader.error && saved.length === 0 ? (
        <ErrorState body={loader.error} onRetry={() => void loadSaved({ force: true })} />
      ) : saved.length === 0 ? (
        <EmptyState
          title="Nothing saved yet."
          body="Tap the heart on a listing to keep it here. Saved homes stay on your account."
          action={
            <Button asChild>
              <Link to="/properties">Browse homes</Link>
            </Button>
          }
        />
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {saved.map((p) => (
            <PropertyCard key={p.id} property={p} />
          ))}
        </div>
      )}
    </div>
  );
}
