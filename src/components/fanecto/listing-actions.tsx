import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { isApiError } from "@/api/errors";
import {
  deleteProperty,
  publishProperty,
  toProperty,
  unpublishProperty,
} from "@/api/services/properties";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { forgetProperty, rememberProperty, useCurrentFanectoUser } from "@/lib/fanecto/store";
import { canDeleteListing, managedListingDeleteNote } from "@/lib/fanecto/property-management";
import type { Property } from "@/lib/fanecto/types";

type Pending = "publish" | "unpublish" | "delete" | null;
type DialogKind = "relist" | "delete" | null;

function messageOf(err: unknown, fallback: string) {
  if (isApiError(err)) return err.message;
  if (err instanceof Error && err.message) return err.message;
  return fallback;
}

/**
 * Status actions for one of the caller's listings.
 * Publish from draft or unpublished, unpublish from live, relist (publish) from rented.
 * Delete confirms first and keeps the backend's 409 copy on screen.
 */
export function ListingActions({
  property,
  showEdit = true,
  onUpdated,
  onDeleted,
}: {
  property: Property;
  showEdit?: boolean;
  onUpdated?: (row: Property) => void;
  onDeleted?: () => void;
}) {
  const user = useCurrentFanectoUser();
  const [pending, setPending] = useState<Pending>(null);
  const [dialog, setDialog] = useState<DialogKind>(null);
  const [conflict, setConflict] = useState<string | null>(null);
  const busy = pending !== null;
  const deleteNote = managedListingDeleteNote(property, user?.id ?? "", user?.role);

  const managed = user?.role === "agent" && property.landlordId !== user.id;
  const canPublish = (user?.verificationStatus === "verified" || user?.role === "admin") && property.ownerAuthorityApproved !== false;

  async function runPublish(relist: boolean) {
    setPending("publish");
    try {
      const row = toProperty(await publishProperty(property.id));
      rememberProperty(row);
      toast.success(relist ? "Listing is live again." : "Listing published.");
      setDialog(null);
      onUpdated?.(row);
    } catch (err) {
      toast.error(messageOf(err, relist ? "Could not relist this home." : "Could not publish this home."));
    } finally {
      setPending(null);
    }
  }

  async function runUnpublish() {
    setPending("unpublish");
    try {
      const row = toProperty(await unpublishProperty(property.id));
      rememberProperty(row);
      toast.success("Listing unpublished. Students can’t see it.");
      onUpdated?.(row);
    } catch (err) {
      toast.error(messageOf(err, "Could not unpublish this home."));
    } finally {
      setPending(null);
    }
  }

  async function runDelete() {
    setPending("delete");
    setConflict(null);
    try {
      await deleteProperty(property.id);
      forgetProperty(property.id);
      toast.success("Listing deleted.");
      setDialog(null);
      onDeleted?.();
    } catch (err) {
      const text = messageOf(err, "Could not delete this listing.");
      if (isApiError(err) && err.kind === "conflict") setConflict(text);
      else toast.error(text);
    } finally {
      setPending(null);
    }
  }

  return (
    <>
      <div className="flex flex-wrap gap-2">
        {showEdit ? (
          <Button asChild variant="outline" className="h-11">
            {user?.role === "agent" ? (
              <Link to="/agent/properties" search={{ edit: property.id }}>
                Edit
              </Link>
            ) : (
              <Link to="/landlord/properties/$id" params={{ id: property.id }}>
                Edit
              </Link>
            )}
          </Button>
        ) : null}
        {property.status === "draft" || property.status === "unpublished" ? (
          <>
            {!managed && property.ownerAuthorityApproved !== true && <Button asChild variant="outline" className="h-11"><Link to="/settings/verification">Verify property</Link></Button>}
            {canPublish && <Button className="h-11" disabled={busy} onClick={() => void runPublish(false)}>
              {pending === "publish" ? "Publishing…" : "Publish"}
            </Button>}
          </>
        ) : null}
        {property.status === "published" ? (
          <Button variant="outline" className="h-11" disabled={busy} onClick={() => void runUnpublish()}>
            {pending === "unpublish" ? "Unpublishing…" : "Unpublish"}
          </Button>
        ) : null}
        {property.status === "rented" ? (
          <Button className="h-11" disabled={busy || !canPublish} onClick={() => setDialog("relist")}>
            Relist
          </Button>
        ) : null}
        {canDeleteListing(property, user?.id ?? "", user?.role) && <Button
          variant="destructiveQuiet"
          className="h-11"
          disabled={busy}
          onClick={() => {
            setConflict(null);
            setDialog("delete");
          }}
        >
          Delete
        </Button>}

      </div>
      {deleteNote ? (
        <p className="text-xs text-muted-foreground">{deleteNote}</p>
      ) : null}

      <Dialog open={dialog === "relist"} onOpenChange={(open) => !open && pending !== "publish" && setDialog(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Relist this home?</DialogTitle>
            <DialogDescription>
              It goes back on the market for students. The rented date is cleared. The payment already
              captured stays in your ledger.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" className="h-11" onClick={() => setDialog(null)} disabled={pending === "publish"}>
              Cancel
            </Button>
            <Button className="h-11" disabled={pending === "publish"} onClick={() => void runPublish(true)}>
              {pending === "publish" ? "Relisting…" : "Relist"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog
        open={dialog === "delete"}
        onOpenChange={(open) => {
          if (!open && pending !== "delete") {
            setDialog(null);
            setConflict(null);
          }
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete this listing?</DialogTitle>
            <DialogDescription>
              “{property.title}” leaves your listings and search. You won’t get it back from here.
            </DialogDescription>
          </DialogHeader>
          {conflict ? (
            <p
              role="alert"
              className="rounded-xl border border-destructive/30 bg-destructive/10 px-3 py-2.5 text-sm text-destructive"
            >
              {conflict}
            </p>
          ) : null}
          <DialogFooter>
            <Button
              variant="outline"
              className="h-11"
              onClick={() => {
                setDialog(null);
                setConflict(null);
              }}
              disabled={pending === "delete"}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              className="h-11"
              disabled={pending === "delete"}
              onClick={() => void runDelete()}
            >
              {pending === "delete" ? "Deleting…" : "Delete listing"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
