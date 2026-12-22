"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, CalendarDays, MapPin, Droplet, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { api, getApiErrorMessage } from "@/lib/api";
import {
  isDonationStatus,
  type DonationRequest,
  type Pagination,
} from "@/lib/types";
import {
  ErrorState,
  FeatureUnavailable,
  LoadingState,
} from "@/components/feature-state";

type RequestState =
  | { status: "loading" }
  | { status: "error"; message: string }
  | {
      status: "success";
      requests: DonationRequest[];
      pagination?: Pagination;
    };

interface RequestCollectionProps {
  endpoint?: string;
  compact?: boolean;
  manageable?: boolean;
  ownerActions?: boolean;
}

interface RequestCardProps {
  request: DonationRequest;
  manageable: boolean;
  ownerActions: boolean;
  onStatusChange: (id: string, status: string) => void;
  onDelete: (id: string) => void;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function isDonationRequest(value: unknown): value is DonationRequest {
  return (
    isRecord(value) &&
    [
      "id",
      "_id",
      "recipientName",
      "bloodGroup",
      "hospital",
      "district",
      "upazila",
      "donationDate",
      "details",
      "description",
    ].every((key) => value[key] === undefined || typeof value[key] === "string") &&
    (value.status === undefined || isDonationStatus(value.status))
  );
}

function isPagination(value: unknown): value is Pagination {
  return (
    isRecord(value) &&
    ["page", "limit", "total", "totalPages"].every(
      (key) => typeof value[key] === "number",
    )
  );
}

function extractRequests(payload: unknown): DonationRequest[] {
  if (Array.isArray(payload) && payload.every(isDonationRequest)) return payload;
  if (!isRecord(payload)) {
    throw new Error("The API returned an unexpected donation-request format.");
  }
  if (Array.isArray(payload.requests) && payload.requests.every(isDonationRequest)) {
    return payload.requests;
  }
  if (Array.isArray(payload.data) && payload.data.every(isDonationRequest)) {
    return payload.data;
  }
  throw new Error("The API returned an unexpected donation-request format.");
}

function displayDate(value: string | Date | undefined): string {
  if (!value) return "Date not provided";
  const date = new Date(value);
  return Number.isNaN(date.valueOf())
    ? String(value)
    : new Intl.DateTimeFormat("en", { dateStyle: "medium" }).format(date);
}

function RequestCard({
  request,
  manageable,
  ownerActions,
  onStatusChange,
  onDelete,
}: RequestCardProps) {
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
              <option value="canceled">Cancelled</option>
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
}: RequestCollectionProps) {
  const [result, setResult] = useState<RequestState>({ status: "loading" });
  const [page, setPage] = useState(1);
  const [searchDraft, setSearchDraft] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const pageSize = compact ? 3 : 12;

  async function handleStatusChange(id: string, status: string) {
    if (!isDonationStatus(status)) return;
    try {
      const { data } = await api.patch<unknown>(
        `/donation-requests/${encodeURIComponent(id)}`,
        { status },
      );
      const payload = isRecord(data) ? data : undefined;
      if (!isDonationRequest(payload?.request)) {
        setResult({
          status: "error",
          message: "The service did not return the updated donation request.",
        });
        return;
      }
      const updatedRequest = payload.request;
      setResult((current) =>
        current.status === "success"
          ? {
              ...current,
              requests: current.requests.map((request) =>
                (request.id || request._id) === id ? updatedRequest : request,
              ),
            }
          : current,
      );
    } catch (error) {
      setResult({
        status: "error",
        message: getApiErrorMessage(error, "Request status update"),
      });
    }
  }

  async function handleDelete(id: string) {
    if (!window.confirm("Delete this donation request?")) return;
    try {
      await api.delete(`/donation-requests/${encodeURIComponent(id)}`);
      setResult((current) =>
        current.status === "success"
          ? {
              ...current,
              requests: current.requests.filter(
                (request) => (request.id || request._id) !== id,
              ),
            }
          : current,
      );
    } catch (error) {
      setResult({
        status: "error",
        message: getApiErrorMessage(error, "Request deletion"),
      });
    }
  }

  useEffect(() => {
    const controller = new AbortController();
    const url = new URL(endpoint, "https://lifeline.invalid");
    url.searchParams.set("page", String(page));
    url.searchParams.set("limit", String(pageSize));
    if (searchTerm && !compact) {
      url.searchParams.set("search", searchTerm);
    } else {
      url.searchParams.delete("search");
    }

    api
      .get<unknown>(`${url.pathname}${url.search}`, { signal: controller.signal })
      .then(({ data }) => {
        const payload = isRecord(data) ? data : undefined;
        setResult({
          status: "success",
          requests: extractRequests(data),
          pagination: isPagination(payload?.pagination)
            ? payload.pagination
            : undefined,
        });
      })
      .catch((error) => {
        if (controller.signal.aborted) return;
        const message = error instanceof Error && error.message.includes("unexpected")
          ? error.message
          : getApiErrorMessage(error, "Donation requests");
        setResult({ status: "error", message });
      });

    return () => controller.abort();
  }, [compact, endpoint, page, pageSize, searchTerm]);

  const requests =
    result.status === "success"
      ? compact
        ? result.requests.slice(0, 3)
        : result.requests
      : [];
  const currentPage =
    result.status === "success" ? result.pagination?.page || page : page;
  const totalPages =
    result.status === "success"
      ? Math.max(result.pagination?.totalPages || 1, 1)
      : 1;

  return (
    <div className="space-y-5">
      {!compact && (
        <form
          className="flex max-w-lg gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            setPage(1);
            setSearchTerm(searchDraft.trim());
          }}
        >
          <label htmlFor="request-search" className="sr-only">
            Search donation requests
          </label>
          <div className="relative min-w-0 flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <input
              id="request-search"
              type="search"
              value={searchDraft}
              onChange={(event) => setSearchDraft(event.target.value)}
              placeholder="Search recipient, hospital, or location"
              className="h-10 w-full rounded-lg border border-input bg-card pl-10 pr-3 text-sm outline-none focus:border-ring focus:ring-2 focus:ring-ring/20"
            />
          </div>
          <Button type="submit" variant="outline">Search</Button>
        </form>
      )}
      {result.status === "loading" && (
        <LoadingState label="Checking for current donation requests..." />
      )}
      {result.status === "error" && (
        <ErrorState title="Live requests are unavailable" message={result.message} />
      )}
      {result.status === "success" && requests.length === 0 && (
        <FeatureUnavailable
          name="Donation requests"
          title="No donation requests found"
          detail={
            searchTerm
              ? "No requests matched those search terms."
              : "There are no eligible pending requests to show right now."
          }
        />
      )}
      {result.status === "success" && requests.length > 0 && (
        <>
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
          {!compact && totalPages > 1 && (
            <div className="flex items-center justify-between gap-3">
              <Button
                type="button"
                variant="outline"
                disabled={currentPage <= 1}
                onClick={() => setPage(currentPage - 1)}
              >
                Previous
              </Button>
              <span className="text-xs text-muted-foreground">
                Page {currentPage} of {totalPages}
              </span>
              <Button
                type="button"
                variant="outline"
                disabled={currentPage >= totalPages}
                onClick={() => setPage(currentPage + 1)}
              >
                Next
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
