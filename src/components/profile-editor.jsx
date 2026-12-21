"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { FeatureNotice } from "@/components/feature-state";
import { api, getApiErrorMessage } from "@/lib/api";
import { authClient } from "@/lib/auth-client";

const profileSchema = z.object({
  name: z.string().trim().min(2, "Your name must be at least 2 characters."),
  bloodGroup: z.string().optional(),
  district: z.string().trim().optional(),
  upazila: z.string().trim().optional(),
});

export function ProfileEditor() {
  const { data: session } = authClient.useSession();
  const [message, setMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const {
    register,
    handleSubmit,
    setError,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({ defaultValues: { name: "", bloodGroup: "", district: "", upazila: "" } });

  useEffect(() => {
    if (session?.user) {
      reset({
        name: session.user.name || "",
        bloodGroup: session.user.bloodGroup || "",
        district: session.user.district || "",
        upazila: session.user.upazila || "",
      });
    }
  }, [reset, session?.user]);

  async function onSubmit(values) {
    setMessage("");
    setErrorMessage("");
    const validation = profileSchema.safeParse(values);
    if (!validation.success) {
      setError("name", {
        type: "manual",
        message: validation.error.issues[0]?.message || "Check your name.",
      });
      return;
    }

    try {
      await api.patch("/users/me", validation.data);
      setMessage("Your profile was updated.");
    } catch (error) {
      setErrorMessage(getApiErrorMessage(error, "Profile editing"));
    }
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[1fr_0.8fr]">
      <form
        className="rounded-xl border border-border bg-card p-5 sm:p-6"
        onSubmit={handleSubmit(onSubmit)}
        noValidate
      >
        <h2 className="text-lg font-semibold">Account details</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Your sign-in details come from your Lifeline account.
        </p>
        <div className="mt-6 space-y-5">
          <div>
            <label htmlFor="profile-name" className="mb-2 block text-sm font-semibold">
              Full name
            </label>
            <input
              id="profile-name"
              aria-invalid={Boolean(errors.name)}
              className="h-11 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus:border-ring focus:ring-2 focus:ring-ring/20 aria-[invalid=true]:border-destructive"
              {...register("name")}
            />
            {errors.name && (
              <p className="mt-1 text-xs text-destructive">{errors.name.message}</p>
            )}
          </div>
          <div>
            <label htmlFor="profile-email" className="mb-2 block text-sm font-semibold">
              Email address
            </label>
            <input
              id="profile-email"
              type="email"
              readOnly
              value={session?.user?.email || ""}
              className="h-11 w-full rounded-lg border border-input bg-muted px-3 text-sm text-muted-foreground"
            />
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="profile-blood-group" className="mb-2 block text-sm font-semibold">Blood group</label>
              <select id="profile-blood-group" className="h-11 w-full rounded-lg border border-input bg-background px-3 text-sm" {...register("bloodGroup")}>
                <option value="">Not specified</option>
                {["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].map((group) => <option key={group}>{group}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="profile-district" className="mb-2 block text-sm font-semibold">District</label>
              <input id="profile-district" className="h-11 w-full rounded-lg border border-input bg-background px-3 text-sm" {...register("district")} />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="profile-upazila" className="mb-2 block text-sm font-semibold">Upazila</label>
              <input id="profile-upazila" className="h-11 w-full rounded-lg border border-input bg-background px-3 text-sm" {...register("upazila")} />
            </div>
          </div>
          {message && <p role="status" className="text-sm text-emerald-700">{message}</p>}
          {errorMessage && <p role="alert" className="text-sm text-destructive">{errorMessage}</p>}
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Saving..." : "Save changes"}
          </Button>
        </div>
      </form>

      <div className="space-y-4">
        <FeatureNotice title="Profile details">
          Profile changes are saved to your Lifeline account. Medical eligibility
          and donor availability must be confirmed directly.
        </FeatureNotice>
        <FeatureNotice title="Profile image upload is not connected">
          ImageBB credentials are server-side only. Add a protected upload
          endpoint before enabling image selection here.
        </FeatureNotice>
      </div>
    </div>
  );
}
