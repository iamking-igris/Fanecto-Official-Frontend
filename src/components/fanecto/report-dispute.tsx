import { useState } from "react";
import { Flag, MoreVertical } from "lucide-react";
import { toast } from "sonner";
import { createDispute } from "@/api/services/disputes";
import { uploadFile } from "@/api/services/uploads";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  DISPUTE_CATEGORIES,
  DISPUTE_TYPES,
  buildReportPayload,
  humanizeDisputeLabel,
  validateReportDraft,
  type DisputeCategory,
  type DisputeType,
  type ReportDraft,
} from "@/lib/fanecto/disputes";
import { useCurrentFanectoUser } from "@/lib/fanecto/store";

export type ReportContext = {
  type?: DisputeType;
  category?: DisputeCategory;
  againstUserId?: string;
  propertyId?: string;
  inspectionId?: string;
  paymentId?: string;
  agreementId?: string;
  reviewId?: string;
  messageId?: string;
  subject?: string;
};

export function ReportDisputeDialog({
  open,
  onOpenChange,
  context,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  context: ReportContext;
}) {
  const user = useCurrentFanectoUser();
  const [type, setType] = useState<DisputeType>(context.type ?? "report");
  const [category, setCategory] = useState<DisputeCategory>(context.category ?? "other");
  const [subject, setSubject] = useState(context.subject ?? "");
  const [description, setDescription] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [busy, setBusy] = useState(false);

  async function submit() {
    if (!user) {
      toast.error("Sign in to send a report.");
      return;
    }
    const draft: ReportDraft = {
      type,
      category,
      subject,
      description,
      againstUserId: context.againstUserId,
      propertyId: context.propertyId,
      inspectionId: context.inspectionId,
      paymentId: context.paymentId,
      agreementId: context.agreementId,
      reviewId: context.reviewId,
      messageId: context.messageId,
    };
    const error = validateReportDraft(draft);
    if (error) {
      toast.error(error);
      return;
    }
    setBusy(true);
    try {
      const evidence: string[] = [];
      for (const file of files) {
        const uploaded = await uploadFile(file, "chat_attachment");
        evidence.push(uploaded.object_key);
      }
      await createDispute(buildReportPayload({ ...draft, evidence }));
      toast.success("Sent to Fanecto operations");
      onOpenChange(false);
      setDescription("");
      setFiles([]);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not send this report");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Report or open a dispute</DialogTitle>
          <DialogDescription>
            Tell Fanecto what happened. Do not include National ID numbers.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-3">
          <label className="block text-sm">
            Type
            <select
              className="mt-1 w-full rounded-md border p-2"
              value={type}
              onChange={(e) => setType(e.target.value as DisputeType)}
            >
              {DISPUTE_TYPES.map((item) => (
                <option key={item} value={item}>
                  {humanizeDisputeLabel(item)}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-sm">
            Category
            <select
              className="mt-1 w-full rounded-md border p-2"
              value={category}
              onChange={(e) => setCategory(e.target.value as DisputeCategory)}
            >
              {DISPUTE_CATEGORIES.map((item) => (
                <option key={item} value={item}>
                  {humanizeDisputeLabel(item)}
                </option>
              ))}
            </select>
          </label>
          <div>
            <Label htmlFor="dispute-subject">Subject</Label>
            <Input
              id="dispute-subject"
              className="mt-1"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
            />
          </div>
          <div>
            <Label htmlFor="dispute-description">Description</Label>
            <Textarea
              id="dispute-description"
              className="mt-1"
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>
          <div>
            <Label htmlFor="dispute-evidence">Evidence</Label>
            <Input
              id="dispute-evidence"
              className="mt-1"
              type="file"
              multiple
              onChange={(e) => setFiles(Array.from(e.target.files ?? []))}
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button disabled={busy} onClick={() => void submit()}>
            {busy ? "Sending…" : "Submit"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function ReportDisputeButton({
  context,
  label = "Report or open a dispute",
  variant = "ghost",
}: {
  context: ReportContext;
  label?: string;
  variant?: "outline" | "ghost" | "default";
}) {
  const [open, setOpen] = useState(false);
  const user = useCurrentFanectoUser();
  if (!user) return null;
  return (
    <>
      <Button
        type="button"
        variant={variant}
        size="icon"
        className={variant === "ghost" ? "shrink-0 text-muted-foreground hover:text-primary" : "shrink-0"}
        aria-label={label}
        title={label}
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
      >
        <Flag className="size-4" aria-hidden="true" />
      </Button>
      <ReportDisputeDialog open={open} onOpenChange={setOpen} context={context} />
    </>
  );
}

export function ReportMessageMenu({
  messageId,
  againstUserId,
}: {
  messageId: string;
  againstUserId?: string;
}) {
  const [open, setOpen] = useState(false);
  const user = useCurrentFanectoUser();
  if (!user) return null;
  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            type="button"
            aria-label="Message actions"
            className="grid size-8 place-items-center rounded-md hover:bg-secondary"
          >
            <MoreVertical className="size-3.5" />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onSelect={() => setOpen(true)}>Report</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <ReportDisputeDialog
        open={open}
        onOpenChange={setOpen}
        context={{
          type: "report",
          category: "behaviour",
          messageId,
          againstUserId,
          subject: "Reported message",
        }}
      />
    </>
  );
}
