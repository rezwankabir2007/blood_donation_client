import Link from "next/link";
import { ArrowLeft, Heart } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main
      id="main-content"
      className="mx-auto grid min-h-[65vh] w-full max-w-7xl place-items-center px-5 py-16 sm:px-8"
    >
      <div className="max-w-lg text-center">
        <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-secondary text-primary">
          <Heart className="size-6 fill-current" aria-hidden="true" />
        </span>
        <p className="mt-6 text-xs font-bold uppercase tracking-[0.16em] text-primary">
          Page not found
        </p>
        <h1 className="mt-3 text-3xl font-semibold tracking-[-0.04em]">
          This page isn&apos;t here.
        </h1>
        <p className="mt-3 text-sm leading-6 text-muted-foreground">
          The link may be outdated, or the page may have moved. You can head back
          to the Lifeline homepage.
        </p>
        <Button asChild className="mt-6">
          <Link href="/">
            <ArrowLeft aria-hidden="true" /> Back to home
          </Link>
        </Button>
      </div>
    </main>
  );
}
