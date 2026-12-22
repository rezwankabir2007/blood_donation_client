import type { UserRole } from "./types";

const dashboardPaths = {
  admin: "/dashboard/admin",
  donor: "/dashboard/donor",
  volunteer: "/dashboard/volunteer",
} satisfies Record<UserRole, string>;

const authPaths = new Set(["/login", "/register"]);

function canAccessDashboard(role: UserRole | undefined, pathname: string): boolean {
  if (pathname === "/dashboard") return true;
  if (role === "admin") return pathname.startsWith("/dashboard/");
  if (role === "donor") {
    return (
      pathname === "/dashboard/donor" ||
      pathname === "/dashboard/my-requests" ||
      pathname.startsWith("/dashboard/my-requests/")
    );
  }
  if (role === "volunteer") {
    return (
      pathname === "/dashboard/volunteer" ||
      pathname === "/dashboard/requests"
    );
  }
  return false;
}

export function getRoleDashboardPath(role: UserRole | undefined): string {
  return role ? dashboardPaths[role] : "/dashboard";
}

export function getPostAuthDestination(
  callbackURL: string | null,
  role: UserRole | undefined,
  origin = "https://lifeline.invalid",
) {
  const fallback = getRoleDashboardPath(role);
  if (
    typeof callbackURL !== "string" ||
    callbackURL.includes("\\")
  ) {
    return fallback;
  }

  try {
    const base = new URL(origin);
    const target = new URL(callbackURL, base);
    if (
      target.origin !== base.origin ||
      (callbackURL.startsWith("//")) ||
      (!callbackURL.startsWith("/") && !/^[a-z][a-z\d+.-]*:/i.test(callbackURL)) ||
      authPaths.has(target.pathname) ||
      (target.pathname.startsWith("/dashboard") &&
        !canAccessDashboard(role, target.pathname))
    ) {
      return fallback;
    }

    return `${target.pathname}${target.search}${target.hash}`;
  } catch {
    return fallback;
  }
}
