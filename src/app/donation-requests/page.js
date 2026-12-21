import { PageIntro } from "@/components/feature-state";
import { RequestCollection } from "@/components/request-collection";

export const metadata = {
  title: "Donation requests | Lifeline",
  description: "Explore current blood donation requests in your community.",
};

export default function DonationRequestsPage() {
  return (
    <main id="main-content" className="mx-auto min-h-[65vh] w-full max-w-7xl px-5 py-12 sm:px-8 sm:py-16">
      <PageIntro
        eyebrow="Community requests"
        title="Donation requests"
        description="Find current requests and the information you need to decide whether you can help."
      />
      <RequestCollection endpoint="/donation-requests?status=pending" />
    </main>
  );
}
