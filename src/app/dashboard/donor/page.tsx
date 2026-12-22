import { DonorDashboardContent } from "@/components/dashboard-data";
import { ProtectedWorkspace } from "@/components/private-workspace";

export const metadata = {
  title: "Donor dashboard | Lifeline",
};

export default function DonorDashboardPage() {
  return (
    <ProtectedWorkspace
      title="Donor dashboard"
      description="Keep up with the requests and activity associated with your donor account."
      requiredRoles={["donor"]}
    >
      <DonorDashboardContent />
    </ProtectedWorkspace>
  );
}
