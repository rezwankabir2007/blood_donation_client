import Image from "next/image";
import Link from "next/link";
import {
  ArrowDownRight,
  ArrowRight,
  Check,
  Heart,
  HeartHandshake,
  MapPin,
  ShieldCheck,
  UsersRound,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { RequestCollection } from "@/components/request-collection";

const steps = [
  {
    number: "01",
    title: "Join with care",
    description:
      "Create your account and share how you would like to support your local community.",
    icon: UsersRound,
  },
  {
    number: "02",
    title: "Find a connection",
    description:
      "Explore donation requests and donor information when those services are available.",
    icon: MapPin,
  },
  {
    number: "03",
    title: "Be there for someone",
    description:
      "Respond with kindness and coordinate through the appropriate local care team.",
    icon: HeartHandshake,
  },
];

const values = [
  "People before process",
  "Clear, respectful communication",
  "Community-led support",
];

export default function Home() {
  return (
    <main id="main-content">
      <section className="relative overflow-hidden">
        <div className="mx-auto grid w-full max-w-7xl items-center gap-12 px-5 pb-16 pt-12 sm:px-8 sm:pb-20 sm:pt-16 lg:min-h-[690px] lg:grid-cols-[0.92fr_1.08fr] lg:gap-14 lg:py-20">
          <div className="relative z-10 order-2 lg:order-1">
            <p className="inline-flex items-center gap-2 rounded-full border border-primary/15 bg-primary/[0.045] px-3.5 py-2 text-xs font-bold uppercase tracking-[0.12em] text-primary">
              <span className="size-1.5 rounded-full bg-primary" />
              Care connects us
            </p>
            <h1 className="mt-7 max-w-2xl text-[2.85rem] font-semibold leading-[1.03] tracking-[-0.055em] sm:text-6xl lg:text-[4.5rem]">
              Someone&apos;s next chapter could start with{" "}
              <span className="text-primary">you.</span>
            </h1>
            <p className="mt-6 max-w-xl text-base leading-7 text-muted-foreground sm:text-lg sm:leading-8">
              Blood donation is a simple act of care with a deeply human impact.
              Lifeline is here to make it easier for people to find one another
              and take the next step together.
            </p>
            <div className="mt-8 flex flex-col gap-3 min-[440px]:flex-row">
              <Button asChild size="lg" className="h-12 px-5">
                <Link href="/register">
                  Become a donor <ArrowRight aria-hidden="true" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="h-12 px-5">
                <Link href="/donors">
                  Find blood donors <ArrowDownRight aria-hidden="true" />
                </Link>
              </Button>
            </div>
            <div className="mt-9 flex flex-wrap gap-x-6 gap-y-3 border-t border-border pt-5 text-sm text-muted-foreground">
              <span className="inline-flex items-center gap-2">
                <ShieldCheck className="size-4 text-primary" aria-hidden="true" />
                People-first support
              </span>
              <span className="inline-flex items-center gap-2">
                <Heart className="size-4 text-primary" aria-hidden="true" />
                Built for community
              </span>
            </div>
          </div>

          <div className="relative order-1 mx-auto w-full max-w-[650px] lg:order-2 lg:ml-auto">
            <div className="absolute -right-7 top-8 h-44 w-44 rounded-full bg-primary/10 blur-3xl" />
            <div className="relative min-h-[360px] overflow-hidden rounded-[1.65rem] bg-[#2a1616] shadow-[0_28px_75px_-38px_rgba(53,17,20,0.56)] sm:min-h-[470px]">
              <Image
                src="/images/donor-hero.jpg"
                alt="A donor giving blood with support from a healthcare professional"
                fill
                loading="eager"
                sizes="(max-width: 639px) calc(100vw - 2.5rem), (max-width: 1023px) calc(100vw - 4rem), (max-width: 1279px) 52vw, 650px"
                className="object-cover object-center"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#1b1010]/80 via-[#1b1010]/10 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 flex flex-col gap-5 p-6 text-white sm:flex-row sm:items-end sm:justify-between sm:p-8">
                <div className="max-w-sm">
                  <p className="text-xs font-bold uppercase tracking-[0.18em] text-white/75">
                    A moment of generosity
                  </p>
                  <p className="mt-2 text-2xl font-semibold leading-tight tracking-tight sm:text-3xl">
                    The most powerful thing you can give is a chance.
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-3.5 py-2.5 text-sm font-medium backdrop-blur">
                  <span className="grid size-8 place-items-center rounded-full bg-white text-primary">
                    <Heart className="size-4 fill-current" aria-hidden="true" />
                  </span>
                  Every act matters
                </div>
              </div>
            </div>
            <div className="absolute -left-3 top-8 hidden max-w-[210px] rounded-xl border border-border bg-background/95 p-4 shadow-xl backdrop-blur sm:block lg:-left-8">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Together, with care
              </p>
              <div className="mt-3 flex items-center gap-2.5">
                <span className="grid size-9 place-items-center rounded-full bg-secondary text-primary">
                  <UsersRound className="size-4" aria-hidden="true" />
                </span>
                <p className="text-sm font-semibold">People helping people</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="border-y border-border bg-card">
        <div className="mx-auto grid w-full max-w-7xl gap-7 px-5 py-8 sm:px-8 md:grid-cols-3 md:gap-10 md:py-10">
          {[
            {
              title: "A human connection",
              text: "Make it easier for donors and communities to find the support they need.",
              icon: HeartHandshake,
            },
            {
              title: "A thoughtful experience",
              text: "Clear information and considerate design at every step.",
              icon: ShieldCheck,
            },
            {
              title: "A local community",
              text: "Help bring people together around a shared act of care.",
              icon: UsersRound,
            },
          ].map(({ title, text, icon: Icon }) => (
            <article key={title} className="flex gap-4">
              <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-secondary text-primary">
                <Icon className="size-5" aria-hidden="true" />
              </span>
              <div>
                <h2 className="text-sm font-bold">{title}</h2>
                <p className="mt-1.5 text-sm leading-6 text-muted-foreground">
                  {text}
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section
        id="how-it-works"
        className="mx-auto w-full max-w-7xl px-5 py-20 sm:px-8 sm:py-24"
      >
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-primary">
              How it works
            </p>
            <h2 className="mt-3 text-3xl font-semibold leading-tight tracking-[-0.04em] sm:text-4xl">
              A clearer path from wanting to help to showing up.
            </h2>
          </div>
          <p className="max-w-md text-sm leading-6 text-muted-foreground">
            The right support starts with good information, respectful
            connections, and care from qualified local professionals.
          </p>
        </div>

        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {steps.map(({ number, title, description, icon: Icon }, index) => (
            <article
              key={number}
              className="relative rounded-2xl border border-border bg-card p-6 sm:p-7"
            >
              {index < steps.length - 1 && (
                <div className="absolute right-[-1.1rem] top-12 z-10 hidden h-px w-8 bg-border md:block" />
              )}
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold tracking-[0.15em] text-primary">
                  {number}
                </span>
                <span className="grid size-10 place-items-center rounded-xl bg-secondary text-primary">
                  <Icon className="size-5" aria-hidden="true" />
                </span>
              </div>
              <h3 className="mt-7 text-lg font-semibold tracking-tight">{title}</h3>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                {description}
              </p>
            </article>
          ))}
        </div>
      </section>

      <section className="bg-[#2c1718] text-white dark:bg-[#251819]">
        <div className="mx-auto grid w-full max-w-7xl items-center gap-9 px-5 py-12 sm:px-8 sm:py-16 lg:grid-cols-[0.85fr_1.15fr]">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-rose-200/80">
              Good care is shared
            </p>
            <h2 className="mt-3 text-3xl font-semibold leading-tight tracking-[-0.04em] sm:text-4xl">
              Small gestures build stronger communities.
            </h2>
            <p className="mt-4 max-w-lg text-sm leading-7 text-white/70">
              Lifeline is designed around the people who give, the people who
              need support, and the care teams who bring them together.
            </p>
            <ul className="mt-6 space-y-3">
              {values.map((value) => (
                <li key={value} className="flex items-center gap-3 text-sm">
                  <span className="grid size-6 place-items-center rounded-full bg-white/10 text-rose-200">
                    <Check className="size-3.5" aria-hidden="true" />
                  </span>
                  {value}
                </li>
              ))}
            </ul>
          </div>
          <div className="relative min-h-[300px] overflow-hidden rounded-2xl sm:min-h-[360px]">
            <Image
              src="/images/healthcare-support.jpg"
              alt="A person offering a reassuring hand to someone receiving care"
              fill
              sizes="(max-width: 1024px) 100vw, 55vw"
              className="object-cover object-center"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#241112]/75 via-transparent to-transparent" />
            <p className="absolute bottom-5 left-5 max-w-sm text-lg font-semibold text-white sm:bottom-7 sm:left-7 sm:text-xl">
              Compassion is the connection that makes every act of care matter.
            </p>
          </div>
        </div>
      </section>

      <section
        id="our-values"
        className="mx-auto w-full max-w-7xl px-5 py-20 sm:px-8 sm:py-24"
      >
        <div className="grid gap-10 lg:grid-cols-[0.75fr_1.25fr] lg:gap-16">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-primary">
              Our values
            </p>
            <h2 className="mt-3 text-3xl font-semibold leading-tight tracking-[-0.04em] sm:text-4xl">
              Trust is built in the details.
            </h2>
            <p className="mt-4 text-sm leading-7 text-muted-foreground">
              Healthcare is personal. Every part of the experience should
              respect that.
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <article className="rounded-2xl border border-border bg-card p-6">
              <ShieldCheck className="size-6 text-primary" aria-hidden="true" />
              <h3 className="mt-5 font-semibold">Respect and safety</h3>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                Personal health decisions belong with qualified healthcare
                professionals.
              </p>
            </article>
            <article className="rounded-2xl border border-border bg-card p-6">
              <MapPin className="size-6 text-primary" aria-hidden="true" />
              <h3 className="mt-5 font-semibold">Closer to home</h3>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                Local information helps people make connections in their own
                communities.
              </p>
            </article>
            <article className="rounded-2xl border border-border bg-card p-6 sm:col-span-2">
              <div className="flex items-start gap-4">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-secondary text-primary">
                  <Heart className="size-5 fill-current" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="font-semibold">Care without assumptions</h3>
                  <p className="mt-2 max-w-xl text-sm leading-6 text-muted-foreground">
                    We won&apos;t invent impact numbers or ask people to rely on
                    unverified information. Useful connections start with
                    honesty.
                  </p>
                </div>
              </div>
            </article>
          </div>
        </div>
      </section>

      <section className="border-y border-border bg-card">
        <div className="mx-auto grid w-full max-w-7xl items-center gap-8 px-5 py-12 sm:px-8 sm:py-16 lg:grid-cols-[0.85fr_1.15fr] lg:gap-14">
          <div className="relative min-h-[250px] overflow-hidden rounded-2xl sm:min-h-[320px]">
            <Image
              src="/images/care-team.jpg"
              alt="A healthcare professional using a mobile device while coordinating care"
              fill
              sizes="(max-width: 1024px) 100vw, 45vw"
              className="object-cover object-center"
            />
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-primary">
              Before you donate
            </p>
            <h2 className="mt-3 text-3xl font-semibold leading-tight tracking-[-0.04em] sm:text-4xl">
              Good information is part of good care.
            </h2>
            <p className="mt-4 max-w-xl text-sm leading-7 text-muted-foreground">
              Donation eligibility and timing depend on each person and local
              clinical guidance. A qualified healthcare professional can answer
              questions about preparation, the donation process, and aftercare.
            </p>
            <p className="mt-4 max-w-xl text-xs leading-6 text-muted-foreground">
              Lifeline provides community connections, not medical advice. For
              personal guidance, speak with your healthcare provider.
            </p>
            <Link
              href="/donation-requests"
              className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-primary hover:underline"
            >
              Explore community requests <ArrowRight aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      <section className="border-y border-border bg-card py-20 sm:py-24">
        <div className="mx-auto w-full max-w-7xl px-5 sm:px-8">
          <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-primary">
                Donation requests
              </p>
              <h2 className="mt-3 text-3xl font-semibold tracking-[-0.04em] sm:text-4xl">
                Be there when someone needs support.
              </h2>
              <p className="mt-3 text-sm leading-6 text-muted-foreground">
                Current requests appear here when the donation-request service
                is available.
              </p>
            </div>
            <Button asChild variant="outline">
              <Link href="/donation-requests">
                View all requests <ArrowRight aria-hidden="true" />
              </Link>
            </Button>
          </div>
          <RequestCollection compact />
        </div>
      </section>

      <section className="mx-auto w-full max-w-7xl px-5 py-20 sm:px-8 sm:py-24">
        <div className="relative overflow-hidden rounded-[1.5rem] bg-primary px-6 py-10 text-primary-foreground sm:px-10 sm:py-14 lg:px-14">
          <div className="absolute -right-12 -top-20 size-64 rounded-full border-[42px] border-white/[0.07]" />
          <div className="absolute -bottom-28 right-[22%] size-56 rounded-full border-[36px] border-white/[0.05]" />
          <div className="relative flex flex-col gap-7 md:flex-row md:items-end md:justify-between">
            <div className="max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-[0.17em] text-white/70">
                Every person can make a difference
              </p>
              <h2 className="mt-3 text-3xl font-semibold leading-tight tracking-[-0.04em] sm:text-4xl">
                When the time comes, be someone&apos;s reason to hope.
              </h2>
              <p className="mt-3 max-w-xl text-sm leading-6 text-white/75">
                Join the community and help make care easier to find.
              </p>
            </div>
            <Button
              asChild
              variant="secondary"
              size="lg"
              className="shrink-0 bg-white text-primary hover:bg-white/90"
            >
              <Link href="/register">
                Join Lifeline <ArrowRight aria-hidden="true" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      <section className="border-t border-border bg-secondary/35">
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-4 px-5 py-10 sm:px-8 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.15em] text-primary">
              Get in touch
            </p>
            <h2 className="mt-2 text-xl font-semibold">Here to help, when you need us.</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Contact channels will be listed here once configured by the project team.
            </p>
          </div>
          <p className="max-w-sm text-xs leading-5 text-muted-foreground">
            Lifeline is not an emergency service. For urgent medical help, contact
            your local emergency services or healthcare provider.
          </p>
        </div>
      </section>
    </main>
  );
}
