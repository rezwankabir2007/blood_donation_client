"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { ErrorState, FeatureNotice } from "@/components/feature-state";
import { LocationDatalists } from "@/components/location-datalists";
import { api, getApiErrorMessage } from "@/lib/api";

const requestSchema = z.object({
  recipientName: z.string().trim().min(2, "Enter the recipient's name."),
  bloodGroup: z.string().min(1, "Choose a blood group."),
  hospital: z.string().trim().min(2, "Enter the hospital or care center."),
  district: z.string().trim().min(2, "Enter a district."),
  upazila: z.string().trim().min(2, "Enter an upazila."),
  donationDate: z.string().min(1, "Choose a requested donation date."),
  details: z.string().trim().max(1000, "Keep details under 1000 characters."),
});
type RequestFormValues = z.infer<typeof requestSchema>;
type RequestField = keyof RequestFormValues;

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function getString(record: Record<string, unknown>, key: string): string {
  const value = record[key];
  return typeof value === "string" ? value : "";
}

function getSavedRequestId(payload: unknown): string | undefined {
  if (!isRecord(payload)) return undefined;
  const request = isRecord(payload.request) ? payload.request : undefined;
  const nested = isRecord(payload.data) ? payload.data : undefined;
  const candidates = [
    request?.id,
    request?._id,
    payload.id,
    payload._id,
    nested?.id,
    nested?._id,
  ];
  return candidates.find((candidate): candidate is string => typeof candidate === "string");
}

const fieldClass =
  "h-11 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus:border-ring focus:ring-2 focus:ring-ring/20 aria-[invalid=true]:border-destructive";

export function DonationRequestForm({ requestId }: { requestId?: string }) {
  const router = useRouter();
  const [serverError, setServerError] = useState("");
  // One idempotency key per mounted create-form: a retried submit of the
  // same form replays the saved request instead of creating a duplicate,
  // while a brand-new form (new mount) sends a fresh key so genuinely
  // different requests are always allowed.
  const [clientRequestId] = useState(() =>
    typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2, 12)}`,
  );
  const {
    register,
    handleSubmit,
    setError,
    reset,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<RequestFormValues>({
    defaultValues: {
      recipientName: "",
      bloodGroup: "",
      hospital: "",
      district: "",
      upazila: "",
      donationDate: "",
      details: "",
    },
  });

  useEffect(() => {
    if (!requestId) return;
    const controller = new AbortController();
    api
      .get<unknown>(`/donation-requests/${encodeURIComponent(requestId)}`, { signal: controller.signal })
      .then(({ data }) => {
        const payload = isRecord(data) ? data : undefined;
        const candidate = payload?.request || payload?.data || data;
        if (!isRecord(candidate)) {
          throw new Error("The API returned an unexpected donation-request format.");
        }
        reset({
          recipientName: getString(candidate, "recipientName"),
          bloodGroup: getString(candidate, "bloodGroup"),
          hospital: getString(candidate, "hospital"),
          district: getString(candidate, "district"),
          upazila: getString(candidate, "upazila"),
          donationDate: getString(candidate, "donationDate"),
          details:
            getString(candidate, "details") ||
            getString(candidate, "description"),
        });
      })
      .catch((error) => {
        if (!controller.signal.aborted) setServerError(getApiErrorMessage(error, "Donation request"));
      });
    return () => controller.abort();
  }, [requestId, reset]);

  async function onSubmit(values: RequestFormValues) {
    setServerError("");
    const validation = requestSchema.safeParse(values);
    if (!validation.success) {
      validation.error.issues.forEach((issue) => {
        const field = issue.path[0];
        if (typeof field === "string") {
          if (
            field === "recipientName" ||
            field === "bloodGroup" ||
            field === "hospital" ||
            field === "district" ||
            field === "upazila" ||
            field === "donationDate" ||
            field === "details"
          ) {
            setError(field, { type: "manual", message: issue.message });
          }
        }
      });
      return;
    }

    try {
      const { data } = requestId
        ? await api.patch(`/donation-requests/${encodeURIComponent(requestId)}`, validation.data)
        : await api.post("/donation-requests", {
            ...validation.data,
            clientRequestId,
          });
      const savedId = getSavedRequestId(data) || requestId;
      if (!savedId) {
        setServerError("The service response did not include a request ID.");
        return;
      }
      router.push(`/donation-requests/${encodeURIComponent(savedId)}`);
    } catch (error) {
      setServerError(getApiErrorMessage(error, "Donation request creation"));
    }
  }

  function fieldError(name: RequestField) {
    return errors[name]?.message ? (
      <p className="mt-1 text-xs text-destructive">{errors[name].message}</p>
    ) : null;
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[1fr_0.65fr]">
      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="rounded-xl border border-border bg-card p-5 sm:p-7"
      >
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="recipientName" className="mb-2 block text-sm font-semibold">
              Recipient name
            </label>
            <input
              id="recipientName"
              aria-invalid={Boolean(errors.recipientName)}
              className={fieldClass}
              {...register("recipientName")}
            />
            {fieldError("recipientName")}
          </div>
          <div>
            <label htmlFor="bloodGroup" className="mb-2 block text-sm font-semibold">
              Blood group
            </label>
            <select
              id="bloodGroup"
              aria-invalid={Boolean(errors.bloodGroup)}
              className={fieldClass}
              {...register("bloodGroup")}
            >
              <option value="">Select a blood group</option>
              {["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].map((group) => (
                <option key={group} value={group}>{group}</option>
              ))}
            </select>
            {fieldError("bloodGroup")}
          </div>
          <div>
            <label htmlFor="hospital" className="mb-2 block text-sm font-semibold">
              Hospital or care center
            </label>
            <input
              id="hospital"
              aria-invalid={Boolean(errors.hospital)}
              className={fieldClass}
              {...register("hospital")}
            />
            {fieldError("hospital")}
          </div>
          <div>
            <label htmlFor="donationDate" className="mb-2 block text-sm font-semibold">
              Requested donation date
            </label>
            <input
              id="donationDate"
              type="date"
              aria-invalid={Boolean(errors.donationDate)}
              className={fieldClass}
              {...register("donationDate")}
            />
            {fieldError("donationDate")}
          </div>
          <div>
            <label htmlFor="district" className="mb-2 block text-sm font-semibold">
              District
            </label>
            <input
              id="district"
              aria-invalid={Boolean(errors.district)}
              className={fieldClass}
              list="lifeline-districts"
              {...register("district")}
            />
            {fieldError("district")}
          </div>
          <div>
            <label htmlFor="upazila" className="mb-2 block text-sm font-semibold">
              Upazila
            </label>
            <input
              id="upazila"
              aria-invalid={Boolean(errors.upazila)}
              className={fieldClass}
              list="lifeline-upazilas"
              {...register("upazila")}
            />
            {fieldError("upazila")}
          </div>
          <LocationDatalists district={watch("district")} />
          <div className="sm:col-span-2">
            <label htmlFor="details" className="mb-2 block text-sm font-semibold">
              Additional details <span className="font-normal text-muted-foreground">(optional)</span>
            </label>
            <textarea
              id="details"
              rows={4}
              aria-invalid={Boolean(errors.details)}
              className="w-full resize-y rounded-lg border border-input bg-background px-3 py-2.5 text-sm outline-none focus:border-ring focus:ring-2 focus:ring-ring/20 aria-[invalid=true]:border-destructive"
              {...register("details")}
            />
            {fieldError("details")}
          </div>
        </div>
        {serverError && (
          <div className="mt-5">
            <ErrorState title="Request not submitted" message={serverError} />
          </div>
        )}
        <Button type="submit" className="mt-6" disabled={isSubmitting}>
          {isSubmitting ? "Saving..." : requestId ? "Save changes" : "Submit request"}
        </Button>
      </form>

      <div className="space-y-4">
        <FeatureNotice title="How requests are used">
          Submit accurate recipient, hospital, and location details. Donor
          availability must be confirmed directly with the care provider.
        </FeatureNotice>
        <p className="text-xs leading-5 text-muted-foreground">
          Please confirm medical details and eligibility with the care provider.
          Lifeline is not an emergency service.
        </p>
      </div>
    </div>
  );
}
