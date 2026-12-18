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
  Image as ImageIcon,
  Info,
  Mic,
  Paperclip,
  Pause,
  Play,
  Search,
  Send,
  ShieldAlert,
  Square,
  X,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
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
import type { ChatAttachment, ChatMessage, MessagePreview } from "@/lib/fanecto/types";
import { analyzeMessageSafety, type MessageSafetyResult } from "@/lib/fanecto/message-safety";
import * as messaging from "@/api/services/messaging";
import { isConversationUnread } from "@/lib/fanecto/unread";
import { cn } from "@/lib/utils";

const MAX_FILE_BYTES = 8 * 1024 * 1024;
const ALLOWED_MIMES = new Set(["image/jpeg", "image/png", "image/gif", "image/webp", "application/pdf", "audio/mpeg", "audio/mp4", "audio/webm", "audio/ogg", "video/mp4", "video/webm"]);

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

export function Inbox({ initialId }: { initialId?: string }) {
  const user = useCurrentFanectoUser();
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  const conversations = useFanecto((s) =>
    s.conversations.filter((c) => user && c.participantIds.includes(user.id)),
  );
  const messages = useFanecto((s) => s.messages);
  const users = useFanecto((s) => s.users);
  const properties = useFanecto((s) => s.properties);
  const inspections = useFanecto((s) => s.inspections);
  const roommateListings = useFanecto((s) => s.roommateListings);
  const roommateConnections = useFanecto((s) => s.roommateConnections);
  const sendMessage = useFanecto((s) => s.sendMessage);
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
  const [interactionBusy, setInteractionBusy] = useState(false);
  const composerRef = useRef<HTMLTextAreaElement>(null);
  const [referenceMessage, setReferenceMessage] = useState<ChatMessage | null>(null);
  const activeRef = useRef(active);
  activeRef.current = active;
  useEffect(() => { setReplyDraft(null); setReferenceMessage(null); }, [active]);
  const [sending, setSending] = useState(false);
  const [safetyWarning, setSafetyWarning] = useState<MessageSafetyResult | null>(null);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<"all" | "unread" | "rental" | "inspection" | "roommate">("all");
  const [pendingFiles, setPendingFiles] = useState<ChatAttachment[]>([]);
  const [fileError, setFileError] = useState<string | null>(null);
  const [recording, setRecording] = useState(false);
  const [recordSecs, setRecordSecs] = useState(0);
  const [voicePreview, setVoicePreview] = useState<{ url: string; duration: number } | null>(null);
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const [invalidId, setInvalidId] = useState(false);

  const bottomRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const recordTimerRef = useRef<number | null>(null);
  const recordStartRef = useRef<number>(0);
  const recordingRequest = useRef(0);
  const draftMediaRef = useRef<{ files: ChatAttachment[]; voice: string | undefined }>({ files: [], voice: undefined });
  draftMediaRef.current = { files: pendingFiles, voice: voicePreview?.url };

  const messagesBase = useMemo(() => {
    if (!user) return "/messages";
    if (user.role === "landlord") return "/landlord/messages";
    if (user.role === "agent") return "/agent/messages";
    if (user.role === "inspector") return "/inspector/messages";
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
      if (voicePreview?.url) URL.revokeObjectURL(voicePreview.url);
      setVoicePreview(null);
      setVoiceError(null);
      stopRecordingInternal();

      const base = pathname.split("?")[0] || messagesBase;
      if (id) {
        void navigate({ to: base, search: { c: id } as { c: string } });
      } else {
        void navigate({ to: base, search: {} as Record<string, never> });
      }
    },
    [navigate, pathname, messagesBase, voicePreview?.url],
  );

  function stopRecordingInternal() {
    recordingRequest.current++;
    try {
      const recorder = mediaRecorderRef.current;
      if (recorder) {
        recorder.onstop = () => recorder.stream.getTracks().forEach(t => t.stop());
        if (recorder.state !== "inactive") recorder.stop();
        recorder.stream.getTracks().forEach(t => t.stop());
      }
    } catch {
      /* ignore */
    }
    mediaRecorderRef.current = null;
    if (recordTimerRef.current) {
      window.clearInterval(recordTimerRef.current);
      recordTimerRef.current = null;
    }
    setRecording(false);
  }

  // Resolve invalid / missing URL id
  useEffect(() => {
    if (!urlId) {
      setInvalidId(false);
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
    if (!viewerId) return;
    let stopped = false;
    let running = false;
    async function refresh() {
      if (running || stopped || document.visibilityState !== "visible") return;
      running = true;
      try {
        const rows = (await messaging.listConversations()).map(messaging.toConversation);
        if (stopped || useFanecto.getState().sessionUserId !== viewerId) return;
        useFanecto.setState({ conversations: rows });
        if (active && rows.some(c => c.id === active) && (desktop || mobileChat)) {
          const incoming = (await messaging.listMessages(active)).map(messaging.toMessage);
          if (stopped || document.visibilityState !== "visible" || useFanecto.getState().sessionUserId !== viewerId) return;
          useFanecto.setState(s => {
            const merged = new Map(s.messages.map(m => [m.id, m]));
            incoming.forEach(m => merged.set(m.id, m));
            return { messages: [...merged.values()] };
          });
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
    const timer = window.setInterval(refresh, 3000);
    document.addEventListener("visibilitychange", refresh);
    return () => { stopped = true; window.clearInterval(timer); document.removeEventListener("visibilitychange", refresh); };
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
    return [...list].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  }, [conversations, query, users, user, filter, messages]);

  const thread = useMemo(
    () =>
      messages
        .filter((m) => m.conversationId === active)
        .sort((a, b) => a.createdAt.localeCompare(b.createdAt)),
    [messages, active],
  );

  const other = useMemo(() => {
    if (!conv || !user) return null;
    return users.find((u) => conv.participantIds.includes(u.id) && u.id !== user.id) ?? null;
  }, [conv, users, user]);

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
            c.listingId === conv.roommateListingId &&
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
    const viewport = bottomRef.current?.closest<HTMLElement>("[data-radix-scroll-area-viewport]");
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
    viewport.addEventListener("scroll", onScroll);
    return () => viewport.removeEventListener("scroll", onScroll);
  }, [thread.length, active, desktop, mobileChat]);

  // Cleanup object URLs on unmount
  useEffect(() => {
    return () => {
      draftMediaRef.current.files.forEach((a) => a.previewUrl && URL.revokeObjectURL(a.previewUrl));
      if (draftMediaRef.current.voice) URL.revokeObjectURL(draftMediaRef.current.voice);
      stopRecordingInternal();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!user) return null;

  if (!conversations.length) {
    return (
      <EmptyState
        title="No conversations yet"
        body="Start a rental chat from any property listing, anytime — even before you book an inspection. Roommate chats still open after a connection is accepted."
      />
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

  const chatDeepLink = (cid: string) => `${messagesBase}?c=${cid}`;
  const participantName = (id: string) => id === user.id ? "You" : conv?.participantNames?.[id] ?? users.find(u => u.id === id)?.displayName ?? "Chat participant";
  const jumpTo = async (id: string) => {
    const target = document.getElementById(`chat-message-${id}`);
    if (target) {
      target.scrollIntoView({ block: "center", behavior: "smooth" });
      return;
    }
    if (!active) return;
    const conversationId = active;
    try {
      const message = messaging.toMessage(await messaging.getMessage(conversationId, id));
      if (activeRef.current === conversationId && useFanecto.getState().sessionUserId === user.id) setReferenceMessage(message);
    } catch { toast.error("Could not load the original message."); }
  };
  const startReply = (m: ChatMessage) => {
    setReplyDraft({ id: m.id, senderId: m.senderId, body: (m.body || (m.attachments?.[0]?.kind === "audio" ? "Voice note" : "Attachment")).slice(0, 200), kind: m.kind ?? "text" });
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

  const commitSend = async () => {
    if (!active || !canCompose || sending || recording) return;
    const hasText = Boolean(draft.trim());
    const hasFiles = pendingFiles.length > 0;
    const hasVoice = Boolean(voicePreview);
    if (!hasText && !hasFiles && !hasVoice) return;

    setSending(true);
    try {
      const result = await sendMessage(active, draft, {
        attachments: hasFiles ? pendingFiles : undefined,
        voiceUrl: voicePreview?.url,
        voiceDurationSec: voicePreview?.duration,
        replyToId: replyDraft?.id,
      });
      if (!result.blocked) {
        setDraft("");
        setReplyDraft(null);
        pendingFiles.forEach(a => a.previewUrl && URL.revokeObjectURL(a.previewUrl));
        if (voicePreview?.url) URL.revokeObjectURL(voicePreview.url);
        setPendingFiles([]);
        setVoicePreview(null);
        setSafetyWarning(null);
      } else if (result.warned) {
        // Server-side refusal (gate/restriction) — surface its copy.
        toast.error(result.warned);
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
    if (hasText && (user.role === "student" || user.role === "seeker")) {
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

  const startRecording = async () => {
    setVoiceError(null);
    if (!canCompose) return;
    if (typeof MediaRecorder === "undefined") {
      setVoiceError("Voice notes aren’t supported in this browser.");
      return;
    }
    const request = ++recordingRequest.current;
    let stream: MediaStream | undefined;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (request !== recordingRequest.current) { stream.getTracks().forEach(t => t.stop()); return; }
      const mimeType = ["audio/webm;codecs=opus", "audio/mp4", "audio/ogg;codecs=opus"].find(type => MediaRecorder.isTypeSupported(type));
      const mr = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream);
      chunksRef.current = [];
      mr.ondataavailable = (ev) => {
        if (ev.data.size) chunksRef.current.push(ev.data);
      };
      mr.onstop = () => {
        mr.stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(chunksRef.current, { type: mr.mimeType || "audio/webm" });
        mediaRecorderRef.current = null;
        if (!blob.size || blob.size > MAX_FILE_BYTES) {
          setVoiceError("Recording is empty or exceeds 8 MB."); setRecording(false);
          if (recordTimerRef.current) window.clearInterval(recordTimerRef.current);
          recordTimerRef.current = null;
          return;
        }
        const url = URL.createObjectURL(blob);
        const duration = Math.max(1, Math.round((Date.now() - recordStartRef.current) / 1000));
        setVoicePreview({ url, duration });
        setRecording(false);
        if (recordTimerRef.current) {
          window.clearInterval(recordTimerRef.current);
          recordTimerRef.current = null;
        }
      };
      mediaRecorderRef.current = mr;
      recordStartRef.current = Date.now();
      setRecordSecs(0);
      recordTimerRef.current = window.setInterval(() => {
        const elapsed = Math.round((Date.now() - recordStartRef.current) / 1000);
        setRecordSecs(elapsed);
        if (elapsed >= 300 && mr.state === "recording") mr.stop();
      }, 250);
      mr.start();
      setRecording(true);
    } catch {
      stream?.getTracks().forEach(t => t.stop());
      setVoiceError("Microphone permission denied or unavailable.");
    }
  };

  const stopRecording = () => {
    try {
      mediaRecorderRef.current?.stop();
    } catch {
      /* ignore */
    }
  };

  const cancelVoice = () => {
    stopRecordingInternal();
    if (voicePreview?.url) URL.revokeObjectURL(voicePreview.url);
    setVoicePreview(null);
    setRecordSecs(0);
  };

  const canSend =
    canCompose &&
    !sending && !recording &&
    (Boolean(draft.trim()) || pendingFiles.length > 0 || Boolean(voicePreview));

  return (
    <div
      className={cn(
        "flex overflow-hidden rounded-2xl border border-border bg-card",
        /* Fill page under app header + mobile bottom nav */
        "h-[calc(100dvh-9rem-env(safe-area-inset-bottom))] min-h-0",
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
            <span className="text-[11px] text-muted-foreground">{conversations.length}</span>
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
          <div className="flex flex-wrap gap-1">
            {(["all", "unread", "rental", "inspection", "roommate"] as const).map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setFilter(f)}
                className={cn(
                  "rounded-md px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide",
                  filter === f
                    ? "bg-foreground text-background"
                    : "bg-secondary text-muted-foreground hover:text-foreground",
                )}
              >
                {f === "rental"
                  ? "Rentals"
                  : f === "inspection"
                    ? "Inspections"
                    : f === "roommate"
                      ? "Roommates"
                      : f}
              </button>
            ))}
          </div>
        </div>

        <ScrollArea className="min-h-0 flex-1">
          {filteredConversations.length === 0 ? (
            <p className="px-4 py-8 text-center text-sm text-muted-foreground">No matches</p>
          ) : (
            <ul>
              {filteredConversations.map((c) => {
                const o = users.find((u) => c.participantIds.includes(u.id) && u.id !== user.id);
                const last = messages
                  .filter((m) => m.conversationId === c.id)
                  .sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0];
                const isActive = c.id === active;
                const unread = isConversationUnread(c, user.id, messages);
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
                        <img
                          src={o?.avatar}
                          alt=""
                          className="size-9 rounded-full object-cover"
                        />
                        {unread ? (
                          <span className="absolute -right-0.5 -top-0.5 size-2 rounded-full bg-primary ring-2 ring-card" />
                        ) : null}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-baseline justify-between gap-2">
                          <span
                            className={cn(
                              "truncate text-[13px]",
                              unread ? "font-semibold" : "font-medium",
                            )}
                          >
                            {o?.displayName ?? c.participantNames?.[c.participantIds.find(id => id !== user.id) ?? ""] ?? "Chat participant"}
                          </span>
                          <span className="shrink-0 text-[10px] text-muted-foreground">
                            {relativeTime(c.updatedAt)}
                          </span>
                        </div>
                        <p className="truncate text-[10px] text-muted-foreground">
                          {contextLabel(c.context)}
                        </p>
                        <p
                          className={cn(
                            "mt-0.5 line-clamp-1 text-xs",
                            unread ? "text-foreground" : "text-muted-foreground",
                          )}
                        >
                          {last
                            ? `${last.senderId === user.id ? "You: " : ""}${last.body || (last.attachments?.[0]?.kind === "audio" ? "Voice note" : "Attachment")}`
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
                className="flex size-8 items-center justify-center rounded-lg hover:bg-secondary md:hidden"
                onClick={() => {
                  setMobileChat(false);
                  void navigate({ to: pathname.split("?")[0] || messagesBase, search: {} as Record<string, never> });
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
                <img
                  src={other?.avatar}
                  alt=""
                  className="size-9 shrink-0 rounded-full object-cover"
                />
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold">{other?.displayName ?? conv.participantNames?.[conv.participantIds.find(id => id !== user.id) ?? ""] ?? "Chat participant"}</p>
                  <p className="truncate text-[11px] text-muted-foreground">
                    {contextLabel(conv.context)}
                    {other?.role ? ` · ${other.role}` : ""}
                  </p>
                </div>
              </Link>
              <button
                type="button"
                className="flex size-9 shrink-0 items-center justify-center rounded-lg hover:bg-secondary lg:hidden"
                onClick={() => setDetailsOpen(true)}
                aria-label="Conversation details"
              >
                <Info className="size-4" />
              </button>
            </header>

            {conv.context === "rental" ? (
              <p className="shrink-0 border-b border-border bg-secondary/40 px-3 py-1.5 text-[11px] text-muted-foreground">
                Keep rental payments on Fanecto (5% platform fee).
              </p>
            ) : null}
            {conv.context === "inspection" && inspection && !inspection.paidAt ? (
              <p className="shrink-0 border-b border-border bg-secondary/40 px-3 py-1.5 text-[11px] text-muted-foreground">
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
                  <span className="block text-[10px] font-semibold text-muted-foreground">Pinned message · {participantName(conv.pinnedMessage.senderId)}</span>
                  <span className="block truncate text-xs">{conv.pinnedMessage.body}</span>
                </button>
                {canCompose && <Button type="button" variant="ghost" size="icon" className="size-8 shrink-0" title="Unpin message" aria-label="Unpin message" disabled={interactionBusy} onClick={() => void togglePin(conv.pinnedMessage!.id, false)}><PinOff className="size-4" /></Button>}
              </div>
            )}
            {syncError && <p role="status" className="shrink-0 px-3 py-1 text-xs text-destructive">Chat is reconnecting…</p>}
            <ScrollArea className="min-h-0 flex-1 px-3 py-3">
              <div className="mx-auto flex max-w-2xl flex-col gap-1.5">
                {thread.length === 0 ? (
                  <p className="py-12 text-center text-sm text-muted-foreground">
                    No messages yet. Say hello.
                  </p>
                ) : (
                  thread.map((m, i) => {
                    const mine = m.senderId === user.id;
                    const prev = thread[i - 1];
                    const showTime =
                      !prev ||
                      new Date(m.createdAt).getTime() - new Date(prev.createdAt).getTime() >
                        5 * 60 * 1000;
                    if (m.kind === "system") {
                      return (
                        <div key={m.id} className="flex justify-center py-1">
                          <span className="rounded-full bg-secondary/80 px-3 py-1 text-[11px] text-muted-foreground">
                            {m.body}
                          </span>
                        </div>
                      );
                    }
                    if (m.kind === "quote" && m.quoteId) {
                      return (
                        <div
                          key={m.id}
                          className={cn("flex flex-col", mine ? "items-end" : "items-start")}
                        >
                          {showTime ? (
                            <span className="mb-1 mt-2 text-[10px] text-muted-foreground">
                              {formatDateTime(m.createdAt)}
                            </span>
                          ) : null}
                          <InspectionQuoteCard quoteId={m.quoteId} mine={mine} />
                        </div>
                      );
                    }
                    return (
                      <div
                        key={m.id}
                        id={`chat-message-${m.id}`}
                        className={cn("flex flex-col", mine ? "items-end" : "items-start")}
                      >
                        {showTime ? (
                          <span className="mb-1 mt-2 text-[10px] text-muted-foreground">
                            {formatDateTime(m.createdAt)}
                          </span>
                        ) : null}
                        <div
                          className={cn(
                            "max-w-[min(85%,24rem)] space-y-2 rounded-2xl px-3 py-2 text-sm leading-relaxed",
                            mine
                              ? "rounded-br-md bg-primary text-primary-foreground"
                              : "rounded-bl-md bg-secondary text-foreground",
                            m.flagged && "ring-1 ring-destructive/40",
                          )}
                        >
                          {m.replyTo && <button type="button" onClick={() => jumpTo(m.replyTo!.id)} className={cn("block w-full min-w-0 rounded border-l-2 px-2 py-1 text-left text-xs", mine ? "border-primary-foreground/60 bg-primary-foreground/10" : "border-primary bg-background/50")}>
                            <span className="block font-semibold">{participantName(m.replyTo.senderId)}</span>
                            <span className="block truncate opacity-80">{m.replyTo.body}</span>
                          </button>}
                          {m.voiceUrl ? (
                            <VoiceBubble url={m.voiceUrl} duration={m.voiceDurationSec ?? 0} mine={mine} />
                          ) : null}
                          {m.attachments?.map((a) => (
                            <AttachmentBubble key={a.id} attachment={a} mine={mine} />
                          ))}
                          {m.body ? <p className="whitespace-pre-wrap break-words">{m.body}</p> : null}
                          {mine && (() => {
                            const peers = conv.participantIds.filter(id => id !== user.id);
                            const seen = peers.length > 0 && peers.every(id => Date.parse(conv.peerReads?.[id] ?? "") >= Date.parse(m.createdAt));
                            return <span className="flex justify-end" aria-label={seen ? "Read" : "Sent"} title={seen ? "Read" : "Sent"}>{seen ? <CheckCheck className="size-4 text-sky-300" /> : <Check className="size-4 opacity-75" />}</span>;
                          })()}
                        </div>
                        <div className="flex max-w-full items-center gap-1 text-muted-foreground">
                          {canCompose ? <>
                            <button type="button" aria-label={m.likedByMe ? "Remove like" : "Like message"} aria-pressed={Boolean(m.likedByMe)} title={m.likedByMe ? "Remove like" : "Like message"} disabled={interactionBusy} onClick={() => void toggleLike(m)} className={cn("flex h-8 min-w-8 items-center justify-center gap-1 rounded-md px-1 hover:bg-secondary", m.likedByMe && "text-primary")}>
                              <Heart className={cn("size-3.5", m.likedByMe && "fill-current")} />{Boolean(m.likeCount) && <span className="text-[11px]">{m.likeCount}</span>}
                            </button>
                            <button type="button" aria-label="Reply to message" title="Reply" onClick={() => startReply(m)} className="grid size-8 place-items-center rounded-md hover:bg-secondary"><Reply className="size-3.5" /></button>
                            <button type="button" aria-label={conv.pinnedMessage?.id === m.id ? "Unpin message" : "Pin message"} title={conv.pinnedMessage?.id === m.id ? "Unpin" : "Pin"} disabled={interactionBusy} onClick={() => void togglePin(m.id, conv.pinnedMessage?.id !== m.id)} className={cn("grid size-8 place-items-center rounded-md hover:bg-secondary", conv.pinnedMessage?.id === m.id && "text-primary")}><Pin className="size-3.5" /></button>
                          </> : Boolean(m.likeCount) && <span className="flex items-center gap-1 text-xs"><Heart className="size-3.5" />{m.likeCount}</span>}
                          {m.body && <button type="button" aria-label="Copy message text" title="Copy" onClick={() => void navigator.clipboard.writeText(m.body).then(() => toast.success("Message copied")).catch(() => toast.error("Could not copy message"))} className="grid size-8 place-items-center rounded-md hover:bg-secondary"><Copy className="size-3.5" /></button>}
                        </div>
                        {m.warning ? (
                          <p className="mt-0.5 max-w-[min(85%,24rem)] text-[10px] text-destructive">
                            {m.warning}
                          </p>
                        ) : null}
                      </div>
                    );
                  })
                )}
                <div ref={bottomRef} />
              </div>
            </ScrollArea>

            {!nearBottom && <button type="button" className="mx-auto my-1 rounded-full bg-secondary px-3 py-1 text-xs" onClick={() => {
              const viewport = bottomRef.current?.closest<HTMLElement>("[data-radix-scroll-area-viewport]");
              if (viewport) viewport.scrollTop = viewport.scrollHeight;
              nearBottomRef.current = true; setNearBottom(true);
            }}>Jump to latest</button>}
            {/* Composer */}
            <div className="shrink-0 border-t border-border bg-card px-3 py-2 pb-[max(0.5rem,env(safe-area-inset-bottom))]">
              {replyDraft && canCompose && (
                <div className="mb-2 flex items-center gap-2 rounded-lg border-l-2 border-primary bg-secondary/60 p-2">
                  <Reply className="size-4 shrink-0 text-primary" />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold">Replying to {participantName(replyDraft.senderId)}</p>
                    <p className="truncate text-xs text-muted-foreground">{replyDraft.body}</p>
                  </div>
                  <Button type="button" variant="ghost" size="icon" className="size-7" aria-label="Cancel reply" onClick={() => setReplyDraft(null)}><X className="size-4" /></Button>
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
                        onClick={() => removePending(a.id)}
                        aria-label="Remove attachment"
                      >
                        <X className="size-3.5" />
                      </button>
                    </li>
                  ))}
                </ul>
              ) : null}

              {recording ? (
                <div className="mb-2 flex items-center gap-3 rounded-lg bg-destructive/10 px-3 py-2 text-sm">
                  <span className="size-2 animate-pulse rounded-full bg-destructive" />
                  Recording {recordSecs}s
                  <Button type="button" size="sm" variant="outline" onClick={stopRecording}>
                    <Square className="mr-1 size-3" /> Stop
                  </Button>
                  <Button type="button" size="sm" variant="ghost" onClick={cancelVoice}>
                    Cancel
                  </Button>
                </div>
              ) : null}

              {voicePreview && !recording ? (
                <div className="mb-2 flex items-center gap-2 rounded-lg border border-border bg-secondary/40 px-2 py-1.5">
                  <VoiceBubble url={voicePreview.url} duration={voicePreview.duration} mine />
                  <Button type="button" size="sm" variant="ghost" onClick={cancelVoice}>
                    Discard
                  </Button>
                </div>
              ) : null}

              {fileError ? <p className="mb-1 text-xs text-destructive">{fileError}</p> : null}
              {voiceError ? <p className="mb-1 text-xs text-destructive">{voiceError}</p> : null}

              <form
                onSubmit={handleSend}
                className="flex items-end gap-1.5"
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  className="hidden"
                  multiple
                  accept="image/jpeg,image/png,image/gif,image/webp,.pdf,audio/mpeg,audio/mp4,audio/webm,audio/ogg,video/mp4,video/webm"
                  onChange={(e) => onPickFiles(e.target.files)}
                />
                <Button
                  type="button"
                  size="icon"
                  variant="ghost"
                  className="size-10 shrink-0"
                  disabled={!canCompose || sending || recording}
                  onClick={() => fileInputRef.current?.click()}
                  aria-label="Attach file"
                >
                  <Paperclip className="size-4" />
                </Button>
                <textarea
                  ref={composerRef}
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      handleSend();
                    }
                  }}
                  rows={1}
                  placeholder={canCompose ? "Write a message…" : "Messaging unavailable"}
                  disabled={!canCompose || sending}
                  aria-label="Write a message"
                  className="max-h-28 min-h-10 min-w-0 flex-1 resize-none rounded-xl border-0 bg-secondary/60 px-3 py-2.5 text-sm shadow-none outline-none focus-visible:ring-1 focus-visible:ring-ring"
                />
                <Button
                  type="button"
                  size="icon"
                  variant="ghost"
                  className="size-10 shrink-0"
                  disabled={!canCompose || sending || recording || Boolean(voicePreview)}
                  onClick={() => (recording ? stopRecording() : startRecording())}
                  aria-label={recording ? "Stop recording" : "Record voice note"}
                >
                  <Mic className={cn("size-4", recording && "text-destructive")} />
                </Button>
                <Button
                  type="submit"
                  size="icon"
                  className="size-10 shrink-0"
                  disabled={!canSend}
                  aria-label="Send"
                >
                  <Send className="size-4" />
                </Button>
              </form>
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
          <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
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
            chatDeepLink={chatDeepLink}
            acceptRoommate={acceptRoommate}
            declineRoommate={declineRoommate}
          />
        </ScrollArea>
      </aside>

      <Dialog open={Boolean(referenceMessage)} onOpenChange={open => !open && setReferenceMessage(null)}>
        <DialogContent className="max-w-md max-h-[80dvh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Original message</DialogTitle>
            <DialogDescription>{referenceMessage ? `${participantName(referenceMessage.senderId)} · ${formatDateTime(referenceMessage.createdAt)}` : ""}</DialogDescription>
          </DialogHeader>
          {referenceMessage && <div className="space-y-3 rounded-lg bg-secondary/60 p-3 text-sm">
            {referenceMessage.body && <p className="whitespace-pre-wrap break-words">{referenceMessage.body}</p>}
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
        <p className="text-[11px] text-muted-foreground">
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
                : "Student pays only after accepting. Totals use Fanecto's 20/80 helper. Transport split is provisional."}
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
                  : "Student pays only after accepting. Totals use Fanecto's 20/80 helper. Transport split is provisional."}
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
  chatDeepLink,
  acceptRoommate,
  declineRoommate,
  onNavigate,
}: {
  conv: ReturnType<typeof useFanecto.getState>["conversations"][0] | undefined;
  other: ReturnType<typeof useFanecto.getState>["users"][0] | null;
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
          <img src={other.avatar} alt="" className="size-10 rounded-full object-cover" />
          <div className="min-w-0">
            <p className="truncate text-sm font-medium">{other.displayName}</p>
            <p className="text-xs capitalize text-muted-foreground">{other.role}</p>
            <p className="text-[11px] text-primary">View profile</p>
          </div>
        </Link>
      ) : null}

      {conv.context === "rental" && property ? (
        <div className="overflow-hidden rounded-xl border border-border bg-card">
          {property.images[0] ? (
            <img src={property.images[0]} alt="" className="aspect-[16/10] w-full object-cover" />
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
          {userRole === "inspector" ? (
            <Button asChild size="sm" className="w-full">
              <Link
                to="/inspector/inspections/$id"
                params={{ id: inspection.id }}
                onClick={onNavigate}
              >
                Open inspection
              </Link>
            </Button>
          ) : (
            <Button asChild size="sm" variant="outline" className="w-full">
              <Link to="/inspections" search={{ id: inspection.id }} onClick={onNavigate}>
                Open inspection
              </Link>
            </Button>
          )}
        </div>
      ) : null}

      {conv.context === "roommate" ? (
        <div className="space-y-2 rounded-xl border border-border bg-card p-3">
          {roommateListing ? (
            <>
              {roommateListing.images?.[0] ? (
                <img
                  src={roommateListing.images[0]}
                  alt=""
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
        <p className="text-sm text-muted-foreground">No property linked to this conversation.</p>
      ) : null}
      {conv.context === "inspection" && !inspection ? (
        <p className="text-sm text-muted-foreground">No inspection linked.</p>
      ) : null}
    </div>
  );
}

function AttachmentBubble({
  attachment,
  mine,
}: {
  attachment: ChatAttachment;
  mine: boolean;
}) {
  const [url, setUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  async function openAttachment() {
    if (!attachment.messageId || !attachment.conversationId || attachment.attachmentIndex === undefined) return;
    setLoading(true);
    try {
      const result = await messaging.attachmentUrl(attachment.conversationId, attachment.messageId, attachment.attachmentIndex);
      setUrl(result.url);
    } catch {
      toast.error("Could not open attachment. Try again.");
    } finally { setLoading(false); }
  }
  if (attachment.messageId) return (
    <div className="space-y-2 min-w-0 text-xs">
      <p className="break-all">{attachment.name} · {formatBytes(attachment.size)}</p>
      {url && attachment.kind === "audio" ? <audio controls src={url} className="max-w-full w-56" onError={() => setUrl(null)} /> : null}
      {url && attachment.kind === "image" ? <img src={url} alt={attachment.name} className="max-h-40 rounded-lg object-contain" onError={() => setUrl(null)} /> : null}
      {url && attachment.kind !== "audio" && attachment.kind !== "image" ? <a href={url} target="_blank" rel="noopener noreferrer" className="underline">Open file</a> : null}
      <button type="button" disabled={loading} className="underline" onClick={() => void openAttachment()}>
        {loading ? "Loading…" : url ? "Refresh link" : attachment.kind === "audio" ? "Load voice note" : "Open attachment"}
      </button>
    </div>
  );
  return (
    <div className={cn("flex items-center gap-2 text-xs", mine ? "text-primary-foreground/90" : "")}>
      {attachment.kind === "image" && attachment.previewUrl ? (
        <img
          src={attachment.previewUrl}
          alt={attachment.name}
          className="max-h-40 max-w-full rounded-lg object-cover"
        />
      ) : (
        <>
          {attachment.kind === "image" ? (
            <ImageIcon className="size-4 shrink-0" />
          ) : (
            <FileText className="size-4 shrink-0" />
          )}
          <span className="truncate">
            {attachment.name} · {formatBytes(attachment.size)}
          </span>
          {attachment.previewUrl ? (
            <a
              href={attachment.previewUrl}
              download={attachment.name}
              className="underline opacity-80"
              onClick={(e) => e.stopPropagation()}
            >
              Open
            </a>
          ) : null}
        </>
      )}
    </div>
  );
}

function VoiceBubble({
  url,
  duration,
  mine,
}: {
  url: string;
  duration: number;
  mine?: boolean;
}) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);

  return (
    <div className="flex min-w-[10rem] items-center gap-2">
      <button
        type="button"
        className={cn(
          "flex size-8 items-center justify-center rounded-full",
          mine ? "bg-primary-foreground/20" : "bg-background/80",
        )}
        onClick={() => {
          const a = audioRef.current;
          if (!a) return;
          if (a.paused) {
            void a.play().then(() => setPlaying(true)).catch(() => toast.error("Audio could not be played."));
          } else {
            a.pause();
            setPlaying(false);
          }
        }}
        aria-label={playing ? "Pause" : "Play"}
      >
        {playing ? <Pause className="size-3.5" /> : <Play className="size-3.5" />}
      </button>
      <span className="text-xs tabular-nums opacity-80">{duration}s</span>
      <audio
        ref={audioRef}
        src={url}
        preload="metadata"
        onEnded={() => setPlaying(false)}
        className="hidden"
      />
    </div>
  );
}
