"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, CalendarDays, MapPin, Droplet } from "lucide-react";
import { api, getApiErrorMessage } from "@/lib/api";
import {
  ErrorState,
  FeatureUnavailable,
  LoadingState,
} from "@/components/feature-state";

function extractRequests(payload) {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.requests)) return payload.requests;
  if (Array.isArray(payload?.data)) return payload.data;
  throw new Error("The API returned an unexpected donation-request format.");
}

function displayDate(value) {
  if (!value) return "Date not provided";
  const date = new Date(value);
  return Number.isNaN(date.valueOf())
    ? String(value)
    : new Intl.DateTimeFormat("en", { dateStyle: "medium" }).format(date);
}

function RequestCard({ request, manageable, ownerActions, onStatusChange, onDelete }) {
  const id = request.id || request._id;
  const location = [request.upazila, request.district].filter(Boolean).join(", ");

  return (
    <article className="flex flex-col rounded-2xl border border-border bg-card p-5 transition-shadow hover:shadow-[0_12px_35px_-24px_rgba(70,18,24,0.35)] sm:p-6">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="grid size-12 place-items-center rounded-xl bg-primary/8 text-primary">
            <Droplet className="size-6 fill-current" aria-hidden="true" />
          </span>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Blood group
            </p>
            <p className="text-lg font-bold">{request.bloodGroup || "Not specified"}</p>
          </div>
        </div>
        {request.status && (
          <span className="rounded-full bg-secondary px-3 py-1 text-xs font-semibold capitalize text-secondary-foreground">
            {request.status}
          </span>
        )}
      </div>
      <dl className="mt-5 grid gap-3 border-t border-border pt-4 text-sm">
        <div className="flex items-center gap-2 text-muted-foreground">
          <MapPin className="size-4 shrink-0 text-primary" aria-hidden="true" />
          <dd>{location || "Location not provided"}</dd>
        </div>
        <div className="flex items-center gap-2 text-muted-foreground">
          <CalendarDays className="size-4 shrink-0 text-primary" aria-hidden="true" />
          <dd>{displayDate(request.donationDate)}</dd>
        </div>
      </dl>
      {id ? (
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <Link
            href={`/donation-requests/${encodeURIComponent(id)}`}
            className="inline-flex items-center gap-2 text-sm font-bold text-primary hover:underline"
          >
            View request <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
          {manageable && (
            <select
              aria-label={`Status for ${request.recipientName || "request"}`}
              value={request.status || "pending"}
              onChange={(event) => onStatusChange(id, event.target.value)}
              className="h-9 rounded-lg border border-input bg-background px-2 text-xs"
            >
              <option value="pending">Pending</option>
              <option value="in-progress">In progress</option>
              <option value="done">Done</option>
              <option value="cancelled">Cancelled</option>
            </select>
          )}
          {ownerActions && (
            <>
              <Link
                href={`/dashboard/my-requests/${encodeURIComponent(id)}/edit`}
                className="text-sm font-semibold text-foreground hover:text-primary"
              >
                Edit
              </Link>
              <button
                type="button"
                onClick={() => onDelete(id)}
                className="text-sm font-semibold text-destructive"
              >
                Delete
              </button>
            </>
          )}
        </div>
      ) : (
        <p className="mt-5 text-xs text-muted-foreground">
          Request details are not available.
        </p>
      )}
    </article>
  );
}

export function RequestCollection({
  endpoint = "/donation-requests?status=pending&limit=3",
  compact = false,
  manageable = false,
  ownerActions = false,
}) {
  const [result, setResult] = useState({ status: "loading" });

  async function handleStatusChange(id, status) {
    try {
      const { data } = await api.patch(`/donation-requests/${encodeURIComponent(id)}`, { status });
      const updated = data?.request;
      if (updated) {
        setResult((current) => ({
          ...current,
          requests: current.requests.map((request) =>
            (request.id || request._id) === id ? updated : request,
          ),
        }));
      }
    } catch (error) {
      setResult((current) => ({
        ...current,
        status: "error",
        message: getApiErrorMessage(error, "Request status update"),
      }));
    }
  }

  async function handleDelete(id) {
    if (!window.confirm("Delete this donation request?")) return;
    try {
      await api.delete(`/donation-requests/${encodeURIComponent(id)}`);
      setResult((current) => ({
        ...current,
        requests: current.requests.filter(
          (request) => (request.id || request._id) !== id,
        ),
      }));
    } catch (error) {
      setResult((current) => ({
        ...current,
        status: "error",
        message: getApiErrorMessage(error, "Request deletion"),
      }));
    }
  }

  useEffect(() => {
    const controller = new AbortController();

    api
      .get(endpoint, { signal: controller.signal })
      .then(({ data }) => {
        setResult({ status: "success", requests: extractRequests(data) });
      })
      .catch((error) => {
        if (controller.signal.aborted) return;
        const message = error.message?.includes("unexpected")
          ? error.message
          : getApiErrorMessage(error, "Donation requests");
        setResult({ status: "error", message });
      });

    return () => controller.abort();
  }, [endpoint]);

  if (result.status === "loading") {
    return <LoadingState label="Checking for current donation requests..." />;
  }

  if (result.status === "error") {
    return (
      <ErrorState
        title="Live requests are unavailable"
        message={result.message}
      />
    );
  }

  if (result.requests.length === 0) {
    return (
      <FeatureUnavailable
        name="Donation requests"
        detail="There are no eligible pending requests to show right now."
      />
    );
  }

  const requests = compact ? result.requests.slice(0, 3) : result.requests;

  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      {requests.map((request, index) => (
        <RequestCard
          key={request.id || request._id || `${request.bloodGroup}-${index}`}
          request={request}
          manageable={manageable}
          ownerActions={ownerActions}
          onStatusChange={handleStatusChange}
          onDelete={handleDelete}
        />
      ))}
    </div>
  );
}
