import { Suspense } from "react";
import { DonationRequestDetail } from "@/components/donation-request-detail";
import { LoadingState, PageIntro } from "@/components/feature-state";

export const metadata = {
  title: "Donation request | Lifeline",
};

type DonationRequestPageProps = { params: Promise<{ id: string }> };

async function RequestDetails({ params }: DonationRequestPageProps) {
  const { id } = await params;
  return <DonationRequestDetail requestId={id} />;
}

export default function DonationRequestPage({ params }: DonationRequestPageProps) {
  return (
    <main id="main-content" className="mx-auto min-h-[65vh] w-full max-w-7xl px-5 py-12 sm:px-8 sm:py-16">
      <PageIntro
        eyebrow="Request details"
        title="A community member needs support"
        description="Review the available information and confirm all details with the healthcare provider."
      />
      <Suspense fallback={<LoadingState label="Loading request details..." />}>
        <RequestDetails params={params} />
      </Suspense>
    </main>
  );
}
