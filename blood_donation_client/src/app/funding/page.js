import { FeatureUnavailable } from "@/components/feature-state";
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
      <FeatureUnavailable
        name="Funding and payments"
        detail="Funding records, payment validation, and SSLCommerz are not implemented. No payment can be initiated from this page."
      />
    </ProtectedWorkspace>
  );
}
