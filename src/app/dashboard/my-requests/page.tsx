import Link from "next/link";
import { Button } from "@/components/ui/button";
import { RequestCollection } from "@/components/request-collection";
import { ProtectedWorkspace } from "@/components/private-workspace";

export const metadata = {
  title: "My donation requests | Lifeline",
};

export default function MyRequestsPage() {
  return (
    <ProtectedWorkspace
      title="My donation requests"
      description="Review the requests associated with your account."
      requiredRoles={["donor"]}
    >
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">
          Request information is loaded from your account when the service is available.
        </p>
        <Button asChild>
          <Link href="/dashboard/my-requests/new">Create a request</Link>
        </Button>
      </div>
      <RequestCollection endpoint="/donation-requests/my" ownerActions />
    </ProtectedWorkspace>
  );
}
