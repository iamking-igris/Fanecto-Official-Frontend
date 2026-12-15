import { createFileRoute } from "@tanstack/react-router";
import { ListingEditor } from "@/components/fanecto/listing-editor";
import { RoleGate } from "@/components/layout/role-gate";

export const Route = createFileRoute("/landlord/properties/$id")({ component: Page });

function Page() {
  const { id } = Route.useParams();
  return (
    <RoleGate allow={["landlord"]}>
      <ListingEditor propertyId={id} />
    </RoleGate>
  );
}
