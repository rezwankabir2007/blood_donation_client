"use client";

import type { ReactNode } from "react";
import { Suspense } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowUpRight,
  ClipboardList,
  Heart,
  LayoutDashboard,
  Mail,
  Shield,
  UsersRound,
  WalletCards,
  type LucideIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  ErrorState,
  FeatureUnavailable,
  LoadingState,
  PageIntro,
} from "@/components/feature-state";
import { authClient } from "@/lib/auth-client";
import { parseUserRole, type UserRole } from "@/lib/types";

type WorkspaceNavigationRole = UserRole | "guest";
interface NavigationLink {
  href: string;
  label: string;
  icon: LucideIcon;
}

const navigation: Record<WorkspaceNavigationRole, NavigationLink[]> = {
  donor: [
    { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
    { href: "/dashboard/donor", label: "Donor dashboard", icon: Heart },
    { href: "/dashboard/my-requests", label: "My requests", icon: ClipboardList },
    { href: "/funding", label: "Funding", icon: WalletCards },
    { href: "/profile", label: "Profile", icon: UsersRound },
  ],
  volunteer: [
    { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
    { href: "/dashboard/volunteer", label: "Volunteer dashboard", icon: Heart },
    { href: "/dashboard/requests", label: "All requests", icon: ClipboardList },
    { href: "/profile", label: "Profile", icon: UsersRound },
  ],
  admin: [
    { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
    { href: "/dashboard/admin", label: "Admin dashboard", icon: Shield },
    { href: "/dashboard/requests", label: "All requests", icon: ClipboardList },
    { href: "/dashboard/users", label: "All users", icon: UsersRound },
    { href: "/dashboard/contact-messages", label: "Contact messages", icon: Mail },
    { href: "/funding", label: "Funding", icon: WalletCards },
  ],
  guest: [
    { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
    { href: "/funding", label: "Funding", icon: WalletCards },
    { href: "/profile", label: "Profile", icon: UsersRound },
  ],
};

function WorkspaceNavigation({
  role,
}: {
  role: WorkspaceNavigationRole;
}) {
  const pathname = usePathname();
  const links = navigation[role];

  return (
    <nav aria-label="Workspace navigation" className="flex gap-1 overflow-x-auto lg:flex-col">
      {links.map(({ href, label, icon: Icon }) => {
        const active = pathname === href;
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={`inline-flex shrink-0 items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold transition-colors ${
              active
                ? "bg-secondary text-primary"
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            }`}
          >
            <Icon className="size-4" aria-hidden="true" />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}

export function ProtectedWorkspace({
  title,
  eyebrow = "Your workspace",
  description,
  requiredRoles,
  children,
}: {
  title: string;
  eyebrow?: string;
  description?: string;
  requiredRoles?: UserRole[];
  children: ReactNode;
}) {
  const { data: session, isPending, error } = authClient.useSession();
  const router = useRouter();
  const user = session?.user;

  if (isPending) {
    return (
      <main id="main-content" className="mx-auto min-h-[65vh] max-w-7xl px-5 py-12 sm:px-8">
        <LoadingState label="Checking your account..." />
      </main>
    );
  }

  if (error) {
    return (
      <main id="main-content" className="mx-auto min-h-[65vh] max-w-7xl px-5 py-12 sm:px-8">
        <ErrorState
          title="Your session could not be verified"
          message="Check that the API is available, then reload this page."
        />
      </main>
    );
  }

  if (!user) {
    return (
      <main id="main-content" className="mx-auto grid min-h-[65vh] max-w-7xl place-items-center px-5 py-12 sm:px-8">
        <div className="w-full max-w-lg rounded-2xl border border-border bg-card p-7 text-center sm:p-9">
          <span className="mx-auto grid size-12 place-items-center rounded-xl bg-secondary text-primary">
            <Shield className="size-5" aria-hidden="true" />
          </span>
          <h1 className="mt-4 text-2xl font-semibold">Sign in to continue</h1>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            This area is available to signed-in Lifeline members.
          </p>
          <Button
            type="button"
            className="mt-6"
            onClick={() => {
              const callbackURL = `${window.location.pathname}${window.location.search}${window.location.hash}`;
              router.push(`/login?callbackURL=${encodeURIComponent(callbackURL)}`);
            }}
          >
            Sign in <ArrowUpRight aria-hidden="true" />
          </Button>
        </div>
      </main>
    );
  }

  const role = parseUserRole(user.role);
  const hasRequiredRole =
    !requiredRoles || (role !== undefined && requiredRoles.includes(role));

  return (
    <main id="main-content" className="mx-auto min-h-[68vh] w-full max-w-7xl px-5 py-9 sm:px-8 sm:py-12">
      <div className="grid gap-7 lg:grid-cols-[230px_minmax(0,1fr)] lg:gap-10">
        <aside className="h-fit rounded-xl border border-border bg-card p-3 lg:sticky lg:top-24">
          <div className="hidden border-b border-border px-3 pb-4 pt-2 lg:block">
            <p className="text-[0.68rem] font-bold uppercase tracking-[0.14em] text-muted-foreground">
              Workspace
            </p>
            <p className="mt-2 truncate text-sm font-semibold">
              {user.name || user.email}
            </p>
          </div>
          <div className="lg:pt-3">
            <Suspense fallback={<div className="h-10 rounded-lg bg-muted" />}>
              <WorkspaceNavigation role={role || "guest"} />
            </Suspense>
          </div>
        </aside>

        <div className="min-w-0">
          <PageIntro eyebrow={eyebrow} title={title} description={description} />
          {requiredRoles && !hasRequiredRole ? (
            <FeatureUnavailable
              name="Role-restricted workspace"
              title={
                role
                  ? "This workspace is not available for your role"
                  : "Your account role is unavailable"
              }
              detail={
                role
                  ? `This page is for ${requiredRoles.join(" or ")} accounts. Contact an administrator if you believe you need access.`
                  : "Your session does not include a recognized role. Contact an administrator; access is enforced by the server."
              }
            />
          ) : (
            children
          )}
        </div>
      </div>
    </main>
  );
}
