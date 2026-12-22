import { DashboardOverview } from "@/components/dashboard-data";
import { ProtectedWorkspace } from "@/components/private-workspace";

export const metadata = {
  title: "Dashboard | Lifeline",
};

export default function DashboardPage() {
  return (
    <ProtectedWorkspace
      title="Your dashboard"
      description="A clear view of your Lifeline account and community activity."
    >
      <DashboardOverview />
    </ProtectedWorkspace>
  );
}
