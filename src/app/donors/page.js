import { PageIntro } from "@/components/feature-state";
import { DonorSearch } from "@/components/donor-search";

export const metadata = {
  title: "Find donors | Lifeline",
  description: "Search for registered blood donors by blood group and location.",
};

export default function DonorsPage() {
  return (
    <main id="main-content" className="mx-auto min-h-[65vh] w-full max-w-7xl px-5 py-12 sm:px-8 sm:py-16">
      <PageIntro
        eyebrow="Find support nearby"
        title="Find blood donors"
        description="Search by blood group and location. Please verify a donor's availability directly before making plans."
      />
      <DonorSearch />
    </main>
  );
}
