"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Search, MapPin, Droplet, UserRound, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { LocationDatalists } from "@/components/location-datalists";
import {
  ErrorState,
  FeatureUnavailable,
  LoadingState,
} from "@/components/feature-state";
import { api, getApiErrorMessage } from "@/lib/api";
import type { Donor, Pagination } from "@/lib/types";

const searchSchema = z
  .object({
    bloodGroup: z.string().optional(),
    district: z.string().trim().optional(),
    upazila: z.string().trim().optional(),
  })
  .refine(
    ({ bloodGroup, district, upazila }) =>
      Boolean(bloodGroup || district || upazila),
    { message: "Choose a blood group or enter a location to search." },
  );

type SearchFilters = {
  bloodGroup?: string;
  district?: string;
  upazila?: string;
};
type SearchFormValues = z.infer<typeof searchSchema>;
type SearchState =
  | { status: "idle" | "loading" }
  | { status: "error"; message: string }
  | {
      status: "success";
      donors: Donor[];
      pagination?: Pagination;
      filters: SearchFilters;
    };

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function isDonor(value: unknown): value is Donor {
  return (
    isRecord(value) &&
    ["id", "_id", "name", "bloodGroup", "district", "upazila", "availability"].every(
      (key) => value[key] === undefined || typeof value[key] === "string",
    )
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

function extractDonors(payload: unknown): Donor[] {
  if (Array.isArray(payload) && payload.every(isDonor)) return payload;
  if (!isRecord(payload)) {
    throw new Error("The API returned an unexpected donor-search format.");
  }
  if (Array.isArray(payload.donors) && payload.donors.every(isDonor)) {
    return payload.donors;
  }
  if (Array.isArray(payload.data) && payload.data.every(isDonor)) {
    return payload.data;
  }
  throw new Error("The API returned an unexpected donor-search format.");
}

export function DonorSearch() {
  const [searchState, setSearchState] = useState<SearchState>({ status: "idle" });
  const {
    register,
    handleSubmit,
    setError,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<SearchFormValues>({
    defaultValues: { bloodGroup: "", district: "", upazila: "" },
  });

  async function searchDonors(filters: SearchFilters, page = 1) {
    setSearchState({ status: "loading" });

    try {
      const { data } = await api.get<unknown>("/donors/search", {
        params: { ...filters, page, limit: 12 },
      });
      const payload = isRecord(data) ? data : undefined;
      setSearchState({
        status: "success",
        donors: extractDonors(data),
        pagination: isPagination(payload?.pagination)
          ? payload.pagination
          : undefined,
        filters,
      });
    } catch (error) {
      setSearchState({
        status: "error",
        message: error instanceof Error && error.message.includes("unexpected")
          ? error.message
          : getApiErrorMessage(error, "Donor search"),
      });
    }
  }

  async function onSubmit(values: SearchFormValues) {
    const validation = searchSchema.safeParse(values);
    if (!validation.success) {
      setError("root.search", {
        message: validation.error.issues[0]?.message || "Check your search details.",
      });
      return;
    }

    const filters: SearchFilters = {};
    if (validation.data.bloodGroup) filters.bloodGroup = validation.data.bloodGroup;
    if (validation.data.district) filters.district = validation.data.district;
    if (validation.data.upazila) filters.upazila = validation.data.upazila;
    await searchDonors(filters);
  }

  const currentPage =
    searchState.status === "success" ? searchState.pagination?.page || 1 : 1;
  const totalPages =
    searchState.status === "success"
      ? Math.max(searchState.pagination?.totalPages || 1, 1)
      : 1;

  return (
    <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr]">
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="h-fit rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6"
        noValidate
      >
        <h2 className="text-lg font-semibold">Search your community</h2>
        <p className="mt-1 text-sm leading-6 text-muted-foreground">
          Narrow by blood group or location. We never show sample donor records.
        </p>

        <div className="mt-6 space-y-5">
          <div>
            <label htmlFor="bloodGroup" className="mb-2 block text-sm font-semibold">
              Blood group
            </label>
            <select
              id="bloodGroup"
              className="h-11 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus:border-ring focus:ring-2 focus:ring-ring/20"
              {...register("bloodGroup")}
            >
              <option value="">Any blood group</option>
              {["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].map((group) => (
                <option key={group} value={group}>
                  {group}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="district" className="mb-2 block text-sm font-semibold">
              District
            </label>
            <input
              id="district"
              placeholder="Enter district"
              className="h-11 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus:border-ring focus:ring-2 focus:ring-ring/20"
              list="lifeline-districts"
              {...register("district")}
            />
          </div>
          <div>
            <label htmlFor="upazila" className="mb-2 block text-sm font-semibold">
              Upazila
            </label>
            <input
              id="upazila"
              placeholder="Enter upazila"
              className="h-11 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus:border-ring focus:ring-2 focus:ring-ring/20"
              list="lifeline-upazilas"
              {...register("upazila")}
            />
          </div>
          <LocationDatalists district={watch("district")} />
          {errors.root?.search && (
            <p role="alert" className="text-sm text-destructive">
              {errors.root.search.message}
            </p>
          )}
          <Button type="submit" className="h-11 w-full" disabled={isSubmitting}>
            <Search aria-hidden="true" /> Search donors
          </Button>
        </div>
      </form>

      <section aria-live="polite" aria-label="Donor search results">
        {searchState.status === "idle" && (
          <div className="flex min-h-72 flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card px-8 py-12 text-center">
            <span className="grid size-12 place-items-center rounded-2xl bg-secondary text-primary">
              <MapPin className="size-5" aria-hidden="true" />
            </span>
            <h2 className="mt-4 font-semibold">Your search starts here</h2>
            <p className="mt-2 max-w-sm text-sm leading-6 text-muted-foreground">
              Choose a blood group or enter a district or upazila to look for
              registered donors.
            </p>
          </div>
        )}
        {searchState.status === "loading" && (
          <LoadingState label="Searching registered donors..." />
        )}
        {searchState.status === "error" && (
          <ErrorState title="Donor search is unavailable" message={searchState.message} />
        )}
        {searchState.status === "success" && searchState.donors.length === 0 && (
          <FeatureUnavailable
            name="Matching donors"
            title="No matching donors found"
            detail="No registered donors matched those filters."
          />
        )}
        {searchState.status === "success" && searchState.donors.length > 0 && (
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              {searchState.pagination?.total ?? searchState.donors.length} registered donors found
            </p>
            <div className="grid gap-4 sm:grid-cols-2">
              {searchState.donors.map((donor, index) => (
                <article
                  key={donor.id || donor._id || `${donor.name || "donor"}-${index}`}
                  className="rounded-2xl border border-border bg-card p-5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span className="grid size-10 place-items-center rounded-full bg-secondary text-secondary-foreground">
                        <UserRound className="size-5" aria-hidden="true" />
                      </span>
                      <div>
                        <h3 className="font-semibold">{donor.name || "Donor"}</h3>
                        <p className="text-xs text-muted-foreground">
                          {[donor.upazila, donor.district].filter(Boolean).join(", ") ||
                            "Location not provided"}
                        </p>
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1 rounded-full bg-primary/8 px-2.5 py-1 text-xs font-bold text-primary">
                      <Droplet className="size-3 fill-current" aria-hidden="true" />
                      {donor.bloodGroup || "—"}
                    </span>
                  </div>
                  {donor.availability && (
                    <p className="mt-4 flex items-center gap-2 text-xs text-muted-foreground">
                      <span className="size-2 rounded-full bg-emerald-500" />
                      {donor.availability}
                    </p>
                  )}
                </article>
              ))}
            </div>
            {totalPages > 1 && (
              <div className="flex items-center justify-between gap-3">
                <Button
                  type="button"
                  variant="outline"
                  disabled={currentPage <= 1}
                  onClick={() =>
                    searchDonors(searchState.filters, currentPage - 1)
                  }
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
                  onClick={() =>
                    searchDonors(searchState.filters, currentPage + 1)
                  }
                >
                  Next
                </Button>
              </div>
            )}
          </div>
        )}
        <p className="mt-4 flex items-start gap-2 text-xs leading-5 text-muted-foreground">
          <AlertCircle className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
          Donor availability and medical eligibility must be confirmed directly.
        </p>
      </section>
    </div>
  );
}
