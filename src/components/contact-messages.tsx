"use client";

import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ErrorState, FeatureUnavailable, LoadingState } from "@/components/feature-state";
import { api, getApiErrorMessage } from "@/lib/api";

interface ContactMessage {
  id: string;
  name: string;
  email: string;
  message: string;
  createdAt: string;
}

interface ContactMessagePage {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

type ContactMessagesResult =
  | { status: "loading" }
  | { status: "error"; message: string }
  | {
      status: "success";
      messages: ContactMessage[];
      pagination: ContactMessagePage;
    };

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function isContactMessage(value: unknown): value is ContactMessage {
  return isRecord(value)
    && typeof value.id === "string"
    && typeof value.name === "string"
    && typeof value.email === "string"
    && typeof value.message === "string"
    && typeof value.createdAt === "string";
}

function readContactMessages(payload: unknown): {
  messages: ContactMessage[];
  pagination: ContactMessagePage;
} {
  if (
    !isRecord(payload)
    || !Array.isArray(payload.messages)
    || !payload.messages.every(isContactMessage)
    || !isRecord(payload.pagination)
    || typeof payload.pagination.page !== "number"
    || typeof payload.pagination.limit !== "number"
    || typeof payload.pagination.total !== "number"
    || typeof payload.pagination.totalPages !== "number"
  ) {
    throw new Error("The API returned an unexpected contact messages format.");
  }
  return {
    messages: payload.messages,
    pagination: {
      page: payload.pagination.page,
      limit: payload.pagination.limit,
      total: payload.pagination.total,
      totalPages: payload.pagination.totalPages,
    },
  };
}

function formatSubmissionDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.valueOf())) return "Submission date unavailable";
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

export function ContactMessages() {
  const [page, setPage] = useState(1);
  const [result, setResult] = useState<ContactMessagesResult>({ status: "loading" });
  const [actionError, setActionError] = useState("");
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    api.get<unknown>("/contact-messages", {
      params: { page, limit: 50 },
      signal: controller.signal,
    })
      .then(({ data }) => {
        const parsed = readContactMessages(data);
        setResult({ status: "success", ...parsed });
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        setResult({
          status: "error",
          message: error instanceof Error && error.message.includes("unexpected")
            ? error.message
            : getApiErrorMessage(error, "Contact messages"),
        });
      });

    return () => controller.abort();
  }, [page]);

  async function deleteMessage(message: ContactMessage) {
    if (!window.confirm(`Permanently delete the message from ${message.name}?`)) return;
    setActionError("");
    setDeletingId(message.id);
    try {
      await api.delete(`/contact-messages/${encodeURIComponent(message.id)}`);
      setResult((current) => {
        if (current.status !== "success") return current;
        return {
          ...current,
          messages: current.messages.filter(({ id }) => id !== message.id),
          pagination: {
            ...current.pagination,
            total: Math.max(0, current.pagination.total - 1),
            totalPages: Math.ceil(Math.max(0, current.pagination.total - 1) / current.pagination.limit),
          },
        };
      });
      if (result.status === "success" && result.messages.length === 1 && page > 1) {
        setPage((current) => current - 1);
      }
    } catch (error) {
      setActionError(getApiErrorMessage(error, "Contact message"));
    } finally {
      setDeletingId(null);
    }
  }

  if (result.status === "loading") return <LoadingState label="Loading contact messages..." />;
  if (result.status === "error") {
    return <ErrorState title="Contact messages are unavailable" message={result.message} />;
  }

  if (result.messages.length === 0) {
    return (
      <div className="space-y-4">
        {actionError && <p role="alert" className="text-sm text-destructive">{actionError}</p>}
        <FeatureUnavailable
          name="Contact messages"
          title={result.pagination.total ? "No messages on this page" : "No contact messages yet"}
          detail={result.pagination.total
            ? "Use the page controls to review the available messages."
            : "Messages submitted through the Contact Us form will appear here."}
        />
        {result.pagination.totalPages > 0 && (
          <div className="flex justify-end">
            <Button type="button" variant="outline" onClick={() => setPage(1)}>
              Return to first page
            </Button>
          </div>
        )}
      </div>
    );
  }

  return (
    <section aria-label="Contact message inbox" className="space-y-4">
      {actionError && <p role="alert" className="text-sm text-destructive">{actionError}</p>}
      <div className="space-y-4">
        {result.messages.map((message) => (
          <article key={message.id} className="rounded-xl border border-border bg-card p-5 sm:p-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div className="min-w-0">
                <h2 className="break-words font-semibold">{message.name}</h2>
                <p className="mt-1 break-all text-sm text-primary">{message.email}</p>
                <p className="mt-2 text-xs text-muted-foreground">
                  Submitted {formatSubmissionDate(message.createdAt)}
                </p>
              </div>
              <Button
                type="button"
                variant="destructive"
                disabled={deletingId !== null}
                aria-label={`Delete message from ${message.name}`}
                onClick={() => deleteMessage(message)}
              >
                <Trash2 aria-hidden="true" />
                {deletingId === message.id ? "Deleting..." : "Delete"}
              </Button>
            </div>
            <p className="mt-5 whitespace-pre-wrap break-words border-t border-border pt-4 text-sm leading-6">
              {message.message}
            </p>
          </article>
        ))}
      </div>

      <div className="flex flex-col gap-3 border-t border-border pt-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-muted-foreground">
          Showing {(page - 1) * result.pagination.limit + 1}–
          {Math.min(page * result.pagination.limit, result.pagination.total)} of {result.pagination.total} messages
        </p>
        <div className="flex items-center gap-2">
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={page <= 1}
            onClick={() => setPage((current) => Math.max(1, current - 1))}
          >
            <ChevronLeft aria-hidden="true" /> Previous
          </Button>
          <span className="min-w-16 text-center text-xs text-muted-foreground">
            Page {page} of {result.pagination.totalPages}
          </span>
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={page >= result.pagination.totalPages}
            onClick={() => setPage((current) => current + 1)}
          >
            Next <ChevronRight aria-hidden="true" />
          </Button>
        </div>
      </div>
    </section>
  );
}
