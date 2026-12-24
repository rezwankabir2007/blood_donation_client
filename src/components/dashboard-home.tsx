"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { DashboardOverview } from "@/components/dashboard-data";
import { FeatureUnavailable, LoadingState } from "@/components/feature-state";
import { authClient } from "@/lib/auth-client";
import { parseUserRole } from "@/lib/types";

// The overview stats endpoint is admin-only, so every other role is sent to
// its own dashboard instead of receiving a 403 error card.
const roleHome: Record<string, string> = {
  donor: "/dashboard/donor",
  volunteer: "/dashboard/volunteer",
};

export function DashboardHome() {
  const router = useRouter();
  const { data: session } = authClient.useSession();
  const role = parseUserRole(session?.user?.role);
  const home = role ? roleHome[role] : undefined;

  useEffect(() => {
    if (home) router.replace(home);
  }, [home, router]);

  if (home) {
    return <LoadingState label="Taking you to your dashboard..." />;
  }

  if (role === "admin") {
    return <DashboardOverview />;
  }

  return (
    <FeatureUnavailable
      name="Dashboard overview"
      title="Your dashboard is not available yet"
      detail="Your account does not have a recognized dashboard role. Use the workspace links to open your profile or funding pages, or contact an administrator."
    />
  );
}
