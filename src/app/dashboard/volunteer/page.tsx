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
        <FeatureNotice title="Volunteer request tools">
          Volunteer accounts can review their assigned requests and update
          permitted statuses. Admin-only user management remains restricted.
        </FeatureNotice>
        <RequestCollection endpoint="/donation-requests/coordination" manageable />
      </div>
    </ProtectedWorkspace>
  );
}
