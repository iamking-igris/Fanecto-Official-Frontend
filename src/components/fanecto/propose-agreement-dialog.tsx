import { useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import {
  getProposalOptions,
  proposeAgreement,
  type ProposalOptions,
} from "@/api/services/agreements";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  DEFAULT_AGREEMENT_COMMISSION,
  DEFAULT_AGREEMENT_RESPONSIBILITIES,
} from "@/lib/fanecto/property-management";
import {
  canSubmitProposal,
  parseAgreementCommission,
  proposalBlockReason,
} from "@/lib/fanecto/proposal-eligibility";
import { useCurrentFanectoUser, useFanecto } from "@/lib/fanecto/store";

export function ProposeAgreementDialog({
  open,
  onOpenChange,
  propertyId,
  agentId,
  landlordId,
  conversationId,
  onProposed,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  propertyId?: string;
  agentId?: string;
  landlordId?: string;
  conversationId?: string;
  onProposed?: (agreementId: string) => void;
}) {
  const navigate = useNavigate();
  const user = useCurrentFanectoUser();
  const isAgent = user?.role === "agent";
  const loadMyProperties = useFanecto((s) => s.loadMyProperties);
  const [options, setOptions] = useState<ProposalOptions | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [property, setProperty] = useState(propertyId ?? "");
  const [agent, setAgent] = useState(agentId ?? "");
  const [landlord, setLandlord] = useState(landlordId ?? "");
  const [commission, setCommission] = useState(String(DEFAULT_AGREEMENT_COMMISSION));
  const [responsibilities, setResponsibilities] = useState(DEFAULT_AGREEMENT_RESPONSIBILITIES);
  const [busy, setBusy] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    if (!open) {
      setHydrated(false);
      return;
    }
    let active = true;
    setLoading(true);
    setError("");
    getProposalOptions({
      property_id: propertyId,
      agent_id: isAgent ? user?.id : agentId,
      landlord_id: landlordId,
      conversation_id: conversationId,
    })
      .then((row) => {
        if (!active) return;
        setOptions(row);
        setProperty(row.property_id ?? propertyId ?? "");
        setAgent(row.agent_id ?? agentId ?? user?.id ?? "");
        setLandlord(row.landlord_id ?? landlordId ?? "");
        setCommission(String(row.defaults?.commission ?? DEFAULT_AGREEMENT_COMMISSION));
        setResponsibilities(row.defaults?.responsibilities ?? DEFAULT_AGREEMENT_RESPONSIBILITIES);
        setHydrated(true);
        setLoading(false);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : "Could not load proposal options.");
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [open, propertyId, agentId, landlordId, conversationId, isAgent, user?.id]);

  useEffect(() => {
    if (!open || !hydrated) return;
    if (!property && !agent && !landlord) return;
    let active = true;
    getProposalOptions({
      property_id: property || undefined,
      agent_id: (isAgent ? user?.id : agent) || undefined,
      landlord_id: landlord || undefined,
      conversation_id: conversationId,
    })
      .then((row) => {
        if (!active) return;
        setOptions(row);
      })
      .catch(() => {
        if (!active) return;
        // Keep the already loaded lists so a refresh failure does not hide the form.
      });
    return () => {
      active = false;
    };
  }, [open, hydrated, property, agent, landlord, conversationId, isAgent, user?.id]);

  const eligibleProperties = (options?.properties ?? []).filter((row) => {
    if (row.can_propose_agreement === false && row.id !== property) return false;
    if (isAgent && landlord && row.landlord_id && row.landlord_id !== landlord) return false;
    return true;
  });
  const eligibleAgents = (options?.agents ?? []).filter(
    (row) => row.eligible || row.id === agent,
  );
  const eligibleLandlords = (options?.landlords ?? []).filter(
    (row) => row.eligible !== false || row.id === landlord,
  );
  const submitInput = {
    propertyId: property,
    agentId: isAgent ? (user?.id ?? agent) : agent,
    landlordId: landlord,
    role: user?.role,
    commission,
    responsibilities,
    options,
  };
  const blockReason = proposalBlockReason(submitInput);
  const canSubmit = canSubmitProposal(submitInput);
  const showBlockReason =
    Boolean(property && (isAgent ? landlord : agent) && blockReason) &&
    blockReason !== "Choose a listing to continue." &&
    blockReason !== "Choose an agent to continue." &&
    blockReason !== "Choose a landlord to continue.";

  async function submit() {
    const parsedCommission = parseAgreementCommission(commission);
    const resolvedAgent = isAgent ? (user?.id ?? agent) : agent;
    if (!property || !resolvedAgent || parsedCommission == null || !canSubmit) return;
    if (isAgent && !landlord) return;
    setBusy(true);
    try {
      const agreement = await proposeAgreement({
        property_id: property,
        ...(isAgent ? { landlord_id: landlord } : { agent_id: resolvedAgent }),
        commission: parsedCommission,
        responsibilities: responsibilities.trim() || DEFAULT_AGREEMENT_RESPONSIBILITIES,
        conversation_id: conversationId,
      });
      toast.success(isAgent ? "Proposal sent to the landlord." : "Proposal sent to the agent.");
      onOpenChange(false);
      void loadMyProperties({ force: true });
      onProposed?.(agreement.id);
      await navigate({
        to: isAgent ? "/agent/agreements/$id" : "/landlord/agreements/$id",
        params: { id: agreement.id },
      });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not send the proposal.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{isAgent ? "Send a management proposal" : "Propose a management agreement"}</DialogTitle>
          <DialogDescription>
            {isAgent
              ? "Choose a landlord listing, set commission, and describe how you will manage it. Default terms are 10% commission and standard enquiry handling."
              : "Assign an agent to this listing. Default terms are 10% commission and standard enquiry handling."}
          </DialogDescription>
        </DialogHeader>
        {loading ? <p role="status">Loading proposal options…</p> : null}
        {error ? (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        ) : null}
        {!loading && !error ? (
          <div className="space-y-4">
            {isAgent ? (
              <div className="space-y-1.5">
                <Label htmlFor="proposal-landlord">Landlord</Label>
                <select
                  id="proposal-landlord"
                  className="h-11 w-full rounded-lg border bg-background px-3"
                  value={landlord}
                  onChange={(e) => {
                    setLandlord(e.target.value);
                    setProperty("");
                  }}
                >
                  <option value="">Choose a landlord</option>
                  {eligibleLandlords.map((row) => (
                    <option key={row.id} value={row.id}>
                      {row.displayName}
                    </option>
                  ))}
                </select>
              </div>
            ) : null}
            <div className="space-y-1.5">
              <Label htmlFor="proposal-property">Listing</Label>
              <select
                id="proposal-property"
                className="h-11 w-full rounded-lg border bg-background px-3"
                value={property}
                onChange={(e) => setProperty(e.target.value)}
              >
                <option value="">Choose a listing</option>
                {eligibleProperties.map((row) => (
                  <option key={row.id} value={row.id}>
                    {row.title}
                  </option>
                ))}
              </select>
            </div>
            {!isAgent ? (
              <div className="space-y-1.5">
                <Label htmlFor="proposal-agent">Agent</Label>
                <select
                  id="proposal-agent"
                  className="h-11 w-full rounded-lg border bg-background px-3"
                  value={agent}
                  onChange={(e) => setAgent(e.target.value)}
                >
                  <option value="">Choose an agent</option>
                  {eligibleAgents.map((row) => (
                    <option key={row.id} value={row.id}>
                      {row.displayName}
                    </option>
                  ))}
                </select>
              </div>
            ) : null}
            {!isAgent && options?.agent && !options.agent.eligible ? (
              <p className="text-sm text-muted-foreground">This agent still needs verification before managing listings.</p>
            ) : null}
            {options?.agreement ? (
              <p className="text-sm text-muted-foreground">
                This listing already has a {options.agreement.status} agreement.
              </p>
            ) : null}
            <div className="space-y-1.5">
              <Label htmlFor="proposal-commission">Commission (%)</Label>
              <Input
                id="proposal-commission"
                type="number"
                min={0}
                max={99}
                step={1}
                value={commission}
                onChange={(e) => setCommission(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="proposal-responsibilities">Responsibilities</Label>
              <Textarea
                id="proposal-responsibilities"
                maxLength={3000}
                value={responsibilities}
                onChange={(e) => setResponsibilities(e.target.value)}
              />
            </div>
            {showBlockReason ? (
              <p role="alert" className="text-sm text-destructive">
                {blockReason}
              </p>
            ) : null}
          </div>
        ) : null}
        <DialogFooter>
          <Button variant="outline" className="h-11" onClick={() => onOpenChange(false)} disabled={busy}>
            Cancel
          </Button>
          <Button className="h-11" disabled={busy || loading || !canSubmit} onClick={() => void submit()}>
            {busy ? "Sending…" : "Send proposal"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function ProposeAgreementButton({
  propertyId,
  agentId,
  landlordId,
  conversationId,
  label = "Propose Agreement",
  variant = "outline",
}: {
  propertyId?: string;
  agentId?: string;
  landlordId?: string;
  conversationId?: string;
  label?: string;
  variant?: "default" | "outline";
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button type="button" variant={variant} className="h-11" onClick={() => setOpen(true)}>
        {label}
      </Button>
      <ProposeAgreementDialog
        open={open}
        onOpenChange={setOpen}
        propertyId={propertyId}
        agentId={agentId}
        landlordId={landlordId}
        conversationId={conversationId}
      />
    </>
  );
}
