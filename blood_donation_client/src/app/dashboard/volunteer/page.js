import { FeatureNotice } from "@/components/feature-state";
import { RequestCollection } from "@/components/request-collection";
import { ProtectedWorkspace } from "@/components/private-workspace";

export const metadata = {
  title: "Volunteer dashboard | Lifeline",
};

export default function VolunteerDashboardPage() {
  return (
    <ProtectedWorkspace
      title="Volunteer dashboard"
      description="Review community requests and coordinate support with care."
      requiredRoles={["volunteer"]}
    >
      <div className="space-y-6">
        <FeatureNotice title="Request management is not connected">
          The API does not provide volunteer statistics, filters, status updates,
          or request-management permissions yet.
        </FeatureNotice>
        <RequestCollection endpoint="/donation-requests?status=pending" />
      </div>
    </ProtectedWorkspace>
  );
}
