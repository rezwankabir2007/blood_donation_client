"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { ErrorState, FeatureNotice } from "@/components/feature-state";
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

const fieldClass =
  "h-11 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus:border-ring focus:ring-2 focus:ring-ring/20 aria-[invalid=true]:border-destructive";

export function DonationRequestForm() {
  const router = useRouter();
  const [serverError, setServerError] = useState("");
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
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

  async function onSubmit(values) {
    setServerError("");
    const validation = requestSchema.safeParse(values);
    if (!validation.success) {
      validation.error.issues.forEach((issue) => {
        const field = issue.path[0];
        if (typeof field === "string") {
          setError(field, { type: "manual", message: issue.message });
        }
      });
      return;
    }

    try {
      const { data } = await api.post("/donation-requests", validation.data);
      const requestId = data?.request?.id || data?.id || data?._id;
      if (!requestId) {
        setServerError("The service response did not include a request ID.");
        return;
      }
      router.push(`/donation-requests/${encodeURIComponent(requestId)}`);
    } catch (error) {
      setServerError(getApiErrorMessage(error, "Donation request creation"));
    }
  }

  function fieldError(name) {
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
              {...register("upazila")}
            />
            {fieldError("upazila")}
          </div>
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
          {isSubmitting ? "Submitting..." : "Submit request"}
        </Button>
      </form>

      <div className="space-y-4">
        <FeatureNotice title="Request service not available">
          The form uses the expected request API, but the backend does not
          currently implement request creation or persistence.
        </FeatureNotice>
        <FeatureNotice title="Location dataset not connected">
          District and upazila are plain text until the Bangladesh geocode
          dataset is added.
        </FeatureNotice>
        <p className="text-xs leading-5 text-muted-foreground">
          Please confirm medical details and eligibility with the care provider.
          Lifeline is not an emergency service.
        </p>
      </div>
    </div>
  );
}
