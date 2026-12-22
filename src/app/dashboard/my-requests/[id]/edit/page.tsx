import { Suspense } from "react";
import { DonationRequestForm } from "@/components/donation-request-form";
import { ProtectedWorkspace } from "@/components/private-workspace";
import { LoadingState } from "@/components/feature-state";

export const metadata = {
  title: "Edit donation request | Lifeline",
};

type EditRequestPageProps = { params: Promise<{ id: string }> };

async function EditRequestContent({ params }: EditRequestPageProps) {
  const { id } = await params;
  return (
    <DonationRequestForm requestId={id} />
  );
}

export default function EditRequestPage({ params }: EditRequestPageProps) {
  return (
    <ProtectedWorkspace
      title="Edit donation request"
      description="Update the details of your donation request."
      requiredRoles={["donor"]}
    >
      <Suspense fallback={<LoadingState label="Loading request editor..." />}>
        <EditRequestContent params={params} />
      </Suspense>
    </ProtectedWorkspace>
  );
}
