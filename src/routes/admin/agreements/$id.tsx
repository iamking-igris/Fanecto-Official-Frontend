import { createFileRoute } from "@tanstack/react-router";
import { AgreementDetail } from "@/components/fanecto/agreement-view";
import { AdminPageHeader } from "@/components/fanecto/admin/chrome";
import { RoleGate } from "@/components/layout/role-gate";

export const Route = createFileRoute("/admin/agreements/$id")({
  component: function Comp() {
    const { id } = Route.useParams();
    return (
      <RoleGate allow={["admin"]}>
        <div className="mx-auto min-w-0 max-w-7xl space-y-6">
          <AdminPageHeader
            title="Agreement"
            description="Review landlord and agent terms."
            backTo="/admin/agreements"
            backLabel="Agreements"
            crumbs={[
              { label: "Control Centre", to: "/admin" },
              { label: "Agreements", to: "/admin/agreements" },
              { label: "Detail" },
            ]}
          />
          <AgreementDetail id={id} role="admin" />
        </div>
      </RoleGate>
    );
  },
});
