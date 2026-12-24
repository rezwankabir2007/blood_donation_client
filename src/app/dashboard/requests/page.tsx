import { RequestCollection } from "@/components/request-collection";
import { ProtectedWorkspace } from "@/components/private-workspace";

export const metadata = {
  title: "All donation requests | Lifeline",
};

export default function AllRequestsPage() {
  return (
    <ProtectedWorkspace
      title="All donation requests"
      description="Review all community requests. Volunteers can update request status only."
      requiredRoles={["volunteer", "admin"]}
    >
      <RequestCollection endpoint="/donation-requests/coordination" manageable />
    </ProtectedWorkspace>
  );
}
