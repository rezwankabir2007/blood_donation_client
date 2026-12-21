import { DashboardOverview } from "@/components/dashboard-data";
import { FeatureNotice } from "@/components/feature-state";
import { ProtectedWorkspace } from "@/components/private-workspace";

export const metadata = {
  title: "Admin dashboard | Lifeline",
};

export default function AdminDashboardPage() {
  return (
    <ProtectedWorkspace
      title="Administration"
      description="Review platform activity and manage the Lifeline community."
      requiredRoles={["admin"]}
    >
      <div className="space-y-6">
        <FeatureNotice title="Administrative controls are not implemented">
          The backend has no admin role enforcement, user moderation, funding
          management, or donation-request management API.
        </FeatureNotice>
        <DashboardOverview />
      </div>
    </ProtectedWorkspace>
  );
}
