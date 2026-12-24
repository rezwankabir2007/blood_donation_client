"use client";

import { useEffect, useState } from "react";
import { ArrowUpRight, CircleDollarSign, Droplet, UsersRound } from "lucide-react";
import Link from "next/link";
import {
  ErrorState,
  FeatureNotice,
  LoadingState,
} from "@/components/feature-state";
import { RequestCollection } from "@/components/request-collection";
import { api, getApiErrorMessage } from "@/lib/api";
import type { DashboardStats } from "@/lib/types";

const metricDefinitions = [
  { key: "totalUsers", label: "Community members", icon: UsersRound },
  { key: "totalDonationRequests", label: "Donation requests", icon: Droplet },
  { key: "totalFunding", label: "Funding received", icon: CircleDollarSign },
] satisfies {
  key: keyof DashboardStats;
  label: string;
  icon: typeof UsersRound;
}[];

type DashboardResult =
  | { status: "loading" }
  | { status: "error"; message: string }
  | {
      status: "success";
      stats: Partial<Record<keyof DashboardStats, unknown>>;
    };

export function DashboardOverview() {
  const [result, setResult] = useState<DashboardResult>({ status: "loading" });

  useEffect(() => {
    const controller = new AbortController();
    api
      .get<unknown>("/dashboard/stats", { signal: controller.signal })
      .then(({ data }) => {
        const payload =
          data && typeof data === "object" && !Array.isArray(data)
            ? (data as Record<string, unknown>)
            : undefined;
        const stats = payload?.stats || payload?.data || data;
        if (!stats || typeof stats !== "object" || Array.isArray(stats)) {
          throw new Error("The API returned an unexpected dashboard format.");
        }
        setResult({
          status: "success",
          stats: stats as Partial<Record<keyof DashboardStats, unknown>>,
        });
      })
      .catch((error) => {
        if (controller.signal.aborted) return;
        setResult({
          status: "error",
          message: error instanceof Error && error.message.includes("unexpected")
            ? error.message
            : getApiErrorMessage(error, "Dashboard statistics"),
        });
      });

    return () => controller.abort();
  }, []);

  return (
    <div className="space-y-7">
      <FeatureNotice title="Current platform summary">
        Counts reflect records currently stored in the application. Funding
        totals sum the verified paid transactions recorded by the payment
        provider.
      </FeatureNotice>
      {result.status === "loading" && (
        <LoadingState label="Loading your dashboard..." />
      )}
      {result.status === "error" && (
        <ErrorState title="Dashboard data is unavailable" message={result.message} />
      )}
      {result.status === "success" && (
        <section aria-label="Platform statistics" className="grid gap-4 sm:grid-cols-3">
          {metricDefinitions.map(({ key, label, icon: Icon }) => {
            const value = result.stats[key];
            const isNumber = typeof value === "number" && Number.isFinite(value);
            return (
              <article
                key={key}
                className="rounded-xl border border-border bg-card p-5"
              >
                <span className="grid size-10 place-items-center rounded-lg bg-secondary text-primary">
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                <p className="mt-5 text-2xl font-semibold tracking-tight">
                  {isNumber ? value.toLocaleString() : "—"}
                </p>
                <p className="mt-1 text-sm text-muted-foreground">{label}</p>
                {key === "totalFunding" && !isNumber && (
                  <p className="mt-1 text-xs text-muted-foreground">
                    Unavailable until verified payment processing is enabled.
                  </p>
                )}
              </article>
            );
          })}
        </section>
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        <Link
          href="/donation-requests"
          className="group flex items-center justify-between rounded-xl border border-border bg-card p-5 transition-colors hover:border-primary/30"
        >
          <div>
            <h2 className="font-semibold">Explore donation requests</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              See requests shared by the community.
            </p>
          </div>
          <ArrowUpRight
            className="size-5 text-primary transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            aria-hidden="true"
          />
        </Link>
        <Link
          href="/profile"
          className="group flex items-center justify-between rounded-xl border border-border bg-card p-5 transition-colors hover:border-primary/30"
        >
          <div>
            <h2 className="font-semibold">Review your profile</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Update your contact details and donor-search visibility.
            </p>
          </div>
          <ArrowUpRight
            className="size-5 text-primary transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            aria-hidden="true"
          />
        </Link>
      </div>
    </div>
  );
}

export function DonorDashboardContent() {
  return (
    <div className="space-y-7">
      <FeatureNotice title="Welcome to your donor workspace">
        Your latest requests and their current statuses are listed below.
      </FeatureNotice>
      <section>
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold">Your latest requests</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              The latest three requests associated with your account.
            </p>
          </div>
          <Link
            href="/dashboard/my-requests"
            className="text-sm font-semibold text-primary hover:underline"
          >
            View all requests
          </Link>
        </div>
        <RequestCollection endpoint="/donation-requests/my?limit=3" compact />
      </section>
    </div>
  );
}
