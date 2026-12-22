"use client";

import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { api, getApiErrorMessage } from "@/lib/api";
import { ErrorState, FeatureUnavailable, LoadingState } from "@/components/feature-state";
import {
  parseUserRole,
  type ManagedUser,
} from "@/lib/types";
import type { Dispatch, SetStateAction } from "react";

type UserTableResult =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "success"; users: ManagedUser[] };

type UserUpdate = Partial<Pick<ManagedUser, "role" | "isBlocked">>;

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function isManagedUser(value: unknown): value is ManagedUser {
  return (
    isRecord(value) &&
    (value.id === undefined || typeof value.id === "string") &&
    (value._id === undefined || typeof value._id === "string") &&
    (value.name === undefined || typeof value.name === "string") &&
    (value.email === undefined || typeof value.email === "string") &&
    (value.role === undefined || parseUserRole(value.role) !== undefined) &&
    (value.isBlocked === undefined || typeof value.isBlocked === "boolean") &&
    (value.status === undefined || typeof value.status === "string")
  );
}

function extractRows(payload: unknown, resourceKey: string): ManagedUser[] {
  if (Array.isArray(payload) && payload.every(isManagedUser)) return payload;
  if (!isRecord(payload)) {
    throw new Error(`The API returned an unexpected ${resourceKey} format.`);
  }
  if (Array.isArray(payload[resourceKey]) && payload[resourceKey].every(isManagedUser)) {
    return payload[resourceKey];
  }
  if (Array.isArray(payload.data) && payload.data.every(isManagedUser)) {
    return payload.data;
  }
  throw new Error(`The API returned an unexpected ${resourceKey} format.`);
}

function formatDate(value: string | Date | undefined): string {
  if (!value) return "Not provided";
  const date = new Date(value);
  if (Number.isNaN(date.valueOf())) return "Not provided";
  return new Intl.DateTimeFormat("en", { dateStyle: "medium" }).format(date);
}

export function UserTable() {
  const [result, setResult] = useState<UserTableResult>({ status: "loading" });
  const [actionError, setActionError] = useState("");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);

  useEffect(() => {
    const controller = new AbortController();
    api
      .get<unknown>("/users", { signal: controller.signal })
      .then(({ data }) => {
        setResult({ status: "success", users: extractRows(data, "users") });
      })
      .catch((error) => {
        if (controller.signal.aborted) return;
        setResult({
          status: "error",
          message: error instanceof Error && error.message.includes("unexpected")
            ? error.message
            : getApiErrorMessage(error, "User management"),
        });
      });

    return () => controller.abort();
  }, []);

  if (result.status === "loading") {
    return <LoadingState label="Loading users..." />;
  }

  if (result.status === "error") {
    return <ErrorState title="User data is unavailable" message={result.message} />;
  }

  if (result.users.length === 0) {
    return (
      <FeatureUnavailable
        name="User directory"
        title="No user records found"
        detail="No user records were returned by the service."
      />
    );
  }

  const filteredUsers = result.users.filter((user) =>
    [user.name, user.email, user.role, user.status]
      .filter(Boolean)
      .some((value) => String(value).toLowerCase().includes(query.toLowerCase())),
  );
  const pageSize = 8;
  const pageCount = Math.max(1, Math.ceil(filteredUsers.length / pageSize));
  const visibleUsers = filteredUsers.slice((page - 1) * pageSize, page * pageSize);

  async function updateUser(id: string | undefined, update: UserUpdate) {
    if (!id) {
      setActionError("This user record does not include an ID and cannot be updated.");
      return;
    }
    setActionError("");
    try {
      await api.patch(`/users/${encodeURIComponent(id)}`, update);
      setResult((current) =>
        current.status === "success"
          ? {
              ...current,
              users: current.users.map((user) =>
                (user.id || user._id) === id ? { ...user, ...update } : user,
              ),
            }
          : current,
      );
    } catch (error) {
      setActionError(getApiErrorMessage(error, "User update"));
    }
  }

  if (filteredUsers.length === 0) {
    return (
      <div className="space-y-4">
        <SearchField query={query} setQuery={setQuery} setPage={setPage} />
        {actionError && <p role="alert" className="text-sm text-destructive">{actionError}</p>}
        <FeatureUnavailable
          name="No matching users"
          title="No matching users"
          detail="Try another name, email address, role, or status."
        />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <SearchField query={query} setQuery={setQuery} setPage={setPage} />
      <div className="overflow-hidden rounded-xl border border-border bg-card">
        <div className="overflow-x-auto">
        <table className="w-full min-w-[620px] border-collapse text-left text-sm">
          <thead className="bg-muted/70 text-xs uppercase tracking-wide text-muted-foreground">
            <tr>
              <th className="px-5 py-3.5 font-semibold">Member</th>
              <th className="px-5 py-3.5 font-semibold">Role</th>
              <th className="px-5 py-3.5 font-semibold">Status</th>
              <th className="px-5 py-3.5 font-semibold">Joined</th>
              <th className="px-5 py-3.5 font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {visibleUsers.map((user, index) => (
              <tr key={user.id || user._id || `${user.email}-${index}`}>
                <td className="px-5 py-4">
                  <p className="font-semibold">{user.name || "Name unavailable"}</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {user.email || "Email unavailable"}
                  </p>
                </td>
                <td className="px-5 py-4 capitalize text-muted-foreground">
                  {user.role || "Unassigned"}
                </td>
                <td className="px-5 py-4">
                  <span className="rounded-full bg-secondary px-2.5 py-1 text-xs font-semibold capitalize">
                    {user.status || (user.isBlocked ? "blocked" : "active")}
                  </span>
                </td>
                <td className="px-5 py-4 text-muted-foreground">
                  {formatDate(user.createdAt)}
                </td>
                <td className="px-5 py-4">
                  <div className="flex flex-wrap gap-2">
                    <select
                      aria-label={`Role for ${user.name || user.email}`}
                      className="h-9 rounded-lg border border-input bg-background px-2 text-xs"
                      value={user.role || "donor"}
                      onChange={(event) => {
                        const role = parseUserRole(event.target.value);
                        if (role) updateUser(user.id || user._id, { role });
                      }}
                    >
                      <option value="donor">Donor</option>
                      <option value="volunteer">Volunteer</option>
                      <option value="admin">Admin</option>
                    </select>
                    <Button
                      type="button"
                      size="sm"
                      variant={user.isBlocked ? "outline" : "ghost"}
                      onClick={() => updateUser(user.id || user._id, { isBlocked: !user.isBlocked })}
                    >
                      {user.isBlocked ? "Unblock" : "Block"}
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        </div>
        <div className="flex flex-col gap-3 border-t border-border px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <p className="text-xs text-muted-foreground">
            Showing {(page - 1) * pageSize + 1}–
            {Math.min(page * pageSize, filteredUsers.length)} of{" "}
            {filteredUsers.length} members
          </p>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={page === 1}
              onClick={() => setPage((current) => Math.max(1, current - 1))}
            >
              <ChevronLeft aria-hidden="true" /> Previous
            </Button>
            <span className="min-w-16 text-center text-xs text-muted-foreground">
              Page {page} of {pageCount}
            </span>
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={page >= pageCount}
              onClick={() => setPage((current) => Math.min(pageCount, current + 1))}
            >
              Next <ChevronRight aria-hidden="true" />
            </Button>
          </div>
        </div>
      </div>
      <p className="border-t border-border px-5 py-3 text-xs text-muted-foreground">
        Role changes and account blocking are enforced by server-side authorization.
      </p>
    </div>
  );
}

function SearchField({
  query,
  setQuery,
  setPage,
}: {
  query: string;
  setQuery: Dispatch<SetStateAction<string>>;
  setPage: Dispatch<SetStateAction<number>>;
}) {
  return (
    <div className="relative max-w-sm">
      <Search
        className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
        aria-hidden="true"
      />
      <label htmlFor="user-search" className="sr-only">
        Search users
      </label>
      <input
        id="user-search"
        type="search"
        value={query}
        onChange={(event) => {
          setQuery(event.target.value);
          setPage(1);
        }}
        placeholder="Search name, email, role..."
        className="h-10 w-full rounded-lg border border-input bg-card pl-10 pr-3 text-sm outline-none focus:border-ring focus:ring-2 focus:ring-ring/20"
      />
    </div>
  );
}
