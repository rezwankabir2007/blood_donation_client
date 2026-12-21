import { DonationRequestForm } from "@/components/donation-request-form";
import { ProtectedWorkspace } from "@/components/private-workspace";

export const metadata = {
  title: "Create a donation request | Lifeline",
};

export default function NewRequestPage() {
  return (
    <ProtectedWorkspace
      title="Create a donation request"
      description="Share the details needed for potential donors to understand the request."
      requiredRoles={["donor"]}
    >
      <DonationRequestForm />
    </ProtectedWorkspace>
  );
}
