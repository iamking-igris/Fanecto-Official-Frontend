import { useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { getUserProfile } from "@/api/services/admin";
import { FanectoVerifiedBadge } from "@/components/fanecto/badges";
import {
  BanUserDialog,
  DeleteUserDialog,
  EditUserDialog,
  MessageUserDialog,
  RestoreUserDialog,
  SuspendUserDialog,
} from "@/components/fanecto/admin-moderation";
import { PersonChip } from "@/components/fanecto/admin-record-card";
import {
  AdminCard,
  AdminEmpty,
  AdminError,
  AdminPageHeader,
  AdminSkeleton,
} from "@/components/fanecto/admin/chrome";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  formatAdminDateTime,
  humanizeAction,
  humanizeRole,
  humanizeStatus,
  personInitials,
} from "@/lib/fanecto/admin-display";
import { formatAdminMoney } from "@/lib/fanecto/admin-format";
import { selfActionGuard } from "@/lib/fanecto/admin-guards";
import { ADMIN_ROUTES, adminMessagesHref, adminUserHref } from "@/lib/fanecto/admin-links";
import { useAdminQuery } from "@/lib/fanecto/use-admin-query";
import { useCurrentFanectoUser } from "@/lib/fanecto/store";

export function AdminUserProfilePage({ userId }: { userId: string }) {
  const query = useAdminQuery(() => getUserProfile(userId), [userId]);
  const actor = useCurrentFanectoUser();
  const navigate = useNavigate();
  const [dialog, setDialog] = useState<
    "message" | "edit" | "suspend" | "ban" | "restore" | "delete" | null
  >(null);
  const data = query.data;
  const user = data?.user;
  const target = user
    ? { id: user.id, name: user.name, email: user.email, role: user.role }
    : null;
  const self = Boolean(actor?.id && user?.id && actor.id === user.id);
  const selfReason = target
    ? selfActionGuard({ actorId: actor?.id, targetId: target.id, action: "delete" })
    : null;

  return (
    <div className="mx-auto min-w-0 max-w-7xl space-y-6">
      <AdminPageHeader
        title={user?.name || "User profile"}
        description="Account, activity and moderation for this person."
        backTo={ADMIN_ROUTES.users}
        backLabel="User Management"
        crumbs={[
          { label: "Control Centre", to: "/admin" },
          { label: "User Management", to: ADMIN_ROUTES.users },
          { label: user?.name || "Profile" },
        ]}
        onRefresh={query.refresh}
        refreshing={query.loading}
      />
      {query.loading && !data ? <AdminSkeleton /> : null}
      {query.error && !data ? (
        <AdminError message={query.error} onRetry={query.refresh} />
      ) : null}
      {data && user && target ? (
        <>
          <AdminCard className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <Avatar className="size-16">
              {user.avatarUrl ? <AvatarImage src={user.avatarUrl} alt="" /> : null}
              <AvatarFallback>{personInitials(user.name)}</AvatarFallback>
            </Avatar>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-2xl font-semibold">{user.name}</h2>
                <FanectoVerifiedBadge
                  user={{ role: user.role, fanectoVerified: user.fanectoVerified }}
                  compact
                />
              </div>
              <p className="text-sm text-ops-foreground/65">
                {humanizeRole(user.role)} · {user.email}
                {user.phone ? ` · ${user.phone}` : ""}
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                <Badge>{humanizeStatus(user.accountStatus)}</Badge>
                <Badge variant="outline">{humanizeStatus(user.verificationStatus)}</Badge>
                {user.fanectoVerified ? <Badge variant="verified">Fanecto Verified</Badge> : null}
              </div>
              {user.statusReason ? (
                <p className="mt-2 text-sm text-ops-foreground/60">{user.statusReason}</p>
              ) : null}
            </div>
          </AdminCard>

          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {[
              ["Listings", data.stats.listings],
              ["Inspections", data.stats.inspections],
              ["Payments", data.stats.paymentsMade],
              ["Amount paid", formatAdminMoney(data.stats.amountPaid)],
              ["Earnings", formatAdminMoney(data.stats.earnings)],
              ["Reviews", data.stats.reviewsReceived],
              ["Avg rating", data.stats.avgRating.toFixed(1)],
              ["Support tickets", data.stats.supportTickets],
            ].map(([label, value]) => (
              <AdminCard key={String(label)}>
                <p className="text-sm text-ops-foreground/65">{label}</p>
                <strong className="mt-1 block text-xl tabular-nums">{value}</strong>
              </AdminCard>
            ))}
          </div>

          <AdminCard className="space-y-3">
            <div className="flex flex-wrap gap-2">
              <Button onClick={() => setDialog("message")}>Message user</Button>
              <Button variant="outline" onClick={() => setDialog("edit")}>
                Edit
              </Button>
              <Button
                variant="outline"
                disabled={self}
                onClick={() => setDialog("suspend")}
              >
                Suspend
              </Button>
              {user.accountStatus === "active" ? (
                <Button variant="outline" disabled={self} onClick={() => setDialog("ban")}>
                  Ban
                </Button>
              ) : (
                <Button variant="outline" disabled={self} onClick={() => setDialog("restore")}>
                  Restore
                </Button>
              )}
              <Button variant="destructive" disabled={self} onClick={() => setDialog("delete")}>
                Delete permanently
              </Button>
              {data.adminConversationId ? (
                <Button asChild variant="outline">
                  <Link to={adminMessagesHref(data.adminConversationId) as never}>
                    Open conversation
                  </Link>
                </Button>
              ) : null}
            </div>
            {self && selfReason && !selfReason.allowed ? (
              <p className="text-sm text-ops-foreground/60">{selfReason.reason}</p>
            ) : null}
          </AdminCard>

          <Tabs defaultValue="listings">
            <TabsList className="flex h-auto w-full flex-wrap justify-start bg-ops-foreground/10">
              {["listings", "inspections", "payments", "reviews", "support", "audit"].map(
                (tab) => (
                  <TabsTrigger key={tab} value={tab} className="capitalize">
                    {tab}
                  </TabsTrigger>
                ),
              )}
            </TabsList>
            <TabsContent value="listings" className="mt-4 space-y-2">
              {data.listings.length ? (
                data.listings.map((row) => (
                  <AdminCard key={row.id}>
                    <p className="font-medium">{row.title}</p>
                    <p className="text-sm text-ops-foreground/60">
                      {humanizeStatus(row.status)} · {formatAdminDateTime(row.createdAt)}
                    </p>
                  </AdminCard>
                ))
              ) : (
                <AdminEmpty title="No listings" body="This account has not published a listing." />
              )}
            </TabsContent>
            <TabsContent value="inspections" className="mt-4 space-y-2">
              {data.inspections.length ? (
                data.inspections.map((row) => (
                  <AdminCard key={row.id}>
                    <p className="font-medium">{row.propertyTitle}</p>
                    <p className="text-sm text-ops-foreground/60">
                      {humanizeStatus(row.status)} · {formatAdminDateTime(row.scheduledAt)}
                    </p>
                  </AdminCard>
                ))
              ) : (
                <AdminEmpty title="No inspections" body="No inspection records for this user." />
              )}
            </TabsContent>
            <TabsContent value="payments" className="mt-4 space-y-2">
              {data.payments.length ? (
                data.payments.map((row) => (
                  <AdminCard key={row.id}>
                    <p className="font-medium">{formatAdminMoney(row.amount)}</p>
                    <p className="text-sm text-ops-foreground/60">
                      {humanizeStatus(row.kind)} · {humanizeStatus(row.status)} ·{" "}
                      {formatAdminDateTime(row.createdAt)}
                    </p>
                  </AdminCard>
                ))
              ) : (
                <AdminEmpty title="No payments" body="No payment records for this user." />
              )}
            </TabsContent>
            <TabsContent value="reviews" className="mt-4 space-y-2">
              {data.reviews.length ? (
                data.reviews.map((row) => (
                  <AdminCard key={row.id}>
                    <p className="font-medium">{row.rating.toFixed(1)} stars</p>
                    <p className="text-sm">{row.comment || "No comment"}</p>
                    {row.author && adminUserHref(row.author.id) ? (
                      <Link to={adminUserHref(row.author.id) as never} className="mt-2 block">
                        <PersonChip
                          person={{
                            id: row.author.id,
                            name: row.author.name,
                            email: null,
                            role: row.author.role,
                            avatar_url: null,
                          }}
                          label="Author"
                        />
                      </Link>
                    ) : null}
                  </AdminCard>
                ))
              ) : (
                <AdminEmpty title="No reviews" body="No reviews received yet." />
              )}
            </TabsContent>
            <TabsContent value="support" className="mt-4 space-y-2">
              {data.supportTickets.length ? (
                data.supportTickets.map((row) => (
                  <AdminCard key={row.id}>
                    <p className="font-medium">{row.subject}</p>
                    <p className="text-sm text-ops-foreground/60">
                      {humanizeStatus(row.status)} · {row.category}
                    </p>
                    <Button asChild size="sm" variant="outline" className="mt-2">
                      <Link to={`/admin/support?ticket=${row.id}` as never}>Open ticket</Link>
                    </Button>
                  </AdminCard>
                ))
              ) : (
                <AdminEmpty title="No support tickets" body="This user has not filed a ticket." />
              )}
            </TabsContent>
            <TabsContent value="audit" className="mt-4 space-y-2">
              {data.audit.length ? (
                data.audit.map((row) => (
                  <AdminCard key={row.id}>
                    <p className="font-medium">{humanizeAction(row.action)}</p>
                    <p className="text-sm text-ops-foreground/60">
                      {row.actor?.name || "System"} · {formatAdminDateTime(row.createdAt)}
                    </p>
                    {row.reason ? <p className="text-sm">{row.reason}</p> : null}
                  </AdminCard>
                ))
              ) : (
                <AdminEmpty title="No audit history" body="Admin actions on this account will appear here." />
              )}
            </TabsContent>
          </Tabs>

          <MessageUserDialog
            target={target}
            open={dialog === "message"}
            onOpenChange={(open) => !open && setDialog(null)}
            onSent={(conversationId) => {
              void navigate({
                to: "/admin/messages",
                search: { c: conversationId } as never,
              });
            }}
          />
          <EditUserDialog
            target={target}
            initial={{
              name: user.name,
              role: user.role,
              verificationStatus: user.verificationStatus,
              fanectoVerified: user.fanectoVerified,
            }}
            open={dialog === "edit"}
            onOpenChange={(open) => !open && setDialog(null)}
            onDone={query.refresh}
          />
          <SuspendUserDialog
            target={target}
            open={dialog === "suspend"}
            onOpenChange={(open) => !open && setDialog(null)}
            onDone={query.refresh}
          />
          <BanUserDialog
            target={target}
            open={dialog === "ban"}
            onOpenChange={(open) => !open && setDialog(null)}
            onDone={query.refresh}
          />
          <RestoreUserDialog
            target={target}
            open={dialog === "restore"}
            onOpenChange={(open) => !open && setDialog(null)}
            onDone={query.refresh}
          />
          <DeleteUserDialog
            target={target}
            open={dialog === "delete"}
            onOpenChange={(open) => !open && setDialog(null)}
            onDeleted={() => {
              void navigate({ to: "/admin/users" });
            }}
          />
        </>
      ) : null}
    </div>
  );
}
