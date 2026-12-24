"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import Link from "next/link";
import { ArrowRight, CalendarDays, MapPin, Droplet, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { api, getApiErrorMessage } from "@/lib/api";
import {
  DONATION_STATUSES,
  isDonationStatus,
  type DonationStatus,
  type DonationRequest,
  type Pagination,
} from "@/lib/types";
import { authClient } from "@/lib/auth-client";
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
  statusFilterEnabled?: boolean;
}

interface RequestCardProps {
  request: DonationRequest;
  manageable: boolean;
  ownerActions: boolean;
  canAssign: boolean;
  volunteers: VolunteerOption[];
  volunteersLoading: boolean;
  assignmentDisabled: boolean;
  onStatusChange: (id: string, status: string) => void;
  onDelete: (id: string) => void;
  onAssignmentChange: (id: string, volunteerId: string | null) => void;
}

interface VolunteerOption {
  id: string;
  name: string;
}

function isActiveVolunteer(
  user: Record<string, unknown>,
): user is Record<string, unknown> & { id: string; name?: string } {
  return (
    user.role === "volunteer" &&
    user.isBlocked !== true &&
    typeof user.id === "string" &&
    user.id.length > 0
  );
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
    (value.assignedVolunteerId === undefined ||
      value.assignedVolunteerId === null ||
      typeof value.assignedVolunteerId === "string") &&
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

function isAxiosRequestTimeout(error: unknown): boolean {
  return axios.isAxiosError(error)
    && ["ECONNABORTED", "ETIMEDOUT"].includes(error.code || "");
}

function statusOptions(current: DonationStatus): DonationStatus[] {
  if (current === "pending") return ["pending", "in-progress", "canceled"];
  if (current === "in-progress") return ["in-progress", "done", "canceled"];
  return [current];
}

function statusLabel(status: DonationStatus): string {
  if (status === "in-progress") return "In progress";
  if (status === "canceled") return "Cancelled";
  return status[0].toUpperCase() + status.slice(1);
}

function RequestCard({
  request,
  manageable,
  ownerActions,
  canAssign,
  volunteers,
  volunteersLoading,
  assignmentDisabled,
  onStatusChange,
  onDelete,
  onAssignmentChange,
}: RequestCardProps) {
  const id = request.id || request._id;
  const location = [request.upazila, request.district].filter(Boolean).join(", ");
  const currentStatus = isDonationStatus(request.status) ? request.status : "pending";
  const availableStatuses = statusOptions(currentStatus);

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
          {manageable && availableStatuses.length > 1 && (
            <select
              aria-label={`Status for ${request.recipientName || "request"}`}
              value={currentStatus}
              onChange={(event) => onStatusChange(id, event.target.value)}
              className="h-9 rounded-lg border border-input bg-background px-2 text-xs"
            >
              {availableStatuses.map((status) => (
                <option key={status} value={status}>
                  {statusLabel(status)}
                </option>
              ))}
            </select>
          )}
          {canAssign && (
            <label className="w-full text-xs font-semibold">
              Assign volunteer
              <select
                aria-label={`Volunteer assignment for ${request.recipientName || "request"}`}
                value={request.assignedVolunteerId || ""}
                disabled={
                  assignmentDisabled ||
                  !["pending", "in-progress"].includes(currentStatus)
                }
                onChange={(event) =>
                  onAssignmentChange(id, event.target.value || null)
                }
                className="mt-1 h-9 w-full rounded-lg border border-input bg-background px-2 text-xs font-normal"
              >
                <option value="">Unassigned</option>
                {request.assignedVolunteerId &&
                  !volunteers.some(
                    (volunteer) => volunteer.id === request.assignedVolunteerId,
                  ) && (
                    <option value={request.assignedVolunteerId}>
                      Existing assignment (unavailable)
                    </option>
                  )}
                {volunteers.map((volunteer) => (
                  <option key={volunteer.id} value={volunteer.id}>
                    {volunteer.name}
                  </option>
                ))}
              </select>
              <span className="mt-1 block font-normal text-muted-foreground">
                {!["pending", "in-progress"].includes(currentStatus)
                  ? "Only active requests can be assigned."
                  : volunteersLoading
                  ? "Loading active volunteers..."
                  : volunteers.length === 0
                    ? "No active volunteers are available."
                    : "Only active volunteer accounts can be assigned."}
              </span>
            </label>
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
  statusFilterEnabled = false,
}: RequestCollectionProps) {
  const [result, setResult] = useState<RequestState>({ status: "loading" });
  const [page, setPage] = useState(1);
  const [searchDraft, setSearchDraft] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | DonationStatus>("all");
  const [volunteers, setVolunteers] = useState<VolunteerOption[]>([]);
  const [volunteerListLoadedFor, setVolunteerListLoadedFor] = useState("");
  const [assignmentError, setAssignmentError] = useState("");
  const [assigningRequestId, setAssigningRequestId] = useState("");
  const { data: session } = authClient.useSession();
  const canAssign = session?.user.role === "admin";
  const adminUserId = canAssign ? session.user.id : "";
  const volunteersLoading = canAssign && volunteerListLoadedFor !== adminUserId;
  const pageSize = compact ? 3 : 12;

  useEffect(() => {
    if (!adminUserId) return;

    const controller = new AbortController();
    api
      .get<unknown>("/users", {
        params: { role: "volunteer" },
        signal: controller.signal,
      })
      .then(({ data }) => {
        const payload = isRecord(data) ? data.users : undefined;
        if (!Array.isArray(payload) || !payload.every(isRecord)) {
          throw new Error("The service returned an unexpected volunteer list.");
        }
        setVolunteers(
          payload.filter(isActiveVolunteer).map((user) => ({
              id: user.id,
              name: typeof user.name === "string" ? user.name : "Volunteer",
          })),
        );
        setAssignmentError("");
        setVolunteerListLoadedFor(adminUserId);
      })
      .catch((error) => {
        if (controller.signal.aborted) return;
        setAssignmentError(
          error instanceof Error && error.message.includes("unexpected")
            ? error.message
            : getApiErrorMessage(error, "Volunteer list"),
        );
        setVolunteerListLoadedFor(adminUserId);
      });

    return () => controller.abort();
  }, [adminUserId]);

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

  async function handleAssignmentChange(id: string, volunteerId: string | null) {
    setAssignmentError("");
    setAssigningRequestId(id);
    try {
      const { data } = await api.patch<unknown>(
        `/donation-requests/${encodeURIComponent(id)}/assignment`,
        { volunteerId },
      );
      const payload = isRecord(data) ? data.request : undefined;
      if (!isDonationRequest(payload)) {
        throw new Error("The service did not return the saved assignment.");
      }
      setResult((current) =>
        current.status === "success"
          ? {
              ...current,
              requests: current.requests.map((request) =>
                (request.id || request._id) === id ? payload : request,
              ),
            }
          : current,
      );
    } catch (error) {
      setAssignmentError(
        error instanceof Error && error.message.includes("saved assignment")
          ? error.message
          : getApiErrorMessage(error, "Volunteer assignment"),
      );
    } finally {
      setAssigningRequestId("");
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
    if (statusFilterEnabled && statusFilter !== "all" && !compact) {
      url.searchParams.set("status", statusFilter);
    } else {
      url.searchParams.delete("status");
    }

    api
      .get<unknown>(`${url.pathname}${url.search}`, {
        signal: controller.signal,
        timeout: 15_000,
      })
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
        const message =
          isAxiosRequestTimeout(error)
            ? "Loading donation requests timed out. Check the service and try again."
            : error instanceof Error && error.message.includes("unexpected")
              ? error.message
              : getApiErrorMessage(error, "Donation requests");
        setResult({ status: "error", message });
      });

    return () => controller.abort();
  }, [compact, endpoint, page, pageSize, searchTerm, statusFilter, statusFilterEnabled]);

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
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <form
            className="flex max-w-lg flex-1 gap-2"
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
          {statusFilterEnabled && (
            <>
              <label className="sr-only" htmlFor="request-status-filter">
                Filter donation requests by status
              </label>
              <select
                id="request-status-filter"
                value={statusFilter}
                onChange={(event) => {
                  const status = event.target.value;
                  if (status === "all" || isDonationStatus(status)) {
                    setPage(1);
                    setStatusFilter(status);
                  }
                }}
                className="h-10 rounded-lg border border-input bg-card px-3 text-sm"
              >
                <option value="all">All statuses</option>
                {DONATION_STATUSES.map((status) => (
                  <option key={status} value={status}>{statusLabel(status)}</option>
                ))}
              </select>
            </>
          )}
        </div>
      )}
      {assignmentError && (
        <p role="alert" className="text-sm text-destructive">
          {assignmentError}
        </p>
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
              ? `No requests matched those search terms${statusFilterEnabled && statusFilter !== "all" ? ` with status ${statusLabel(statusFilter).toLowerCase()}` : ""}.`
              : statusFilterEnabled && statusFilter !== "all"
                ? `There are no ${statusLabel(statusFilter).toLowerCase()} requests right now.`
                : "There are no donation requests to show right now."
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
                canAssign={canAssign}
                volunteers={volunteers}
                volunteersLoading={volunteersLoading}
                assignmentDisabled={
                  volunteersLoading || assigningRequestId === (request.id || request._id)
                }
                onStatusChange={handleStatusChange}
                onDelete={handleDelete}
                onAssignmentChange={handleAssignmentChange}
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
