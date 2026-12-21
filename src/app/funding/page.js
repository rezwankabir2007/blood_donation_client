import { FundingWorkspace } from "@/components/funding-workspace";
import { ProtectedWorkspace } from "@/components/private-workspace";

export const metadata = {
  title: "Funding | Lifeline",
  description: "Support the Lifeline community.",
};

export default function FundingPage() {
  return (
    <ProtectedWorkspace
      title="Funding"
      description="Support community-led blood donation work with transparent, verified contributions."
    >
      <FundingWorkspace />
    </ProtectedWorkspace>
  );
}
