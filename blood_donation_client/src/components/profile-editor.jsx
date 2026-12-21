"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { FeatureNotice } from "@/components/feature-state";
import { api, getApiErrorMessage } from "@/lib/api";
import { authClient } from "@/lib/auth-client";

const profileSchema = z.object({
  name: z.string().trim().min(2, "Your name must be at least 2 characters."),
});

export function ProfileEditor() {
  const { data: session } = authClient.useSession();
  const [message, setMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({ defaultValues: { name: session?.user?.name || "" } });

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
          {message && <p role="status" className="text-sm text-emerald-700">{message}</p>}
          {errorMessage && <p role="alert" className="text-sm text-destructive">{errorMessage}</p>}
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Saving..." : "Save changes"}
          </Button>
        </div>
      </form>

      <div className="space-y-4">
        <FeatureNotice title="Profile API not available">
          Profile changes are sent to the expected account endpoint, but the
          server currently has no user-profile API.
        </FeatureNotice>
        <FeatureNotice title="Profile image upload is not connected">
          ImageBB credentials are server-side only. Add a protected upload
          endpoint before enabling image selection here.
        </FeatureNotice>
      </div>
    </div>
  );
}
