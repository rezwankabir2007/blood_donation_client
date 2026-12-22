"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, CalendarDays, Droplet, MapPin, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ErrorState, LoadingState } from "@/components/feature-state";
import { api, getApiErrorMessage } from "@/lib/api";
import { isDonationStatus, type DonationRequest } from "@/lib/types";

type DetailState =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "success"; request: DonationRequest };

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

export function DonationRequestDetail({ requestId }: { requestId: string }) {
  const [result, setResult] = useState<DetailState>({ status: "loading" });

  useEffect(() => {
    const controller = new AbortController();
    api
      .get<unknown>(`/donation-requests/${encodeURIComponent(requestId)}`, {
        signal: controller.signal,
      })
      .then(({ data }) => {
        const payload = isRecord(data) ? data : undefined;
        const request = payload?.request || payload?.data || data;
        if (!isRecord(request)) {
          throw new Error("The API returned an unexpected request format.");
        }
        setResult({
          status: "success",
          request: {
            recipientName:
              typeof request.recipientName === "string" ? request.recipientName : undefined,
            bloodGroup:
              typeof request.bloodGroup === "string" ? request.bloodGroup : undefined,
            hospital:
              typeof request.hospital === "string" ? request.hospital : undefined,
            district:
              typeof request.district === "string" ? request.district : undefined,
            upazila:
              typeof request.upazila === "string" ? request.upazila : undefined,
            donationDate:
              typeof request.donationDate === "string"
                ? request.donationDate
                : undefined,
            description:
              typeof request.description === "string"
                ? request.description
                : undefined,
            status:
              isDonationStatus(request.status)
                ? request.status
                : undefined,
          },
        });
      })
      .catch((error) => {
        if (controller.signal.aborted) return;
        setResult({
          status: "error",
          message: error instanceof Error && error.message.includes("unexpected")
            ? error.message
            : getApiErrorMessage(error, "This donation request"),
        });
      });

    return () => controller.abort();
  }, [requestId]);

  if (result.status === "loading") {
    return <LoadingState label="Loading donation request..." />;
  }

  if (result.status === "error") {
    return (
      <div className="mx-auto max-w-3xl">
        <ErrorState title="Request details are unavailable" message={result.message} />
        <Link
          href="/donation-requests"
          className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          Back to donation requests
        </Link>
      </div>
    );
  }

  const { request } = result;
  const location = [request.upazila, request.district].filter(Boolean).join(", ");

  return (
    <div className="mx-auto grid max-w-5xl gap-6 lg:grid-cols-[1fr_320px]">
      <article className="rounded-2xl border border-border bg-card p-6 sm:p-8">
        <Link
          href="/donation-requests"
          className="inline-flex items-center gap-2 text-sm font-semibold text-muted-foreground hover:text-primary"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          All requests
        </Link>
        <div className="mt-8 flex items-start gap-4">
          <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-primary/8 text-primary">
            <Droplet className="size-7 fill-current" aria-hidden="true" />
          </span>
          <div>
            <p className="text-xs font-bold uppercase tracking-wide text-primary">
              Blood donation request
            </p>
            <h1 className="mt-1 text-3xl font-semibold tracking-tight">
              {request.bloodGroup || "Blood group not provided"}
            </h1>
          </div>
        </div>
        <dl className="mt-8 grid gap-5 border-y border-border py-6 sm:grid-cols-2">
          <div className="flex gap-3">
            <MapPin className="mt-0.5 size-4 text-primary" aria-hidden="true" />
            <div>
              <dt className="text-xs font-semibold text-muted-foreground">Location</dt>
              <dd className="mt-1 text-sm font-medium">
                {location || "Location not provided"}
              </dd>
            </div>
          </div>
          <div className="flex gap-3">
            <CalendarDays className="mt-0.5 size-4 text-primary" aria-hidden="true" />
            <div>
              <dt className="text-xs font-semibold text-muted-foreground">
                Donation date
              </dt>
              <dd className="mt-1 text-sm font-medium">
                {request.donationDate || "Date not provided"}
              </dd>
            </div>
          </div>
          {request.hospital && (
            <div>
              <dt className="text-xs font-semibold text-muted-foreground">Hospital</dt>
              <dd className="mt-1 text-sm font-medium">{request.hospital}</dd>
            </div>
          )}
          {request.status && (
            <div>
              <dt className="text-xs font-semibold text-muted-foreground">Status</dt>
              <dd className="mt-1 text-sm font-medium capitalize">{request.status}</dd>
            </div>
          )}
        </dl>
        {request.description && (
          <div className="mt-6">
            <h2 className="font-semibold">More information</h2>
            <p className="mt-2 whitespace-pre-wrap text-sm leading-7 text-muted-foreground">
              {request.description}
            </p>
          </div>
        )}
      </article>

      <aside className="h-fit rounded-2xl border border-border bg-card p-5">
        <span className="grid size-10 place-items-center rounded-xl bg-secondary text-primary">
          <ShieldCheck className="size-5" aria-hidden="true" />
        </span>
        <h2 className="mt-4 font-semibold">Thinking of responding?</h2>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          Please confirm eligibility and arrangements with the relevant
          healthcare provider before donating.
        </p>
        <Button asChild className="mt-5 w-full">
          <Link href="/donors">Find registered donors</Link>
        </Button>
        <p className="mt-3 text-center text-xs leading-5 text-muted-foreground">
          Donor profiles are opt-in. A search does not confirm availability or notify the request owner.
        </p>
      </aside>
    </div>
  );
}
