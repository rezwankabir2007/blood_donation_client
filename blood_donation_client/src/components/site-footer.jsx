import Link from "next/link";
import { ArrowUpRight, Heart } from "lucide-react";

const footerLinks = [
  { href: "/donation-requests", label: "Donation requests" },
  { href: "/donors", label: "Find donors" },
  { href: "/#how-it-works", label: "How it works" },
];

export function SiteFooter() {
  return (
    <footer className="border-t border-border bg-card">
      <div className="mx-auto grid w-full max-w-7xl gap-10 px-5 py-12 sm:px-8 md:grid-cols-[1.4fr_0.7fr_0.9fr] md:py-16">
        <div>
          <Link href="/" className="inline-flex items-center gap-2.5">
            <span className="grid size-9 place-items-center rounded-lg bg-primary text-primary-foreground">
              <Heart className="size-4 fill-current" aria-hidden="true" />
            </span>
            <span className="text-lg font-bold tracking-[-0.04em]">
              lifeline<span className="text-primary">.</span>
            </span>
          </Link>
          <p className="mt-4 max-w-sm text-sm leading-6 text-muted-foreground">
            Bringing people and local care closer, with compassion at the heart
            of every connection.
          </p>
        </div>

        <div>
          <h2 className="text-sm font-bold">Explore</h2>
          <ul className="mt-4 space-y-3">
            {footerLinks.map(({ href, label }) => (
              <li key={href}>
                <Link
                  className="text-sm text-muted-foreground transition-colors hover:text-primary"
                  href={href}
                >
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-2xl border border-primary/15 bg-primary/[0.035] p-5">
          <p className="text-sm font-semibold">A community built on care</p>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            Become part of a more thoughtful way to find and offer support.
          </p>
          <Link
            href="/register"
            className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-primary hover:underline"
          >
            Join Lifeline <ArrowUpRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
      <div className="border-t border-border">
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-2 px-5 py-5 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <p>© Lifeline. Made for people who care.</p>
          <p>For emergencies, contact your local emergency services.</p>
        </div>
      </div>
    </footer>
  );
}
