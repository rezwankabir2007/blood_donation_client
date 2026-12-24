"use client";

import { useState, useSyncExternalStore } from "react";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowUpRight,
  Heart,
  LogOut,
  Menu,
  X,
} from "lucide-react";
import { toast } from "react-toastify";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";
import { authClient } from "@/lib/auth-client";

const publicLinks = [
  { href: "/", label: "Home" },
  { href: "/donation-requests", label: "Donation requests" },
  { href: "/donors", label: "Find donors" },
  { href: "/#how-it-works", label: "How it works" },
  { href: "/#our-values", label: "Our values" },
];

function subscribeToHydration() {
  return () => {};
}

function getClientHydrationSnapshot() {
  return true;
}

function getServerHydrationSnapshot() {
  return false;
}

export function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false);
  const pathname = usePathname();
  const isHydrated = useSyncExternalStore(
    subscribeToHydration,
    getClientHydrationSnapshot,
    getServerHydrationSnapshot,
  );
  const activePathname = isHydrated ? pathname : null;
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const user = session?.user;

  async function handleSignOut() {
    try {
      const result = await authClient.signOut();
      if (result.error) {
        toast.error(result.error.message || "Unable to sign out.");
        return;
      }

      setMenuOpen(false);
      toast.success("You have signed out.");
      router.push("/");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Unable to reach the auth service.",
      );
    }
  }

  function closeMenu() {
    setMenuOpen(false);
  }

  return (
    <header className={`sticky top-0 ${menuOpen ? "z-[60]" : "z-40"} border-b border-border/80 bg-background/95 backdrop-blur-xl`}>
      <div className="mx-auto flex h-[4.5rem] w-full max-w-7xl items-center justify-between gap-5 px-5 sm:px-8">
        <Link
          href="/"
          className="group flex shrink-0 items-center gap-2.5"
          aria-label="Lifeline home"
          onClick={closeMenu}
        >
          <span className="grid size-9 place-items-center rounded-lg bg-primary text-primary-foreground transition-transform group-hover:rotate-[-7deg]">
            <Heart className="size-[1.05rem] fill-current" aria-hidden="true" />
          </span>
          <span className="text-[1.2rem] font-bold tracking-[-0.045em]">
            lifeline<span className="text-primary">.</span>
          </span>
        </Link>

        <nav
          aria-label="Main navigation"
          className="hidden items-center gap-6 lg:flex xl:gap-8"
        >
          {publicLinks.map(({ href, label }) => {
            const isActive =
              href === activePathname ||
              (href !== "/" &&
                !href.includes("#") &&
                activePathname?.startsWith(href));

            return (
              <Link
                key={href}
                href={href}
                aria-current={isActive ? "page" : undefined}
                className={`whitespace-nowrap text-[0.83rem] font-semibold transition-colors hover:text-primary ${
                  isActive ? "text-primary" : "text-muted-foreground"
                }`}
              >
                {label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-2.5 lg:flex">
          <ThemeToggle />
          {user ? (
            <>
              <Button variant="ghost" asChild>
                <Link href="/profile">Profile</Link>
              </Button>
              <Button asChild>
                <Link href="/dashboard">Dashboard</Link>
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={handleSignOut}
              >
                <LogOut aria-hidden="true" /> Log out
              </Button>
            </>
          ) : isPending ? (
            <span className="h-9 w-28 animate-pulse rounded-lg bg-muted" />
          ) : (
            <>
              <Button variant="ghost" asChild>
                <Link href="/login">Sign in</Link>
              </Button>
              <Button asChild>
                <Link href="/register">
                  Sign up <ArrowUpRight aria-hidden="true" />
                </Link>
              </Button>
            </>
          )}
        </div>

        <div className="flex items-center gap-2 lg:hidden">
          <ThemeToggle />
          <Button
            type="button"
            variant="outline"
            size="icon"
            aria-label={menuOpen ? "Close navigation" : "Open navigation"}
            aria-expanded={menuOpen}
            aria-controls="mobile-navigation"
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
          </Button>
        </div>
      </div>

      {menuOpen && (
        <nav
          id="mobile-navigation"
          aria-label="Mobile navigation"
          className="border-t border-border bg-background px-5 py-5 lg:hidden"
        >
          <div className="mx-auto flex max-w-7xl flex-col gap-1">
            {publicLinks.map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                onClick={closeMenu}
                className={`rounded-lg px-3 py-3 text-sm font-semibold ${
                  href === activePathname
                    ? "bg-secondary text-primary"
                    : "text-foreground hover:bg-muted"
                }`}
              >
                {label}
              </Link>
            ))}
            <div className="mt-3 grid grid-cols-2 gap-3 border-t border-border pt-4">
              {user ? (
                <>
                  <Button asChild variant="outline">
                    <Link href="/profile" onClick={closeMenu}>
                      Profile
                    </Link>
                  </Button>
                  <Button asChild>
                    <Link href="/dashboard" onClick={closeMenu}>
                      Dashboard
                    </Link>
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    className="col-span-2"
                    onClick={handleSignOut}
                  >
                    <LogOut aria-hidden="true" /> Log out
                  </Button>
                </>
              ) : (
                <>
                  <Button asChild variant="outline">
                    <Link href="/login" onClick={closeMenu}>
                      Sign in
                    </Link>
                  </Button>
                  <Button asChild>
                    <Link href="/register" onClick={closeMenu}>
                      Sign up
                    </Link>
                  </Button>
                </>
              )}
            </div>
          </div>
        </nav>
      )}
    </header>
  );
}
