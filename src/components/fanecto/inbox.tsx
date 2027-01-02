import { InboxSkeleton } from "@/components/fanecto/page-loading";
import { compareTimestamps } from "@/lib/fanecto/safe-order";
import { InspectionPreview } from "@/components/fanecto/inspection-preview";
import {SafetyButton} from "./rental-safety";
import { RequestRent } from "./rent-request";
import { ChatRent, useRentFeed } from "./rent-record";
import { SwipeMessage } from "./swipe-message";
import { Loading } from "./loading";
import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { toast } from "sonner";
import {
  ChevronLeft,
  Heart,
  Reply,
  Pin,
  PinOff,
  Copy,
  Check,
  CheckCheck,
  ClipboardCheck,
  FileText,
  LoaderCircle,
  Info,
  Mic,
  Paperclip,
  Trash2,
  Search,
  Send,
  ShieldAlert,
  X,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AttachmentBubble, VoiceBubble } from "./chat-media";
import { VoiceRecorder, type VoiceDraft } from "./voice-recorder";
import { PersonAvatar } from "./person-avatar";
import { ChatPersonName } from "./chat-person-name";
import { IdentityVerifiedBadge } from "./badges";
import { ListingPhoto } from "./listing-photo";
import { listingCoverPhoto } from "@/lib/fanecto/listing-image";
import { ReportMessageMenu } from "./report-dispute";
import { mergeChatPerson, shouldShowIdentityVerifiedBadge, shouldShowMessageSenderName } from "@/lib/fanecto/chat-verification";
import { usePresence } from "@/lib/fanecto/presence";
import { isLiveUpdatesConnected } from "@/lib/fanecto/live-updates";
import type { ChatActivity, PeerPresence } from "@/api/services/presence";
import { EmptyState } from "@/components/fanecto/empty-state";
import { InspectionQuoteCard } from "@/components/fanecto/inspection-quote-card";
import { LockedChatBanner } from "@/components/fanecto/inspection-status-banners";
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
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { formatDateTime, formatNaira, formatPlace, relativeTime } from "@/lib/fanecto/format";
import { canAccessRoommateChat } from "@/lib/fanecto/roommate-logic";
import { useCurrentFanectoUser, useFanecto } from "@/lib/fanecto/store";
import type { ChatAttachment, ChatCaseReference, ChatMessage, ChatProfile, MessagePreview } from "@/lib/fanecto/types";
import { analyzeMessageSafety, type MessageSafetyResult } from "@/lib/fanecto/message-safety";
import * as messaging from "@/api/services/messaging";
import { isConversationUnread } from "@/lib/fanecto/unread";
import { ProposeAgreementButton } from "./propose-agreement-dialog";
import { inspectionWorkspaceTarget } from "@/lib/fanecto/inspection-links";
import { canProposeOnListing } from "@/lib/fanecto/property-management";
import { cn } from "@/lib/utils";

const MAX_FILE_BYTES = 8 * 1024 * 1024;
const ALLOWED_MIMES = new Set(["image/jpeg", "image/png", "image/gif", "image/webp", "application/pdf", "audio/mpeg", "audio/mp4", "audio/webm", "audio/ogg", "video/mp4", "video/webm"]);

function peerRoleLabel(role: string, context: string) {
  if (context === "rental" && role === "agent") return "Agent";
  if (context === "rental" && role === "landlord") return "Landlord";
  if (context === "agreement" && role === "agent") return "Agent";
  if (context === "agreement" && role === "landlord") return "Landlord";
  return role;
}

function contextLabel(context: string) {
  switch (context) {
    case "rental":
      return "Property inquiry";
    case "inspection":
      return "Inspection";
    case "roommate":
      return "Roommate";
    case "agreement":
      return "Agreement";
    case "support":
      return "Fanecto Support";
    default:
      return "Chat";
  }
}

function formatBytes(n: number) {
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / (1024 * 1024)).toFixed(1)} MB`;
}

function attachmentKind(mime: string, name: string): ChatAttachment["kind"] {
  if (mime.startsWith("image/")) return "image";
  if (mime.startsWith("audio/")) return "audio";
  if (mime === "application/pdf" || name.toLowerCase().endsWith(".pdf")) return "document";
  return "other";
}

function isAllowedFile(file: File) {
  if (file.size > MAX_FILE_BYTES) return { ok: false as const, error: "File must be under 8 MB" };
  if (!file.size || !ALLOWED_MIMES.has(file.type.split(";")[0])) return { ok: false as const, error: "Choose a supported image, PDF, audio or video file." };
  return { ok: true as const };
}

function caseTypeLabel(reference: ChatCaseReference) {
  return reference.type === "support" ? "Support ticket" : reference.type === "report" ? "Report" : "Dispute";
}

function LinkedCaseCard({ reference, admin, mine }: { reference: ChatCaseReference; admin: boolean; mine: boolean }) {
  const completed = ["resolved", "dismissed"].includes(reference.status);
  const content = (
    <>
      <div className="flex items-center gap-1.5 font-semibold">
        <FileText className="size-3.5 shrink-0" />
        {caseTypeLabel(reference)} · #{reference.id.slice(0, 8).toUpperCase()}
      </div>
      <div className="break-words font-medium">{reference.subject}</div>
      <div className="flex flex-wrap items-center gap-2">
        <span className={cn("rounded-full px-2 py-0.5 capitalize", completed ? "bg-emerald-500/15" : "bg-current/10")}>{reference.status.replaceAll("_", " ")}</span>
        <span className="underline underline-offset-2">View {reference.type === "support" ? "ticket" : "case"}</span>
      </div>
    </>
  );
  const className = cn("block space-y-1 rounded-lg border-l-2 px-2.5 py-2 text-xs", mine ? "border-primary-foreground/60 bg-primary-foreground/10" : "border-primary bg-background/60");
  if (reference.source === "support") {
    return admin ? <Link className={className} to="/admin/support" search={{ ticket: reference.id }}>{content}</Link>
      : <Link className={className} to="/support" hash={`ticket-${reference.id}`}>{content}</Link>;
  }
  return admin ? <Link className={className} to="/admin/disputes/$disputeId" params={{ disputeId: reference.id }}>{content}</Link>
    : <Link className={className} to="/disputes/$disputeId" params={{ disputeId: reference.id }}>{content}</Link>;
}

function OnlineDot() {
  return <span role="img" aria-label="Online" title="Online" className="absolute bottom-0 right-0 size-3 rounded-full bg-emerald-600 ring-2 ring-card" />;
}

function PresenceLabel({ peer, activity }: { peer?: PeerPresence; activity?: ChatActivity }) {
  if (activity) return <span className="flex items-center gap-1 text-primary" role="status">
    {activity === "recording" ? <><Mic className="size-3 motion-safe:animate-pulse" /> Recording voice note…</> :
      <>Typing<span aria-hidden="true" className="flex gap-0.5">{[0, 1, 2].map(i => <span key={i} className="size-1 rounded-full bg-current motion-safe:animate-bounce" style={{ animationDelay: `${i * 120}ms` }} />)}</span></>}
  </span>;
  if (peer?.online) return <span className="text-emerald-700 dark:text-emerald-400">Online</span>;
  if (peer?.last_seen) return <span>Last seen {relativeTime(peer.last_seen)}</span>;
  return null;
}

export function Inbox({ initialId }: { initialId?: string }) {
  const user = useCurrentFanectoUser();
  const presence = usePresence();
  const { activity: publishActivity } = presence;
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  const conversations = useFanecto((s) =>
    s.conversations.filter((c) => {
      if (!user) return false;
      if (c.participantIds.includes(user.id)) return true;
      // Shared admin inbox: support threads belong to the admin team.
      return user.role === "admin" && c.context === "support";
    }),
  );
  const messages = useFanecto((s) => s.messages);
  const users = useFanecto((s) => s.users);
  const properties = useFanecto((s) => s.properties);
  const inspections = useFanecto((s) => s.inspections);
  const roommateListings = useFanecto((s) => s.roommateListings);
  const roommateConnections = useFanecto((s) => s.roommateConnections);
  const sendMessage = useFanecto((s) => s.sendMessage);
  const [inboxReady,setInboxReady] = useState(false);
  const [historyId, setHistoryId] = useState<string>();
  const [animatedThread, setAnimatedThread] = useState<string>();
  // Only rows mounted after the initial history render should enter with motion.
  useEffect(() => setAnimatedThread(historyId), [historyId]);
  const [syncError, setSyncError] = useState(false);
  const [nearBottom, setNearBottom] = useState(true);
  const nearBottomRef = useRef(true);
  const lastThreadRef = useRef<string | undefined>(undefined);
  const desktop = !useIsNarrow(768);
  const acceptRoommate = useFanecto((s) => s.acceptRoommateConnection);
  const declineRoommate = useFanecto((s) => s.declineRoommateConnection);

  /** URL is source of truth when present */
  const urlId = initialId;
  const [localActive, setLocalActive] = useState<string | undefined>(undefined);
  const active = urlId && conversations.some((c) => c.id === urlId) ? urlId : localActive;

  const [mobileChat, setMobileChat] = useState(Boolean(urlId));
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [draft, setDraft] = useState("");
  const [replyDraft, setReplyDraft] = useState<MessagePreview | null>(null);
  const [caseDraft, setCaseDraft] = useState<ChatCaseReference | null>(null);
  const [casePickerOpen, setCasePickerOpen] = useState(false);
  const [caseOptions, setCaseOptions] = useState<ChatCaseReference[]>([]);
  const [caseLoading, setCaseLoading] = useState(false);
  const [caseError, setCaseError] = useState("");
  const [caseQuery, setCaseQuery] = useState("");

  const [interactionBusy, setInteractionBusy] = useState(false);
  const composerRef = useRef<HTMLTextAreaElement>(null);
  const [referenceMessage, setReferenceMessage] = useState<ChatMessage | null>(null);
  const activeRef = useRef(active);
  activeRef.current = active;
  useEffect(() => { setReplyDraft(null); setReferenceMessage(null); setCaseDraft(null); setCasePickerOpen(false); }, [active]);
  const [dismissedNotices, setDismissedNotices] = useState(() => new Set<string>());
  const [sending, setSending] = useState(false);
  const [safetyWarning, setSafetyWarning] = useState<MessageSafetyResult | null>(null);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<"all" | "unread" | "rental" | "inspection" | "roommate" | "support">("all");
  const [pendingFiles, setPendingFiles] = useState<ChatAttachment[]>([]);
  const [fileError, setFileError] = useState<string | null>(null);
  const [recording, setRecording] = useState(false);
  const [voicePreview, setVoicePreview] = useState<VoiceDraft | null>(null);
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const [invalidId, setInvalidId] = useState(false);

  const viewportRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const draftMediaRef = useRef(pendingFiles);
  draftMediaRef.current = pendingFiles;

  const messagesBase = useMemo(() => {
    if (!user) return "/messages";
    if (user.role === "landlord") return "/landlord/messages";
    if (user.role === "agent") return "/agent/messages";
    if (user.role === "inspector") return "/inspector/messages";
    if (user.role === "admin") return "/admin/communications";
    return "/messages";
  }, [user]);

  const setActiveConversation = useCallback(
    (id: string | undefined, opts?: { mobile?: boolean }) => {
      setLocalActive(id);
      if (opts?.mobile !== undefined) setMobileChat(opts.mobile);
      else if (id) setMobileChat(true);

      // Clear composer drafts when switching conversations
      setDraft("");
      setReplyDraft(null);
      setPendingFiles((prev) => {
        prev.forEach((a) => a.previewUrl && URL.revokeObjectURL(a.previewUrl));
        return [];
      });
      setFileError(null);
      setVoicePreview(null);
      setVoiceError(null);
      setRecording(false);

      const base = pathname.split("?")[0] || messagesBase;
      if (id) {
        void navigate({ to: base, search: { c: id } as { c: string } });
      } else {
        void navigate({ to: base, search: {} as Record<string, never> });
      }
    },
    [navigate, pathname, messagesBase],
  );

  // Resolve invalid / missing URL id
  useEffect(() => {
    if (!urlId) {
      setInvalidId(false);
      setMobileChat(false);
      if (!localActive && conversations[0]) {
        setLocalActive(conversations[0].id);
      }
      return;
    }
    const exists = conversations.some((c) => c.id === urlId);
    setInvalidId(!exists);
    if (exists) {
      setLocalActive(urlId);
      setMobileChat(true);
    }
  }, [urlId, conversations, localActive]);



  const conv = active ? conversations.find((c) => c.id === active) : undefined;
  const viewerId = user?.id;
  useEffect(() => {
    useFanecto.getState().setActiveConversationId(active ?? null);
    return () => {
      if (useFanecto.getState().activeConversationId === active) {
        useFanecto.getState().setActiveConversationId(null);
      }
    };
  }, [active]);
  useEffect(() => {
    if (!viewerId) return;
    setHistoryId(undefined);
    setSyncError(false);
    let stopped = false;
    let running = false;
    async function refresh() {
      if (running || stopped || document.visibilityState !== "visible") return;
      running = true;
      try {
        const rows = (await messaging.listConversations()).map((dto) =>
          messaging.toConversation(dto, useFanecto.getState().users),
        );
        if (stopped || useFanecto.getState().sessionUserId !== viewerId) return;
        useFanecto.setState({ conversations: rows });
        setInboxReady(true);
        if (active && rows.some(c => c.id === active) && (desktop || mobileChat)) {
          const incoming = (await messaging.listMessages(active)).map((dto) =>
            messaging.toMessage(dto, useFanecto.getState().users),
          );
          if (stopped || document.visibilityState !== "visible" || useFanecto.getState().sessionUserId !== viewerId) return;
          useFanecto.setState(s => {
            const merged = new Map(s.messages.map(m => [m.id, m]));
            incoming.forEach(m => merged.set(m.id, m));
            return { messages: [...merged.values()] };
          });
          setHistoryId(active);
          const latest = incoming.filter(m => m.senderId !== viewerId).at(-1);
          const row = rows.find(c => c.id === active);
          if (nearBottomRef.current && latest && row && (!row.lastReadAt || Date.parse(latest.createdAt) > Date.parse(row.lastReadAt))) {
            const receipt = await messaging.markConversationRead(active, latest.id);
            if (!stopped && useFanecto.getState().sessionUserId === viewerId) useFanecto.setState(s => ({
              conversations: s.conversations.map(c => c.id === active ? { ...c, lastReadAt: receipt.last_read_at, unreadCount: 0 } : c),
            }));
          }
        }
        if (!stopped) setSyncError(false);
      } catch {
        if (!stopped) setSyncError(true);
      } finally {
        running = false;
      }
    }
    void refresh();
    const pollMs = () => (isLiveUpdatesConnected() ? 20_000 : 3_000);
    let timer = window.setInterval(refresh, pollMs());
    const reschedule = () => {
      window.clearInterval(timer);
      timer = window.setInterval(refresh, pollMs());
    };
    const onLive = () => {
      reschedule();
      void refresh();
    };
    document.addEventListener("visibilitychange", refresh);
    window.addEventListener("fanecto:live", onLive);
    return () => {
      stopped = true;
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
      window.removeEventListener("fanecto:live", onLive);
    };
  }, [active, desktop, mobileChat, viewerId]);

  const filteredConversations = useMemo(() => {
    let list = conversations;
    if (filter === "unread" && user) {
      list = list.filter((c) => isConversationUnread(c, user.id, messages));
    } else if (filter !== "all") {
      list = list.filter((c) => c.context === filter);
    }
    if (query.trim()) {
      const q = query.toLowerCase();
      list = list.filter((c) => {
        const other = users.find((u) => c.participantIds.includes(u.id) && u.id !== user?.id);
        return (
          c.title.toLowerCase().includes(q) ||
          (other?.displayName.toLowerCase().includes(q) ?? false) ||
          Object.values(c.participantNames ?? {}).some(name => name.toLowerCase().includes(q)) ||
          c.id.toLowerCase().includes(q)
        );
      });
    }
    return [...list].sort((a, b) => compareTimestamps(a.updatedAt, b.updatedAt, 'desc'));
  }, [conversations, query, users, user, filter, messages]);

  const rentRequests = useFanecto((s) => s.paymentRequests);
  const rentLoader = useFanecto((s) => s.loaders.rentRequests);
  const rawThread = useMemo(
    () =>
      messages
        .filter((m) => m.conversationId === active)
        .sort((a, b) => compareTimestamps(a.createdAt, b.createdAt)),
    [messages, active],
  );

  const rentSignal = rawThread.filter(m=>m.kind==="rent" || m.kind==="system").at(-1)?.id;
  // Polling merges the latest 50 messages into older cached history. Remove
  // stale rent cards using the complete, authoritative rent-request feed.
  const thread = useMemo(() => {
    if (!rentLoader.loaded || rentLoader.error) return rawThread;
    const activeRequests = new Set(rentRequests.map(r => r.id));
    return rawThread.filter(m => m.kind !== "rent" || !m.quoteId || activeRequests.has(m.quoteId));
  }, [rawThread, rentRequests, rentLoader.loaded, rentLoader.error]);
  useRentFeed(conv?.context==="rental", (active??"")+":"+rentSignal);

  const other = useMemo(() => {
    if (!conv || !user) return null;
    const peerId = conv.participantIds.find(id => id !== user.id);
    return peerId
      ? mergeChatPerson(peerId, conv.participantProfiles?.[peerId], users.find(u => u.id === peerId), conv.participantNames?.[peerId])
      : null;
  }, [conv, users, user]);

  const screened = conv?.context === "rental" && ((["landlord", "agent"].includes(user?.role ?? "") && other?.role === "student") || (user?.role === "student" && ["landlord", "agent"].includes(other?.role ?? "")));
  const property = conv?.propertyId ? properties.find((p) => p.id === conv.propertyId) : undefined;
  const inspection = conv?.inspectionId
    ? inspections.find((i) => i.id === conv.inspectionId)
    : undefined;
  const roommateListing = conv?.roommateListingId
    ? roommateListings.find((l) => l.id === conv.roommateListingId)
    : undefined;
  const roommateConnection =
    conv?.roommateListingId && user
      ? roommateConnections.find(
          (c) =>
            c.conversationId === conv.id &&
            c.paid &&
            (c.seekerId === user.id || c.creatorId === user.id),
        )
      : undefined;

  const roommateChatAvailable =
    !user || !conv || conv.context !== "roommate"
      ? true
      : canAccessRoommateChat(roommateConnection);
  const inspectionChatLocked =
    conv?.context === "inspection" && inspection && !inspection.chatUnlocked;
  const canCompose =
    Boolean(conv) &&
    !conv?.restricted &&
    roommateChatAvailable &&
    !inspectionChatLocked;

  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;
    if (lastThreadRef.current !== active) {
      lastThreadRef.current = active;
      nearBottomRef.current = true;
      setNearBottom(true);
    }
    if (nearBottomRef.current) viewport.scrollTop = viewport.scrollHeight;
    const onScroll = () => {
      const near = viewport.scrollHeight - viewport.scrollTop - viewport.clientHeight < 80;
      nearBottomRef.current = near;
      setNearBottom(near);
    };
    const resize = new ResizeObserver(() => {
      if (nearBottomRef.current) viewport.scrollTop = viewport.scrollHeight;
    });
    if (viewport.firstElementChild) resize.observe(viewport.firstElementChild);
    resize.observe(viewport);
    viewport.addEventListener("scroll", onScroll);
    return () => {
      resize.disconnect();
      viewport.removeEventListener("scroll", onScroll);
    };
  }, [thread.length, active, desktop, mobileChat, sending, historyId]);

  // History navigation and the mobile back button can hide a thread without
  // unmounting Inbox. Never carry a microphone session or voice draft across.
  const visibleThread = canCompose && (desktop || mobileChat) ? active : undefined;
  useEffect(() => () => publishActivity(), [visibleThread, publishActivity]);
  const onRecordingChange = useCallback((isRecording: boolean) => {
    publishActivity(isRecording ? visibleThread : undefined, isRecording ? "recording" : undefined);
  }, [visibleThread, publishActivity]);
  useEffect(() => {
    setRecording(false);
    setVoicePreview(null);
    setVoiceError(null);
  }, [visibleThread]);
  useEffect(() => {
    if (voicePreview) return () => URL.revokeObjectURL(voicePreview.url);
  }, [voicePreview]);

  // Cleanup object URLs on unmount
  useEffect(() => {
    return () => {
      draftMediaRef.current.forEach((a) => a.previewUrl && URL.revokeObjectURL(a.previewUrl));
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!user) return null;

  if (!conversations.length && syncError) return <p role="status">Reconnecting to your inbox…</p>;
  if (!conversations.length && !inboxReady) return <div role="status" aria-label="Loading inbox" aria-busy="true"><InboxSkeleton thread={Boolean(initialId)} /></div>;
  if (!conversations.length) {
    return (
      <> {user.role==="landlord" && <SafetyButton/>}<EmptyState
        title="No conversations yet"
        body="Start a rental chat from any property listing, anytime — even before you book an inspection. Roommate chats open after approval and verified payment."
      /></>
    );
  }

  if (invalidId && urlId) {
    return (
      <EmptyState
        title="Conversation not found"
        body="This link doesn’t match a chat you can access."
        action={
          <Button
            variant="outline"
            onClick={() => {
              setInvalidId(false);
              setActiveConversation(conversations[0]?.id, { mobile: false });
            }}
          >
            Back to inbox
          </Button>
        }
      />
    );
  }

  const peerName = other?.displayName || conv?.participantNames?.[conv.participantIds.find(id => id !== user.id) ?? ""] || "Chat participant";
  const chatDeepLink = (cid: string) => `${messagesBase}?c=${cid}`;
  const activePeerId = conv?.participantIds.find(id => id !== user.id) ?? "";
  const activePresence = conv?.restricted ? undefined : presence.peers[activePeerId];
  const activeActivity = conv?.restricted ? undefined : presence.activities[conv?.id ?? ""]?.[activePeerId];
  const participantName = (id: string) => id === user.id ? "You" : mergeChatPerson(id, conv?.participantProfiles?.[id], users.find(u => u.id === id), conv?.participantNames?.[id])?.displayName ?? "Chat participant";
  const participantPerson = (id: string) => mergeChatPerson(id, conv?.participantProfiles?.[id], users.find(u => u.id === id), conv?.participantNames?.[id]);
  const jumpTo = async (id: string) => {
    const target = document.getElementById(`chat-message-${id}`);
    if (target) {
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      target.scrollIntoView({ block:"center", behavior:reduce?"instant":"smooth" });
      if (!reduce) target.animate([{backgroundColor:"var(--secondary)"},{backgroundColor:"transparent"}], {duration:1100});
      return;
    }
    if (!active) return;
    const conversationId = active;
    try {
      const message = messaging.toMessage(await messaging.getMessage(conversationId, id), useFanecto.getState().users);
      if (activeRef.current === conversationId && useFanecto.getState().sessionUserId === user.id) setReferenceMessage(message);
    } catch { toast.error("Could not load the original message."); }
  };
  const startReply = (m: ChatMessage) => {
    if (!canCompose || sending || recording) return;
    setReplyDraft({ id: m.id, senderId: m.senderId, body: (m.body || (m.attachments?.[0]?.kind === "audio" ? "Voice note" : m.attachments?.[0]?.kind === "image" ? "Photo" : "Attachment")).slice(0, 200), kind: m.kind ?? "text" });
    composerRef.current?.focus();
  };
  const toggleLike = async (m: ChatMessage) => {
    if (!active || !canCompose || interactionBusy) return;
    setInteractionBusy(true);
    try {
      const result = await messaging.setMessageLike(active, m.id, !m.likedByMe);
      if (useFanecto.getState().sessionUserId === user.id) useFanecto.setState(s => ({
        messages: s.messages.map(row => row.id === m.id ? { ...row, likedByMe: result.liked_by_me, likeCount: result.like_count } : row),
      }));
    } catch { toast.error("Could not update reaction. Try again."); }
    finally { setInteractionBusy(false); }
  };
  const togglePin = async (id: string, pinned: boolean) => {
    if (!active || !canCompose || interactionBusy) return;
    const conversationId = active;
    setInteractionBusy(true);
    try {
      const result = await messaging.setMessagePin(conversationId, id, pinned);
      if (useFanecto.getState().sessionUserId === user.id) useFanecto.setState(s => ({
        conversations: s.conversations.map(c => c.id === conversationId ? { ...c, pinnedMessage: messaging.toMessagePreview(result.pinned_message) } : c),
      }));
    } catch { toast.error("Could not update pinned message. Try again."); }
    finally { setInteractionBusy(false); }
  };

  const openCasePicker = async () => {
    if (!active || user?.role !== "admin" || conv?.context !== "support") return;
    const thread = active;
    setCasePickerOpen(true);
    setCaseOptions([]);
    setCaseQuery("");
    setCaseError("");
    setCaseLoading(true);
    try {
      const rows = await messaging.listConversationCases(thread);
      if (activeRef.current === thread) setCaseOptions(rows);
    } catch {
      if (activeRef.current === thread) setCaseError("Could not load cases. Try again.");
    } finally {
      if (activeRef.current === thread) setCaseLoading(false);
    }
  };

  const commitSend = async () => {
    if (!active || !canCompose || sending || recording) return;
    const hasText = Boolean(draft.trim());
    const hasFiles = pendingFiles.length > 0;
    const hasVoice = Boolean(voicePreview);
    if (!hasText && !hasFiles && !hasVoice) return;

    publishActivity();
    nearBottomRef.current = true;
    setNearBottom(true);
    setSending(true);
    try {
      const result = await sendMessage(active, draft, {
        attachments: hasFiles ? pendingFiles : undefined,
        voiceUrl: voicePreview?.url,
        voiceDurationSec: voicePreview?.duration,
        replyToId: replyDraft?.id,
        caseReference: caseDraft ?? undefined,
      });
      if (activeRef.current !== active) return;
      if (!result.blocked) {
        setDraft("");
        setReplyDraft(null);
        setCaseDraft(null);
        pendingFiles.forEach(a => a.previewUrl && URL.revokeObjectURL(a.previewUrl));
        setPendingFiles([]);
        setVoicePreview(null);
        setSafetyWarning(null);
      } else {
        toast.error(result.warned || "Message not sent. Please try again.", {duration:8000});
      }
    } finally {
      setSending(false);
    }
  };

  const handleSend = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!active || !canCompose || sending || recording) return;
    const hasText = Boolean(draft.trim());
    const hasFiles = pendingFiles.length > 0;
    const hasVoice = Boolean(voicePreview);
    if (!hasText && !hasFiles && !hasVoice) return;

    // Client-side safety check for student/seeker text (not attachments-only)
    if (!screened && hasText && (user.role === "student" || user.role === "seeker")) {
      const analysis = analyzeMessageSafety(draft);
      if (analysis.requiresWarning) {
        setSafetyWarning(analysis);
        return;
      }
    }
    commitSend();
  };

  const onPickFiles = (files: FileList | null) => {
    if (!files?.length) return;
    setFileError(null);
    const next: ChatAttachment[] = [];
    Array.from(files).forEach((file) => {
      if (screened && !/^(audio|image)\//.test(file.type)) {
        setFileError("Only photos and audio attachments are supported in this chat.");
        return;
      }
      const check = isAllowedFile(file);
      if (!check.ok) {
        setFileError(check.error);
        return;
      }
      const url = URL.createObjectURL(file);
      next.push({
        id: `att-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        name: file.name,
        mimeType: file.type || "application/octet-stream",
        size: file.size,
        previewUrl: url,
        kind: attachmentKind(file.type, file.name),
        file,
      });
    });
    if (next.length) setPendingFiles((p) => {
      const combined = [...p, ...next];
      combined.slice(4).forEach(a => a.previewUrl && URL.revokeObjectURL(a.previewUrl));
      return combined.slice(0, 4);
    });
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const removePending = (id: string) => {
    setPendingFiles((prev) => {
      const target = prev.find((a) => a.id === id);
      if (target?.previewUrl) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((a) => a.id !== id);
    });
  };

  const cancelVoice = () => {
    setRecording(false);
    setVoicePreview(null);
    setVoiceError(null);
  };

  const canSend =
    canCompose &&
    !sending && !recording &&
    (Boolean(draft.trim()) || pendingFiles.length > 0 || Boolean(voicePreview));

  useEffect(() => {
    const viewport = window.visualViewport;
    if (!viewport) return;
    const sync = () => {
      document.documentElement.style.setProperty("--inbox-vvh", `${Math.round(viewport.height)}px`);
    };
    sync();
    viewport.addEventListener("resize", sync);
    viewport.addEventListener("scroll", sync);
    return () => {
      viewport.removeEventListener("resize", sync);
      viewport.removeEventListener("scroll", sync);
      document.documentElement.style.removeProperty("--inbox-vvh");
    };
  }, []);

  return (
    <div
      className={cn(
        "flex overflow-hidden rounded-2xl border border-border bg-card",
        /* Fill page under app header + mobile bottom nav, and shrink with the keyboard */
        "h-[calc(var(--inbox-vvh,100dvh)-9rem-env(safe-area-inset-top)-env(safe-area-inset-bottom))] min-h-0",
        "lg:h-[calc(100dvh-5rem)]",
      )}
    >
      {/* —— Inbox —— */}
      <aside
        className={cn(
          "flex w-full flex-col border-r border-border md:w-[17.5rem] md:shrink-0 lg:w-72",
          mobileChat ? "hidden md:flex" : "flex",
        )}
      >
        <div className="shrink-0 space-y-2 border-b border-border px-3 py-3">
          <div className="flex items-center justify-between">
            <h1 className="text-sm font-semibold tracking-tight">Inbox</h1>
            {user.role==="landlord" && <SafetyButton/>}
            <span className="text-xs text-muted-foreground">{conversations.length}</span>
          </div>
          <div className="relative">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search…"
              className="h-8 border-0 bg-secondary/70 pl-8 text-sm shadow-none focus-visible:ring-1"
            />
          </div>
          <div className="relative">
            <div
              className="flex snap-x snap-mandatory gap-1.5 overflow-x-auto pb-0.5 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
              role="tablist"
              aria-label="Inbox filters"
            >
              {(user?.role === "admin"
                ? (["all", "unread", "support"] as const)
                : (["all", "unread", "rental", "inspection", "roommate"] as const)
              ).map((f) => (
                <button
                  key={f}
                  type="button"
                  role="tab"
                  aria-selected={filter === f}
                  onClick={() => setFilter(f)}
                  className={cn(
                    "inline-flex min-h-11 shrink-0 snap-start items-center rounded-full px-3.5 text-sm font-medium",
                    filter === f
                      ? "bg-foreground text-background"
                      : "bg-secondary text-muted-foreground hover:text-foreground",
                  )}
                >
                  {f === "all"
                    ? "All"
                    : f === "unread"
                      ? "Unread"
                      : f === "rental"
                        ? "Rentals"
                        : f === "inspection"
                          ? "Inspections"
                          : f === "roommate"
                            ? "Roommates"
                            : "Support"}
                </button>
              ))}
            </div>
            <div className="pointer-events-none absolute inset-y-0 left-0 w-5 bg-gradient-to-r from-card to-transparent" />
            <div className="pointer-events-none absolute inset-y-0 right-0 w-5 bg-gradient-to-l from-card to-transparent" />
          </div>
        </div>

        <ScrollArea className="min-h-0 flex-1">
          {filteredConversations.length === 0 ? (
            <p className="px-4 py-8 text-center text-sm text-muted-foreground">No matches</p>
          ) : (
            <ul>
              {filteredConversations.map((c) => {
                const peerId = c.participantIds.find(id => id !== user.id) ?? "";
                const o = mergeChatPerson(peerId, c.participantProfiles?.[peerId], users.find(u => u.id === peerId), c.participantNames?.[peerId]);
                const otherIds = c.participantIds.filter(id => id !== user.id);
                const peerName = otherIds.length > 1
                  ? otherIds.map(id => mergeChatPerson(id, c.participantProfiles?.[id], users.find(u => u.id === id), c.participantNames?.[id])?.displayName || c.participantNames?.[id] || "Chat participant").join(", ")
                  : o?.displayName || c.participantNames?.[peerId] || "Chat participant";
                const last = messages
                  .filter((m) => m.conversationId === c.id)
                  .sort((a, b) => compareTimestamps(a.createdAt, b.createdAt, 'desc'))[0];
                const isActive = (desktop || mobileChat) && c.id === active;
                const unread = isConversationUnread(c, user.id, messages);
                const peerPresence = c.restricted ? undefined : presence.peers[peerId];
                const peerActivity = c.restricted ? undefined : presence.activities[c.id]?.[peerId];
                return (
                  <li key={c.id}>
                    <button
                      type="button"
                      data-conversation-id={c.id}
                      disabled={sending}
                      onClick={() => setActiveConversation(c.id, { mobile: true })}
                      className={cn(
                        "flex w-full gap-2.5 border-b border-border/60 px-3 py-2.5 text-left transition-colors",
                        isActive ? "bg-secondary" : "hover:bg-secondary/40",
                      )}
                    >
                      <div className="relative shrink-0">
                        <PersonAvatar name={peerName} src={o?.avatar} />
                        {peerPresence?.online && <OnlineDot />}
                        {unread ? (
                          <span className="absolute -right-0.5 -top-0.5 size-2 rounded-full bg-primary ring-2 ring-card" />
                        ) : null}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-baseline justify-between gap-2">
                          {otherIds.length > 1 ? (
                            <span className="flex min-w-0 flex-1 flex-wrap items-center gap-x-1.5 gap-y-0.5">
                              {otherIds.map((id) => {
                                const person = mergeChatPerson(id, c.participantProfiles?.[id], users.find(u => u.id === id), c.participantNames?.[id]);
                                return (
                                  <ChatPersonName
                                    key={id}
                                    name={person?.displayName || c.participantNames?.[id] || "Chat participant"}
                                    person={person}
                                    nameClassName={cn(
                                      "text-[13px]",
                                      unread ? "font-semibold" : "font-medium",
                                    )}
                                  />
                                );
                              })}
                            </span>
                          ) : (
                            <ChatPersonName
                              name={peerName}
                              person={o}
                              className="min-w-0 flex-1"
                              nameClassName={cn(
                                "text-[13px]",
                                unread ? "font-semibold" : "font-medium",
                              )}
                            />
                          )}
                          <span className="shrink-0 text-xs text-muted-foreground">
                            {relativeTime(c.updatedAt)}
                          </span>
                        </div>
                        <p className="truncate text-xs text-muted-foreground">
                          {contextLabel(c.context)}
                        </p>
                        <p
                          className={cn(
                            "mt-0.5 line-clamp-1 text-xs",
                            unread ? "text-foreground" : "text-muted-foreground",
                          )}
                        >
                          {peerActivity ? <PresenceLabel activity={peerActivity} /> : last
                            ? `${last.senderId === user.id ? "You: " : ""}${last.body || (last.attachments?.[0]?.kind === "audio" ? "Voice note" : last.attachments?.[0]?.kind === "image" ? "Photo" : "Attachment")}`
                            : c.title}
                        </p>
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </ScrollArea>
      </aside>

      {/* —— Thread (keyed by conversation id) —— */}
      <section
        key={active ?? "none"}
        className={cn(
          "flex min-h-0 min-w-0 flex-1 flex-col",
          !mobileChat ? "hidden md:flex" : "flex",
        )}
      >
        {conv ? (
          <>
            <header className="flex shrink-0 items-center gap-2 border-b border-border px-3 py-2.5">
              <button
                type="button"
                className="flex size-11 items-center justify-center rounded-lg hover:bg-secondary md:hidden"
                onClick={() => {
                  setRecording(false);
                  setMobileChat(false);
                  void navigate({ to: messagesBase, search: {} as Record<string, never> });
                }}
                disabled={sending}
                aria-label="Back to inbox"
              >
                <ChevronLeft className="size-5" />
              </button>
              <Link
                to="/people/$id"
                params={{ id: other?.id ?? conv.participantIds.find(id => id !== user.id) ?? user.id }}
                search={{ from: chatDeepLink(conv.id) }}
                className="flex min-w-0 flex-1 items-center gap-2.5 rounded-lg py-0.5 hover:bg-secondary/50"
              >
                <div className="relative shrink-0">
                  <PersonAvatar name={peerName} src={other?.avatar} />
                  {activePresence?.online && <OnlineDot />}
                </div>
                <div className="min-w-0">
                  <ChatPersonName
                    name={peerName}
                    person={other}
                    nameClassName="text-sm font-semibold"
                  />
                  <p className="flex min-w-0 items-center gap-1.5 text-xs text-muted-foreground">
                    <span className="min-w-0 truncate">
                      {contextLabel(conv.context)}
                      {other?.role ? ` · ${peerRoleLabel(other.role, conv.context)}` : ""}
                    </span>
                    {shouldShowIdentityVerifiedBadge(other) ? <IdentityVerifiedBadge compact /> : null}
                  </p>
                  {(activeActivity || activePresence?.online || activePresence?.last_seen) && (
                    <div className="truncate text-xs text-muted-foreground"><PresenceLabel peer={activePresence} activity={activeActivity} /></div>
                  )}
                </div>
              </Link>
              <button
                type="button"
                className="flex size-11 shrink-0 items-center justify-center rounded-lg hover:bg-secondary lg:hidden"
                onClick={() => setDetailsOpen(true)}
                aria-label="Conversation details"
              >
                <Info className="size-4" />
              </button>
            </header>

            {conv.context === "rental" && !dismissedNotices.has(conv.id) && (
              <div className="flex shrink-0 items-center gap-1 border-b bg-secondary/40 py-1 pl-3 pr-1">
                <p className="min-w-0 flex-1 text-xs text-muted-foreground">
                  Keep chats and payments on Fanecto to track your rent and reduce the risk of scams.
                  {screened && <> <a href="/terms" className="underline underline-offset-2">Rules</a></>}
                </p>
                <button
                  type="button"
                  aria-label="Dismiss rental safety notice"
                  className="grid size-8 shrink-0 place-items-center rounded-full text-muted-foreground/70 hover:bg-secondary hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
                  onClick={() => setDismissedNotices(previous => new Set(previous).add(conv.id))}
                >
                  <X className="size-4" strokeWidth={1.5} aria-hidden="true" />
                </button>
              </div>
            )}
            {conv.context === "rental" && (
              <div className="flex shrink-0 items-center justify-between gap-2 border-b px-3 py-1.5 empty:hidden">
                {screened && user.role === "landlord" && <SafetyButton />}
                {!conv.restricted && conv.propertyId && other && ["student","seeker"].includes(other.role) &&
                 ["landlord","agent"].includes(user.role) &&
                  <RequestRent key={conv.id} chatId={conv.id} propertyId={conv.propertyId} tenant={peerName} tenantId={other.id}/>}
              </div>
            )}
            {conv.context === "agreement" && user.role === "landlord" && other?.role === "agent" ? (
              <div className="flex shrink-0 items-center justify-between gap-2 border-b px-3 py-1.5">
                <p className="text-xs text-muted-foreground">Ready to assign a listing to this agent?</p>
                <ProposeAgreementButton
                  conversationId={conv.id}
                  agentId={other.id}
                  label="Propose Agreement"
                />
              </div>
            ) : null}
            {conv.context === "agreement" && user.role === "agent" && other?.role === "landlord" ? (
              <div className="flex shrink-0 items-center justify-between gap-2 border-b px-3 py-1.5">
                <p className="text-xs text-muted-foreground">Ready to propose managing one of this landlord’s listings?</p>
                <ProposeAgreementButton
                  conversationId={conv.id}
                  landlordId={other.id}
                  label="Send proposal"
                />
              </div>
            ) : null}
            {conv.context === "rental" && user.role === "agent" && property && canProposeOnListing(property, user.id, user.role) ? (
              <div className="flex shrink-0 items-center justify-between gap-2 border-b px-3 py-1.5">
                <p className="text-xs text-muted-foreground">This listing is unmanaged. You can send a management proposal.</p>
                <ProposeAgreementButton
                  conversationId={conv.id}
                  propertyId={property.id}
                  landlordId={property.landlordId}
                  label="Send proposal"
                />
              </div>
            ) : null}

            {conv.context === "inspection" && inspection && !inspection.paidAt ? (
              <p className="shrink-0 border-b border-border bg-secondary/40 px-3 py-1.5 text-xs text-muted-foreground">
                Keep negotiating and paying through Fanecto so your inspection and payment stay protected.
              </p>
            ) : null}

            {conv.restricted ? (
              <div className="flex items-center gap-2 border-b border-destructive/20 bg-destructive/5 px-3 py-2 text-xs text-destructive">
                <ShieldAlert className="size-3.5 shrink-0" />
                This conversation is restricted.
              </div>
            ) : null}

            {conv.pinnedMessage && (
              <div className="flex shrink-0 items-center gap-2 border-b border-border bg-secondary/50 px-3 py-2">
                <Pin className="size-4 shrink-0 text-primary" />
                <button type="button" onClick={() => jumpTo(conv.pinnedMessage!.id)} className="min-w-0 flex-1 text-left">
                  <span className="flex min-w-0 items-center gap-1 truncate text-xs font-semibold text-muted-foreground">
                    Pinned message ·
                    <ChatPersonName
                      name={participantName(conv.pinnedMessage.senderId)}
                      person={mergeChatPerson(conv.pinnedMessage.senderId, conv.participantProfiles?.[conv.pinnedMessage.senderId], users.find(u => u.id === conv.pinnedMessage!.senderId), conv.participantNames?.[conv.pinnedMessage.senderId])}
                      nameClassName="text-xs font-semibold"
                    />
                  </span>
                  <span className="block truncate text-xs">{conv.pinnedMessage.body}</span>
                </button>
                {canCompose && <Button type="button" variant="ghost" size="icon" className="size-8 shrink-0" title="Unpin message" aria-label="Unpin message" disabled={interactionBusy} onClick={() => void togglePin(conv.pinnedMessage!.id, false)}><PinOff className="size-4" /></Button>}
              </div>
            )}
            {syncError && <p role="status" className="shrink-0 px-3 py-1 text-xs text-destructive">Chat is reconnecting…</p>}
            <div ref={viewportRef} data-chat-viewport className="min-h-0 w-full min-w-0 flex-1 overflow-x-hidden overflow-y-auto overscroll-contain p-3">
              <div className="mx-auto flex w-full min-w-0 max-w-2xl flex-col gap-1.5 [overflow-wrap:anywhere]">
                {thread.length === 0 && historyId !== active ? (
                  syncError ? null : <Loading kind="thread" />
                ) : thread.length === 0 ? (
                  <p className="py-12 text-center text-sm text-muted-foreground">
                    No messages yet. Say hello.
                  </p>
                ) : (
                  thread.map((m, i) => {
                    const mine = m.senderId === user.id;
                    const senderPerson = mergeChatPerson(
                      m.senderId,
                      m.sender ?? conv.participantProfiles?.[m.senderId],
                      users.find(u => u.id === m.senderId),
                      conv.participantNames?.[m.senderId],
                    );
                    const showSenderName =
                      !mine &&
                      shouldShowMessageSenderName(conv) &&
                      thread[i - 1]?.senderId !== m.senderId;
                    const prev = thread[i - 1];
                    const showTime =
                      !prev ||
                      new Date(m.createdAt).getTime() - new Date(prev.createdAt).getTime() >
                        5 * 60 * 1000;
                    if (m.kind === "rent" && m.quoteId) {
                      return <div key={m.id} className={cn("w-full max-w-sm",mine?"ml-auto":"mr-auto")}>
                        <ChatRent id={m.quoteId} chatId={conv.id}/>
                      </div>;
                    }
                    if (m.kind === "system") {
                      return (
                        <div key={m.id} className="flex justify-center py-1">
                          <span className="rounded-full bg-secondary/80 px-3 py-1 text-xs text-muted-foreground">
                            {m.body}
                          </span>
                        </div>
                      );
                    }
                    if (m.kind === "quote" && m.quoteId) {
                      return (
                        <div
                          key={m.id}
                          className={cn("flex w-full min-w-0 flex-col", mine ? "items-end" : "items-start")}
                        >
                          {showTime ? (
                            <span className="mb-1 mt-2 text-xs text-muted-foreground">
                              {formatDateTime(m.createdAt)}
                            </span>
                          ) : null}
                          <InspectionQuoteCard quoteId={m.quoteId} mine={mine} />
                        </div>
                      );
                    }
                    return (
                      <SwipeMessage key={m.id} id={m.id} mine={mine}
                        animate={!!active && animatedThread === active}
                        onReply={canCompose && !sending && !recording ? () => startReply(m) : undefined}
                      >
                        {showTime ? (
                          <span className="mb-1 mt-2 text-xs text-muted-foreground">
                            {formatDateTime(m.createdAt)}
                          </span>
                        ) : null}
                        {showSenderName ? (
                          <ChatPersonName
                            name={senderPerson?.displayName || participantName(m.senderId)}
                            person={senderPerson}
                            className="mb-0.5 px-1"
                            nameClassName="text-xs font-semibold text-muted-foreground"
                          />
                        ) : null}
                        <div
                          className={cn(
                            "min-w-0 max-w-[min(85%,24rem)] space-y-2 rounded-2xl px-3 py-2 text-sm leading-relaxed",
                            (m.replyTo || m.caseReference) && "w-[min(85%,24rem)]",
                            mine
                              ? "rounded-br-md bg-primary text-primary-foreground"
                              : "rounded-bl-md bg-secondary text-foreground",
                            m.flagged && "ring-1 ring-destructive/40",
                          )}
                        >
                          {m.replyTo && (
                            <button
                              type="button"
                              onClick={() => jumpTo(m.replyTo!.id)}
                              className={cn(
                                "block w-full min-w-0 max-w-full rounded-lg border-l-2 px-2 py-1 text-left text-xs",
                                mine ? "border-primary-foreground/60 bg-primary-foreground/10" : "border-primary bg-background/50",
                              )}
                            >
                              <ChatPersonName
                                name={participantName(m.replyTo.senderId)}
                                person={participantPerson(m.replyTo.senderId)}
                                nameClassName="font-semibold"
                              />
                              <span className="line-clamp-2 whitespace-normal opacity-80 [overflow-wrap:anywhere]">
                                {m.replyTo.body}
                              </span>
                            </button>
                          )}
                          {m.caseReference && <LinkedCaseCard reference={m.caseReference} admin={user.role === "admin"} mine={mine} />}
                          {m.voiceUrl ? (
                            <VoiceBubble url={m.voiceUrl} duration={m.voiceDurationSec ?? 0} mine={mine} />
                          ) : null}
                          {m.attachments?.map((a) => (
                            <AttachmentBubble key={a.id} attachment={a} mine={mine} />
                          ))}
                          {m.body ? <p className="whitespace-pre-wrap [overflow-wrap:anywhere]">{m.body}</p> : null}
                          {mine && (() => {
                            const peers = conv.participantIds.filter(id => id !== user.id);
                            const seen = peers.length > 0 && peers.every(id => Date.parse(conv.peerReads?.[id] ?? "") >= Date.parse(m.createdAt));
                            return <span className="flex justify-end" aria-label={seen ? "Read" : "Sent"} title={seen ? "Read" : "Sent"}>{seen ? <CheckCheck className="size-4 text-sky-300" /> : <Check className="size-4 opacity-75" />}</span>;
                          })()}
                        </div>
                        <div className="flex max-w-full items-center gap-1 text-muted-foreground">
                          {canCompose ? <>
                            <button type="button" aria-label={m.likedByMe ? "Remove like" : "Like message"} aria-pressed={Boolean(m.likedByMe)} title={m.likedByMe ? "Remove like" : "Like message"} disabled={interactionBusy} onClick={() => void toggleLike(m)} className={cn("flex h-8 min-w-8 items-center justify-center gap-1 rounded-md px-1 hover:bg-secondary", m.likedByMe && "text-primary")}>
                              <Heart className={cn("size-3.5", m.likedByMe && "fill-current")} />{Boolean(m.likeCount) && <span className="text-xs">{m.likeCount}</span>}
                            </button>
                            <button type="button" aria-label="Reply to message" title="Reply" onClick={() => startReply(m)} className="grid size-8 place-items-center rounded-md hover:bg-secondary"><Reply className="size-3.5" /></button>
                            <button type="button" aria-label={conv.pinnedMessage?.id === m.id ? "Unpin message" : "Pin message"} title={conv.pinnedMessage?.id === m.id ? "Unpin" : "Pin"} disabled={interactionBusy} onClick={() => void togglePin(m.id, conv.pinnedMessage?.id !== m.id)} className={cn("grid size-8 place-items-center rounded-md hover:bg-secondary", conv.pinnedMessage?.id === m.id && "text-primary")}><Pin className="size-3.5" /></button>
                          </> : Boolean(m.likeCount) && <span className="flex items-center gap-1 text-xs"><Heart className="size-3.5" />{m.likeCount}</span>}
                          {m.body && <button type="button" aria-label="Copy message text" title="Copy" onClick={() => void navigator.clipboard.writeText(m.body).then(() => toast.success("Message copied")).catch(() => toast.error("Could not copy message"))} className="grid size-8 place-items-center rounded-md hover:bg-secondary"><Copy className="size-3.5" /></button>}
                          {!mine ? <ReportMessageMenu messageId={m.id} againstUserId={m.senderId} /> : null}
                        </div>
                        {m.warning ? (
                          <p className="mt-0.5 max-w-[min(85%,24rem)] text-xs text-destructive">
                            {m.warning}
                          </p>
                        ) : null}
                      </SwipeMessage>
                    );
                  })
                )}
                {sending && (
                  <div role="status" className="chat-arrive ml-auto max-w-[85%] rounded-2xl rounded-br-md bg-primary/10 px-3 py-2 text-primary">
                    {draft.trim() && <p className="line-clamp-3 whitespace-pre-wrap text-sm">{draft}</p>}
                    <span className="flex items-center justify-end gap-1.5 text-xs">
                      <Send className="chat-send size-3"/>
                      {voicePreview ? "Sending voice note…" : pendingFiles.length ? "Uploading…" : "Sending…"}
                    </span>
                  </div>
                )}
              </div>
            </div>

            {!nearBottom && <button type="button" className="chat-arrive mx-auto my-1 rounded-full bg-secondary px-3 py-1 text-xs" onClick={() => {
              const viewport = viewportRef.current;
              if (viewport) viewport.scrollTop = viewport.scrollHeight;
              nearBottomRef.current = true; setNearBottom(true);
            }}>Jump to latest</button>}
            {/* Composer */}
            <div className="shrink-0 border-t border-border bg-card px-3 py-2 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
              {caseDraft && canCompose && (
                <div className="mb-2 flex items-center gap-2 rounded-lg border-l-2 border-primary bg-secondary/60 p-2">
                  <FileText className="size-4 shrink-0 text-primary" />
                  <div className="min-w-0 flex-1 text-xs">
                    <p className="font-semibold">Tagged {caseTypeLabel(caseDraft).toLowerCase()} · #{caseDraft.id.slice(0, 8).toUpperCase()}</p>
                    <p className="truncate text-muted-foreground">{caseDraft.subject}</p>
                  </div>
                  <Button type="button" variant="ghost" size="icon" className="size-7" disabled={sending} aria-label="Remove case tag" onClick={() => setCaseDraft(null)}><X className="size-4" /></Button>
                </div>
              )}
              {user.role === "admin" && conv.context === "support" && canCompose && (
                <Dialog open={casePickerOpen} onOpenChange={setCasePickerOpen}>
                  <DialogContent className="max-w-md">
                    <DialogHeader>
                      <DialogTitle>Tag a case</DialogTitle>
                      <DialogDescription>Only cases involving this recipient are available.</DialogDescription>
                    </DialogHeader>
                    <Input value={caseQuery} onChange={e => setCaseQuery(e.target.value)} placeholder="Search reports, disputes or tickets" />
                    <div className="max-h-[50vh] space-y-2 overflow-y-auto">
                      {caseLoading ? <p className="p-3 text-sm text-muted-foreground">Loading cases…</p> : caseError ? <p className="p-3 text-sm text-destructive">{caseError}</p> : (() => {
                        const matches = caseOptions.filter(c => `${c.subject} ${c.id} ${caseTypeLabel(c)} ${c.status}`.toLowerCase().includes(caseQuery.toLowerCase()));
                        return matches.length ? matches.map(c => (
                          <button key={`${c.source}-${c.id}`} type="button" className="block w-full rounded-lg border p-3 text-left hover:bg-secondary" onClick={() => { setCaseDraft(c); setCasePickerOpen(false); composerRef.current?.focus(); }}>
                            <span className="block text-xs text-muted-foreground">{caseTypeLabel(c)} · #{c.id.slice(0, 8).toUpperCase()} · {c.status.replaceAll("_", " ")}</span>
                            <span className="block break-words text-sm font-medium">{c.subject}</span>
                          </button>
                        )) : <p className="p-3 text-sm text-muted-foreground">No matching cases.</p>;
                      })()}
                    </div>
                  </DialogContent>
                </Dialog>
              )}
              {replyDraft && canCompose && (
                <div key={replyDraft.id} className="chat-arrive mb-2 flex items-center gap-2 rounded-lg border-l-2 border-primary bg-secondary/60 p-2">
                  <Reply className="size-4 shrink-0 text-primary" />
                  <div className="min-w-0 flex-1">
                    <p className="flex min-w-0 items-center gap-1 truncate text-xs font-semibold">
                      Replying to
                      <ChatPersonName
                        name={participantName(replyDraft.senderId)}
                        person={participantPerson(replyDraft.senderId)}
                        nameClassName="text-xs font-semibold"
                      />
                    </p>
                    <p className="truncate text-xs text-muted-foreground">{replyDraft.body}</p>
                  </div>
                  <Button type="button" variant="ghost" size="icon" className="size-7" disabled={sending} aria-label="Cancel reply" onClick={() => setReplyDraft(null)}><X className="size-4" /></Button>
                </div>
              )}
              {conv?.context === "inspection" &&
              user.role === "inspector" &&
              inspection &&
              inspection.inspectorId === user.id ? (
                <div className="mb-2 hidden md:block">
                  <ComposerPaymentRequestButton inspectionId={inspection.id} />
                </div>
              ) : null}
              {!canCompose ? (
                inspectionChatLocked ? (
                  <LockedChatBanner
                    role={user.role === "inspector" ? "inspector" : "student"}
                    hasQuote={Boolean(inspection && (inspection.fee > 0 || inspection.status !== "requested"))}
                    className="mb-2"
                  />
                ) : (
                  <p className="mb-2 text-xs text-muted-foreground">
                    {conv.restricted
                      ? "Messaging unavailable."
                      : "Chat locked for this roommate request."}
                  </p>
                )
              ) : null}

              {pendingFiles.length > 0 ? (
                <ul className="mb-2 flex flex-wrap gap-2">
                  {pendingFiles.map((a) => (
                    <li
                      key={a.id}
                      className="flex max-w-full items-center gap-2 rounded-lg border border-border bg-secondary/50 px-2 py-1 text-xs"
                    >
                      {a.kind === "image" && a.previewUrl ? (
                        <img src={a.previewUrl} alt="" className="size-8 rounded object-cover" />
                      ) : (
                        <FileText className="size-4 shrink-0" />
                      )}
                      <span className="min-w-0 truncate">
                        {a.name} · {formatBytes(a.size)}
                      </span>
                      <button
                        type="button"
                        className="shrink-0 rounded p-0.5 hover:bg-secondary"
                        disabled={sending} onClick={() => removePending(a.id)}
                        aria-label="Remove attachment"
                      >
                        <X className="size-3.5" />
                      </button>
                    </li>
                  ))}
                </ul>
              ) : null}

              {fileError ? <p className="mb-1 text-xs text-destructive">{fileError}</p> : null}
              {voiceError ? <p className="mb-1 text-xs text-destructive">{voiceError}</p> : null}

              {recording && visibleThread ? (
                <VoiceRecorder key={visibleThread}
                  onRecordingChange={onRecordingChange}
                  onReady={voice => { setRecording(false); setVoicePreview(voice); }}
                  onCancel={cancelVoice}
                  onError={message => { setRecording(false); setVoiceError(message); }} />
              ) : voicePreview ? (
                <div className="flex items-center gap-2 rounded-2xl bg-secondary/70 p-1.5">
                  <button type="button" aria-label="Discard voice note" disabled={sending} onClick={cancelVoice}
                    className="grid size-10 shrink-0 place-items-center rounded-full text-destructive hover:bg-destructive/10">
                    <Trash2 className="size-5" />
                  </button>
                  <VoiceBubble url={voicePreview.url} duration={voicePreview.duration}
                    onError={() => setVoiceError("Preview unavailable. Discard and try recording again.")} />
                  <Button type="button" size="icon" className="size-11 shrink-0 rounded-full"
                    aria-label={sending ? "Sending voice note" : "Send voice note"} disabled={!canSend}
                    onClick={() => handleSend()}>
                    {sending ? <LoaderCircle className="size-5 animate-spin" /> : <Send className="size-5" />}
                  </Button>
                </div>
              ) : (
                <form onSubmit={handleSend} className="flex items-end gap-1.5">
                  <input
                    ref={fileInputRef}
                    type="file"
                    className="hidden"
                    multiple
                    accept={screened ? "image/jpeg,image/png,image/gif,image/webp,audio/mpeg,audio/mp4,audio/webm,audio/ogg" : "image/jpeg,image/png,image/gif,image/webp,.pdf,audio/mpeg,audio/mp4,audio/webm,audio/ogg,video/mp4,video/webm"}
                    onChange={(e) => onPickFiles(e.target.files)}
                  />
                  <Button
                    type="button"
                    size="icon"
                    variant="ghost"
                    className="size-11 shrink-0"
                    disabled={!canCompose || sending || recording}
                    onClick={() => fileInputRef.current?.click()}
                    aria-label="Attach file"
                  >
                    <Paperclip className="size-4" />
                  </Button>
                  {user.role === "admin" && conv.context === "support" && (
                    <Button type="button" variant="ghost" size="icon" className="size-11 shrink-0" disabled={!canCompose || sending || recording} onClick={() => void openCasePicker()} aria-label="Tag report or dispute" title="Tag a case"><FileText className="size-4" /></Button>
                  )}
                  <textarea
                    ref={composerRef}
                    value={draft}
                    onChange={(e) => {
                      setDraft(e.target.value);
                      publishActivity(e.target.value.trim() ? visibleThread : undefined, e.target.value.trim() ? "typing" : undefined);
                    }}
                    onBlur={() => publishActivity()}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                        e.preventDefault();
                        handleSend();
                      }
                    }}
                    rows={1}
                    placeholder={canCompose ? "Write a message…" : "Messaging unavailable"}
                    disabled={!canCompose} readOnly={sending}
                    aria-label="Write a message"
                    className="[field-sizing:content] max-h-28 min-h-11 min-w-0 flex-1 resize-none rounded-xl border-0 bg-secondary/60 px-3 py-2.5 text-base shadow-none outline-none focus-visible:ring-1 focus-visible:ring-ring"
                  />
                  {draft.trim() || pendingFiles.length ? (
                    <Button type="submit" size="icon" className="size-11 shrink-0 rounded-full"
                      onMouseDown={e=>e.preventDefault()} disabled={!canSend} aria-label="Send">
                      {sending ? <LoaderCircle className="size-4 animate-spin" /> : <Send className="chat-send size-4" />}
                    </Button>
                  ) : (
                    <Button type="button" size="icon" className="size-11 shrink-0 rounded-full"
                      disabled={!canCompose || sending}
                      onClick={() => { setVoiceError(null); setRecording(true); }}
                      aria-label="Record voice note">
                      <Mic className="size-5" />
                    </Button>
                  )}
                </form>
              )}
            </div>
          </>
        ) : (
          <div className="flex flex-1 items-center justify-center p-6 text-sm text-muted-foreground">
            Select a conversation
          </div>
        )}
      </section>

      {/* —— Details desktop —— */}
      <aside
        key={`details-${active ?? "none"}`}
        className="hidden min-h-0 w-64 shrink-0 flex-col border-l border-border bg-secondary/20 lg:flex xl:w-72"
      >
        <div className="border-b border-border px-3 py-2.5">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Details
          </p>
        </div>
        <ScrollArea className="min-h-0 flex-1 p-3">
          <DetailsBody
            conv={conv}
            other={other}
            property={property}
            inspection={inspection}
            roommateListing={roommateListing}
            roommateConnection={roommateConnection}
            userId={user.id}
            userRole={user.role}
            users={users}
            chatDeepLink={chatDeepLink}
            acceptRoommate={acceptRoommate}
            declineRoommate={declineRoommate}
          />
        </ScrollArea>
      </aside>

      <Dialog open={Boolean(referenceMessage)} onOpenChange={open => !open && setReferenceMessage(null)}>
        <DialogContent className="max-w-md max-h-[80dvh] grid-cols-1 overflow-y-auto [overflow-wrap:anywhere]">
          <DialogHeader>
            <DialogTitle>Original message</DialogTitle>
            <DialogDescription>
              {referenceMessage ? (
                <span className="inline-flex min-w-0 items-center gap-1">
                  <ChatPersonName
                    name={participantName(referenceMessage.senderId)}
                    person={participantPerson(referenceMessage.senderId)}
                  />
                  <span>· {formatDateTime(referenceMessage.createdAt)}</span>
                </span>
              ) : ""}
            </DialogDescription>
          </DialogHeader>
          {referenceMessage && <div className="space-y-3 rounded-lg bg-secondary/60 p-3 text-sm">
            {referenceMessage.body && <p className="whitespace-pre-wrap [overflow-wrap:anywhere]">{referenceMessage.body}</p>}
            {referenceMessage.attachments?.map(a => <AttachmentBubble key={a.id} attachment={a} mine={false} />)}
          </div>}
        </DialogContent>
      </Dialog>

      {/* Mobile details sheet */}
      <Dialog open={Boolean(safetyWarning)} onOpenChange={(o) => !o && setSafetyWarning(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{safetyWarning?.title ?? "Please review"}</DialogTitle>
            <DialogDescription className="text-sm leading-relaxed text-muted-foreground">
              {safetyWarning?.reason}
            </DialogDescription>
          </DialogHeader>
          <p className="text-xs text-muted-foreground">
            This safety check runs in your browser. It is not a guarantee against scams and is not enforced
            server-side.
          </p>
          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              type="button"
              variant="outline"
              onClick={() => setSafetyWarning(null)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              onClick={() => {
                setSafetyWarning(null);
                // focus stays; user edits draft
              }}
            >
              Edit message
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Sheet open={detailsOpen} onOpenChange={setDetailsOpen}>
        <SheetContent
          side="bottom"
          className="max-h-[85dvh] overflow-y-auto rounded-t-2xl pb-[max(1rem,env(safe-area-inset-bottom))]"
        >
          <SheetHeader className="text-left">
            <SheetTitle>Details</SheetTitle>
          </SheetHeader>
          <div className="mt-4">
            <DetailsBody
              conv={conv}
              other={other}
              property={property}
              inspection={inspection}
              roommateListing={roommateListing}
              roommateConnection={roommateConnection}
              userId={user.id}
              userRole={user.role}
              users={users}
              chatDeepLink={chatDeepLink}
              acceptRoommate={acceptRoommate}
              declineRoommate={declineRoommate}
              onNavigate={() => setDetailsOpen(false)}
            />
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}



function InspectionTimeline({ inspectionId }: { inspectionId: string }) {
  const inspection = useFanecto((s) => s.inspections.find((i) => i.id === inspectionId));
  const quotes = useFanecto((s) =>
    s.inspectionQuotes
      .filter((q) => q.inspectionId === inspectionId)
      .sort((a, b) => (b.version ?? 1) - (a.version ?? 1)),
  );
  const latest = quotes[0];
  if (!inspection) return null;
  const steps = [
    {
      label: "Request",
      done: true,
      detail: latest ? `v${latest.version ?? 1} · ${latest.status.replace(/_/g, " ")}` : "Inquiry open",
    },
    {
      label: "Payment",
      done: Boolean(inspection.paidAt),
      detail: inspection.paidAt ? "Captured" : latest?.status === "accepted" ? "Due" : "—",
    },
    {
      label: "Access",
      done: inspection.propertyAuthorizationStatus === "approved",
      detail: (inspection.propertyAuthorizationStatus ?? "not_required").replace(/_/g, " "),
    },
    {
      label: "Visit / Report",
      done: inspection.reportStatus === "ready",
      detail: (inspection.reportStatus ?? "not submitted").replace(/_/g, " "),
    },
  ];
  return (
    <div className="space-y-2 rounded-xl border border-border bg-card p-3">
      <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Inspection status</p>
      <ol className="space-y-2">
        {steps.map((s) => (
          <li key={s.label} className="flex items-start gap-2 text-xs">
            <span
              className={
                s.done
                  ? "mt-0.5 size-2 shrink-0 rounded-full bg-primary"
                  : "mt-0.5 size-2 shrink-0 rounded-full bg-border"
              }
            />
            <span>
              <span className="font-medium">{s.label}</span>
              <span className="text-muted-foreground"> · {s.detail}</span>
            </span>
          </li>
        ))}
      </ol>
      {latest ? (
        <p className="text-xs text-muted-foreground">
          Latest payment request is in the chat thread.
        </p>
      ) : null}
    </div>
  );
}

function useIsNarrow(breakpoint = 640) {
  const [narrow, setNarrow] = useState(false);
  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia(`(max-width: ${breakpoint - 1}px)`);
    const apply = () => setNarrow(mq.matches);
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, [breakpoint]);
  return narrow;
}

function ComposerPaymentRequestButton({ inspectionId }: { inspectionId: string }) {
  const createInspectionQuote = useFanecto((s) => s.createInspectionQuote);
  const conv = useFanecto((s) => s.conversations.find((cv) => cv.inspectionId === inspectionId));
  const inspection = useFanecto((s) => s.inspections.find((i) => i.id === inspectionId));
  const quotes = useFanecto((s) => s.inspectionQuotes.filter((q) => q.inspectionId === inspectionId));
  const pending = quotes.some((q) =>
    ["awaiting_student", "accepted"].includes(q.status),
  );
  const [open, setOpen] = useState(false);
  const [qFee, setQFee] = useState("");
  const [qTransport, setQTransport] = useState("0");
  const [qWhen, setQWhen] = useState("");
  const [qNote, setQNote] = useState("");
  const isMobile = useIsNarrow(640);
  if (!inspection) return null;

  async function submit() {
    if (!qWhen) {
      toast.error("Choose appointment date and time");
      return;
    }
    const fee = Number(qFee);
    if (!Number.isFinite(fee) || !Number.isInteger(fee) || fee <= 0) {
      toast.error("Enter a valid inspection fee in naira.");
      return;
    }
    // Optional range warning — does not block
    const me = useFanecto.getState().currentUser();
    if (
      me &&
      typeof me.feeRangeMin === "number" &&
      typeof me.feeRangeMax === "number" &&
      (fee < me.feeRangeMin || fee > me.feeRangeMax)
    ) {
      const ok = window.confirm(
        `This amount is outside your published typical range (₦${me.feeRangeMin.toLocaleString("en-NG")}–₦${me.feeRangeMax.toLocaleString("en-NG")}). Send anyway?`,
      );
      if (!ok) return;
    }
    const r = await createInspectionQuote({
      inspectionId,
      conversationId: conv?.id,
      scheduledAt: new Date(qWhen).toISOString(),
      inspectionFee: fee,
      transportFee: Number(qTransport) || 0,
      note: qNote || undefined,
    });
    if (!r.ok) toast.error(r.error ?? "Could not send the payment request.");
    else {
      toast.success("Payment request sent. The student will see it under Payments.");
      setOpen(false);
    }
  }

  const formFields = (
    <div className="space-y-3 text-sm">
      <label className="block space-y-1">
        <span className="text-xs text-muted-foreground">Appointment</span>
        <Input
          type="datetime-local"
          value={qWhen}
          onChange={(e) => setQWhen(e.target.value)}
          className="min-h-11 w-full"
        />
      </label>
      <label className="block space-y-1">
        <span className="text-xs text-muted-foreground">Inspection fee (₦)</span>
        <Input
          inputMode="numeric"
          value={qFee}
          onChange={(e) => setQFee(e.target.value.replace(/\D/g, ""))}
          className="min-h-11 w-full"
        />
      </label>
      <label className="block space-y-1">
        <span className="text-xs text-muted-foreground">Transport (₦, optional)</span>
        <Input
          inputMode="numeric"
          value={qTransport}
          onChange={(e) => setQTransport(e.target.value.replace(/\D/g, ""))}
          className="min-h-11 w-full"
        />
      </label>
      <InspectionPreview fee={Number(qFee)} transport={Number(qTransport)} />
      <label className="block space-y-1">
        <span className="text-xs text-muted-foreground">Note to student</span>
        <Input
          value={qNote}
          onChange={(e) => setQNote(e.target.value)}
          maxLength={200}
          className="min-h-11 w-full"
        />
      </label>
    </div>
  );

  return (
    <>
      <Button
        type="button"
        size="sm"
        variant="outline"
        className="min-h-11 w-full justify-start gap-2"
        onClick={() => setOpen(true)}
      >
        <span className="text-primary">₦</span>
        {pending ? "Send revised request" : "Payment request"}
      </Button>

      {isMobile ? (
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetContent
            side="bottom"
            className="max-h-[92dvh] overflow-y-auto rounded-t-2xl px-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-3"
          >
            <SheetHeader className="text-left">
              <SheetTitle>{pending ? "Revised payment request" : "Payment request"}</SheetTitle>
            </SheetHeader>
            <p className="mt-1 text-sm text-muted-foreground">
              {pending
                ? "This replaces your current request. The student must accept the new terms before paying."
                : "The student pays your quoted fee. Fanecto deducts 20% from your payout, and you receive 80%."}
            </p>
            <div className="mt-4">{formFields}</div>
            <div className="mt-5 flex flex-col gap-2">
              <Button className="min-h-11 w-full" onClick={submit}>
                Send payment request
              </Button>
              <Button className="min-h-11 w-full" variant="outline" onClick={() => setOpen(false)}>
                Cancel
              </Button>
            </div>
          </SheetContent>
        </Sheet>
      ) : (
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogContent className="max-h-[90vh] max-w-md overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{pending ? "Revised payment request" : "Payment request"}</DialogTitle>
              <DialogDescription>
                {pending
                  ? "This replaces your current request. The student must accept the new terms before paying."
                  : "The student pays your quoted fee. Fanecto deducts 20% from your payout, and you receive 80%."}
              </DialogDescription>
            </DialogHeader>
            {formFields}
            <DialogFooter>
              <Button variant="outline" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button onClick={submit}>Send payment request</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </>
  );
}

function DetailsBody({
  conv,
  other,
  property,
  inspection,
  roommateListing,
  roommateConnection,
  userId,
  userRole,
  users,
  chatDeepLink,
  acceptRoommate,
  declineRoommate,
  onNavigate,
}: {
  conv: ReturnType<typeof useFanecto.getState>["conversations"][0] | undefined;
  other: {
    id: string;
    displayName: string;
    role: string;
    avatar?: string;
    fanectoVerified?: boolean;
    identityVerified?: boolean;
    verificationStatus?: string;
  } | null;
  users: ReturnType<typeof useFanecto.getState>["users"];
  property: ReturnType<typeof useFanecto.getState>["properties"][0] | undefined;
  inspection: ReturnType<typeof useFanecto.getState>["inspections"][0] | undefined;
  roommateListing: ReturnType<typeof useFanecto.getState>["roommateListings"][0] | undefined;
  roommateConnection: ReturnType<typeof useFanecto.getState>["roommateConnections"][0] | undefined;
  userId: string;
  userRole: string;
  chatDeepLink: (id: string) => string;
  acceptRoommate: (id: string) => Promise<{ ok: boolean; error?: string }>;
  declineRoommate: (id: string) => Promise<{ ok: boolean; error?: string }>;
  onNavigate?: () => void;
}) {
  if (!conv) {
    return <p className="text-sm text-muted-foreground">Select a conversation</p>;
  }

  return (
    <div className="space-y-3">
      {other ? (
        <Link
          to="/people/$id"
          params={{ id: other.id }}
          search={{ from: chatDeepLink(conv.id) }}
          onClick={onNavigate}
          className="flex items-center gap-2.5 rounded-xl border border-border bg-card p-3 transition-colors hover:bg-secondary/40"
        >
          <PersonAvatar name={other.displayName} src={other.avatar} />
          <div className="min-w-0">
            <ChatPersonName
              name={other.displayName}
              person={other}
              nameClassName="text-sm font-medium"
            />
            <p className="flex min-w-0 items-center gap-1.5 text-xs capitalize text-muted-foreground">
              <span>{other.role}</span>
              {shouldShowIdentityVerifiedBadge(other) ? <IdentityVerifiedBadge compact /> : null}
            </p>
            <p className="text-xs text-primary">View profile</p>
          </div>
        </Link>
      ) : null}

      {conv.participantIds.filter((id) => id !== userId).length > 1 ? (
        <div className="space-y-2 rounded-xl border border-border bg-card p-3">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Participants</p>
          <ul className="space-y-2">
            {conv.participantIds.filter((id) => id !== userId).map((id) => {
              const person = mergeChatPerson(id, conv.participantProfiles?.[id], users.find((u) => u.id === id), conv.participantNames?.[id]);
              const name = person?.displayName || conv.participantNames?.[id] || "Chat participant";
              return (
                <li key={id}>
                  <Link
                    to="/people/$id"
                    params={{ id }}
                    search={{ from: chatDeepLink(conv.id) }}
                    onClick={onNavigate}
                    className="flex min-w-0 items-center gap-2 rounded-lg p-1 hover:bg-secondary/40"
                  >
                    <PersonAvatar name={name} src={person?.avatar} />
                    <div className="min-w-0">
                      <ChatPersonName name={name} person={person} nameClassName="text-sm font-medium" />
                      <p className="text-xs capitalize text-muted-foreground">{person?.role}</p>
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ) : null}

      {conv.context === "rental" && property ? (
        <div className="overflow-hidden rounded-xl border border-border bg-card">
          {property.images[0] ? (
            <ListingPhoto
              photo={listingCoverPhoto(property) ?? { url: property.images[0] }}
              alt=""
              size="thumb"
              sizes="280px"
              width={480}
              height={300}
              className="aspect-[16/10] w-full object-cover"
            />
          ) : null}
          <div className="space-y-1 p-3">
            <p className="text-sm font-medium leading-snug">{property.title}</p>
            <p className="text-xs text-muted-foreground">
              {formatPlace(property.area, property.city) || "Not set"}
            </p>
            <p className="text-sm tabular-nums">{formatNaira(property.annualRent)}/yr</p>
            <Button asChild size="sm" variant="outline" className="mt-2 w-full">
              <Link to="/properties/$id" params={{ id: property.id }} onClick={onNavigate}>
                View property
              </Link>
            </Button>
          </div>
        </div>
      ) : null}

      {conv.context === "inspection" && inspection ? (
        <div className="space-y-2 rounded-xl border border-border bg-card p-3">
          <div className="flex items-center gap-2 text-sm font-medium">
            <ClipboardCheck className="size-4 text-primary" />
            Inspection
          </div>
          <p className="text-xs capitalize text-muted-foreground">
            Status: {inspection.status.replace(/_/g, " ")}
          </p>
          {inspection.scheduledAt ? (
            <p className="text-xs text-muted-foreground">{formatDateTime(inspection.scheduledAt)}</p>
          ) : null}
          <p className="text-xs tabular-nums text-muted-foreground">
            Fee {formatNaira(inspection.fee)}
            {inspection.paidAt ? " · Paid" : " · Awaiting payment"}
          </p>
          <InspectionTimeline inspectionId={inspection.id} />
          {property ? (
            <Button asChild size="sm" variant="outline" className="w-full">
              <Link to="/properties/$id" params={{ id: property.id }} onClick={onNavigate}>
                View property
              </Link>
            </Button>
          ) : null}
          <OpenInspectionLink role={userRole} inspectionId={inspection.id} onNavigate={onNavigate} />
        </div>
      ) : null}

      {conv.context === "roommate" ? (
        <div className="space-y-2 rounded-xl border border-border bg-card p-3">
          {roommateListing ? (
            <>
              {roommateListing.images?.[0] ? (
                <ListingPhoto
                  src={roommateListing.images[0]}
                  alt=""
                  size="thumb"
                  sizes="280px"
                  width={480}
                  height={300}
                  className="aspect-[16/10] w-full rounded-lg object-cover"
                />
              ) : null}
              <p className="text-sm font-medium leading-snug">{roommateListing.title}</p>
              <p className="text-xs text-muted-foreground">{roommateListing.location}</p>
              <Button asChild size="sm" variant="outline" className="w-full">
                <Link
                  to="/roommates/$id"
                  params={{ id: roommateListing.id }}
                  onClick={onNavigate}
                >
                  View listing
                </Link>
              </Button>
            </>
          ) : (
            <p className="text-xs text-muted-foreground">No linked roommate listing.</p>
          )}
          {roommateConnection ? (
            <p className="text-xs capitalize text-muted-foreground">
              Request: {roommateConnection.status}
              {roommateConnection.paid ? " · fee paid" : ""}
            </p>
          ) : null}
          {roommateConnection?.status === "pending" &&
          roommateConnection.creatorId === userId ? (
            <div className="flex gap-2 pt-1">
              <Button
                size="sm"
                className="flex-1"
                onClick={async () => {
                  const r = await acceptRoommate(roommateConnection.id);
                  if (!r.ok) toast.error(r.error ?? "Could not accept");
                }}
              >
                Accept
              </Button>
              <Button
                size="sm"
                variant="outline"
                className="flex-1"
                onClick={async () => {
                  const r = await declineRoommate(roommateConnection.id);
                  if (!r.ok) toast.error(r.error ?? "Could not decline");
                }}
              >
                Decline
              </Button>
            </div>
          ) : null}
        </div>
      ) : null}

      {conv.context === "rental" && !property ? (
        conv.propertyId ? (
          <Button asChild variant="outline" className="w-full">
            <Link to="/properties/$id" params={{ id: conv.propertyId }} onClick={onNavigate}>
              View property
            </Link>
          </Button>
        ) : <p className="text-sm text-muted-foreground">No property linked to this conversation.</p>
      ) : null}
      {conv.context === "inspection" && !inspection ? (
        <p className="text-sm text-muted-foreground">No inspection linked.</p>
      ) : null}
    </div>
  );
}

function OpenInspectionLink({
  role,
  inspectionId,
  onNavigate,
}: {
  role: string;
  inspectionId: string;
  onNavigate?: () => void;
}) {
  const target = inspectionWorkspaceTarget(role, inspectionId);
  if (target.to === "/inspector/inspections/$id") {
    return (
      <Button asChild size="sm" className="w-full">
        <Link to={target.to} params={target.params} onClick={onNavigate}>
          Open inspection
        </Link>
      </Button>
    );
  }
  if (target.to === "/inspections" && "search" in target) {
    return (
      <Button asChild size="sm" variant="outline" className="w-full">
        <Link to={target.to} search={target.search} onClick={onNavigate}>
          Open inspection
        </Link>
      </Button>
    );
  }
  return (
    <Button asChild size="sm" variant="outline" className="w-full">
      <Link to={target.to} onClick={onNavigate}>
        Open inspection
      </Link>
    </Button>
  );
}

