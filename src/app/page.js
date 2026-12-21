"use client";

import { motion } from "framer-motion";
import {
  ArrowDown,
  ArrowRight,
  Heart,
  HeartHandshake,
  MapPin,
  ShieldCheck,
  UsersRound,
} from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";

const steps = [
  {
    number: "01",
    title: "Find your way in",
    description:
      "Create a profile and let your community know when you are ready to help.",
    icon: UsersRound,
  },
  {
    number: "02",
    title: "Connect with care",
    description:
      "Find nearby donation opportunities and connect with people who need support.",
    icon: MapPin,
  },
  {
    number: "03",
    title: "Make a difference",
    description:
      "A little time and a generous heart can mean the world to someone else.",
    icon: HeartHandshake,
  },
];

export default function Home() {
  return (
    <main>
      <header className="mx-auto flex w-full max-w-7xl items-center justify-between px-5 py-5 sm:px-8">
        <Link href="/" className="flex items-center gap-2.5" aria-label="Lifeline home">
          <span className="grid size-10 place-items-center rounded-xl bg-primary text-primary-foreground shadow-sm">
            <Heart className="size-5 fill-current" aria-hidden="true" />
          </span>
          <span className="text-xl font-bold tracking-tight">lifeline</span>
        </Link>

        <nav className="hidden items-center gap-8 text-sm font-medium text-muted-foreground md:flex">
          <Link className="transition-colors hover:text-foreground" href="#how-it-works">
            How it works
          </Link>
          <Link className="transition-colors hover:text-foreground" href="#our-values">
            Our values
          </Link>
        </nav>

        <div className="flex items-center gap-3">
          <ThemeToggle />
          <Button asChild className="hidden sm:inline-flex">
            <Link href="#get-started">
              Get started <ArrowRight aria-hidden="true" />
            </Link>
          </Button>
        </div>
      </header>

      <section className="relative isolate overflow-hidden border-y border-border/70 bg-card">
        <div className="pointer-events-none absolute -right-36 -top-40 -z-10 size-[30rem] rounded-full bg-primary/5 blur-3xl" />
        <div className="mx-auto grid min-h-[620px] w-full max-w-7xl items-center gap-12 px-5 py-20 sm:px-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16 lg:py-28">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: "easeOut" }}
          >
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-primary/15 bg-primary/5 px-3.5 py-2 text-sm font-medium text-primary">
              <span className="size-2 rounded-full bg-primary" />
              A community that shows up
            </div>
            <h1 className="max-w-2xl text-5xl font-semibold leading-[1.06] tracking-[-0.045em] sm:text-6xl lg:text-7xl">
              A little care can go a{" "}
              <span className="text-primary">long way.</span>
            </h1>
            <p className="mt-7 max-w-xl text-lg leading-8 text-muted-foreground">
              Finding help shouldn&apos;t feel hard. Lifeline brings people
              together to make blood donation feel more personal, more local,
              and easier to take part in.
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-4">
              <Button asChild size="lg" className="h-12 px-6 text-base">
                <Link href="#get-started">
                  Be there for someone <ArrowRight aria-hidden="true" />
                </Link>
              </Button>
              <Link
                href="#how-it-works"
                className="inline-flex items-center gap-2 px-2 py-3 text-sm font-semibold text-foreground transition-colors hover:text-primary"
              >
                See how it works <ArrowDown className="size-4" aria-hidden="true" />
              </Link>
            </div>
            <div className="mt-12 flex items-center gap-3 border-t border-border pt-6">
              <span className="grid size-10 place-items-center rounded-full bg-secondary text-primary">
                <ShieldCheck className="size-5" aria-hidden="true" />
              </span>
              <p className="text-sm leading-6 text-muted-foreground">
                Built around people, privacy, and thoughtful support.
              </p>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.65, delay: 0.12, ease: "easeOut" }}
            className="relative mx-auto w-full max-w-lg"
          >
            <div className="absolute -left-5 top-16 size-20 rounded-3xl bg-rose-100/80 blur-2xl dark:bg-rose-900/30" />
            <div className="relative overflow-hidden rounded-[2rem] border border-border bg-background p-5 shadow-[0_30px_90px_-40px_rgba(80,20,20,0.28)] sm:p-7">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">
                    A simple way to help
                  </p>
                  <h2 className="mt-1 text-xl font-semibold tracking-tight">
                    Good things start nearby
                  </h2>
                </div>
                <span className="grid size-11 place-items-center rounded-2xl bg-primary/10 text-primary">
                  <Heart className="size-5 fill-current" aria-hidden="true" />
                </span>
              </div>

              <div className="relative mt-7 overflow-hidden rounded-3xl bg-[#f7eeea] p-5 dark:bg-[#302321]">
                <div className="absolute -right-5 -top-8 size-36 rounded-full border-[22px] border-white/40 dark:border-white/5" />
                <div className="absolute bottom-[-4.5rem] left-8 size-40 rounded-full border-[24px] border-white/40 dark:border-white/5" />
                <div className="relative grid min-h-56 place-items-center">
                  <div className="grid size-32 place-items-center rounded-full border border-white/80 bg-white/70 shadow-xl shadow-rose-950/10 backdrop-blur dark:border-white/10 dark:bg-white/5">
                    <div className="grid size-20 place-items-center rounded-full bg-primary text-primary-foreground shadow-lg shadow-primary/25">
                      <Heart className="size-9 fill-current" aria-hidden="true" />
                    </div>
                  </div>
                  <span className="absolute left-[8%] top-[23%] grid size-10 place-items-center rounded-2xl bg-white text-primary shadow-md dark:bg-card">
                    <MapPin className="size-5" aria-hidden="true" />
                  </span>
                  <span className="absolute bottom-[15%] right-[8%] grid size-10 place-items-center rounded-2xl bg-white text-primary shadow-md dark:bg-card">
                    <UsersRound className="size-5" aria-hidden="true" />
                  </span>
                </div>
              </div>

              <div className="mt-5 flex items-center gap-4 rounded-2xl border border-border p-4">
                <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-secondary text-primary">
                  <HeartHandshake className="size-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="font-semibold">One community. Many ways to care.</p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Start where you are.
                  </p>
                </div>
              </div>
            </div>
            <div className="absolute -bottom-5 -right-3 hidden items-center gap-3 rounded-2xl border border-border bg-background px-4 py-3 shadow-lg sm:flex">
              <span className="grid size-9 place-items-center rounded-full bg-primary text-primary-foreground">
                <Heart className="size-4 fill-current" aria-hidden="true" />
              </span>
              <p className="text-sm font-semibold">Small act, lasting impact</p>
            </div>
          </motion.div>
        </div>
      </section>

      <section
        id="how-it-works"
        className="mx-auto w-full max-w-7xl px-5 py-24 sm:px-8 lg:py-28"
      >
        <div className="max-w-2xl">
          <p className="text-sm font-bold uppercase tracking-[0.16em] text-primary">
            How it works
          </p>
          <h2 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">
            Making it easier to show up for each other.
          </h2>
          <p className="mt-4 leading-7 text-muted-foreground">
            A welcoming starting point for donors and the people working to
            bring care closer to home.
          </p>
        </div>

        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {steps.map(({ number, title, description, icon: Icon }) => (
            <article
              key={number}
              className="rounded-3xl border border-border bg-card p-7 transition-transform duration-300 hover:-translate-y-1"
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold tracking-widest text-primary">
                  {number}
                </span>
                <span className="grid size-11 place-items-center rounded-2xl bg-secondary text-primary">
                  <Icon className="size-5" aria-hidden="true" />
                </span>
              </div>
              <h3 className="mt-7 text-lg font-semibold">{title}</h3>
              <p className="mt-2 leading-7 text-muted-foreground">{description}</p>
            </article>
          ))}
        </div>
      </section>

      <section
        id="our-values"
        className="border-y border-border bg-secondary/45"
      >
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-5 py-14 sm:px-8 md:flex-row md:items-center md:justify-between">
          <div className="flex max-w-2xl items-start gap-4">
            <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-primary text-primary-foreground">
              <ShieldCheck className="size-6" aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-xl font-semibold tracking-tight">
                Care begins with trust.
              </h2>
              <p className="mt-2 leading-7 text-muted-foreground">
                A thoughtful, community-first space designed to help people
                connect with confidence and kindness.
              </p>
            </div>
          </div>
          <Button asChild variant="outline" size="lg">
            <Link href="#get-started">
              Explore Lifeline <ArrowRight aria-hidden="true" />
            </Link>
          </Button>
        </div>
      </section>

      <footer
        id="get-started"
        className="mx-auto flex w-full max-w-7xl flex-col gap-4 px-5 py-9 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-8"
      >
        <Link href="/" className="flex items-center gap-2 font-semibold text-foreground">
          <Heart className="size-4 fill-primary text-primary" aria-hidden="true" />
          lifeline
        </Link>
        <p>Made with care, for people who care.</p>
      </footer>
    </main>
  );
}
