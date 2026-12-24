"use client";

import type { ChangeEvent } from "react";
import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import axios from "axios";
import { Button } from "@/components/ui/button";
import { FeatureNotice } from "@/components/feature-state";
import { LocationDatalists } from "@/components/location-datalists";
import { api, getApiErrorMessage } from "@/lib/api";
import { authClient } from "@/lib/auth-client";
import {
  isValidBangladeshPhone,
  normalizeBangladeshPhone,
} from "@/lib/bangladesh-phone";

const bloodGroups = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"] as const;
const bloodGroupSet: ReadonlySet<string> = new Set(bloodGroups);
const allowedImageTypes = new Set(["image/jpeg", "image/png", "image/webp"]);
const maxImageSize = 2 * 1024 * 1024;

const profileSchema = z.object({
  name: z.string().trim().min(2, "Your name must be at least 2 characters."),
  phone: z
    .string()
    .max(64, "Phone number is too long.")
    .transform(normalizeBangladeshPhone)
    .refine(
      (value) => value === "" || isValidBangladeshPhone(value),
      "Enter a valid Bangladesh mobile number.",
    ),
  bloodGroup: z.union([z.enum(bloodGroups), z.literal("")]),
  district: z.string().trim().max(100, "District must be 100 characters or less."),
  upazila: z.string().trim().max(100, "Upazila must be 100 characters or less."),
  address: z.string().trim().max(250, "Address must be 250 characters or less."),
  isDonorPublic: z.boolean(),
});
type ProfileFormValues = z.infer<typeof profileSchema>;

function isBloodGroup(value: string): value is ProfileFormValues["bloodGroup"] {
  return value === "" || bloodGroupSet.has(value);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function getString(record: Record<string, unknown>, key: string): string {
  const value = record[key];
  return typeof value === "string" ? value : "";
}

function getProfileErrorMessage(error: unknown, resource: string): string {
  return error instanceof Error && !axios.isAxiosError(error)
    ? error.message
    : getApiErrorMessage(error, resource);
}

export function ProfileEditor() {
  const { data: session, refetch } = authClient.useSession();
  const [message, setMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [profileImageOverride, setProfileImageOverride] = useState<string | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState("");
  const [imageMessage, setImageMessage] = useState("");
  const [imageError, setImageError] = useState("");
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const imageInput = useRef<HTMLInputElement | null>(null);
  const previewURL = useRef<string | null>(null);
  const user = session?.user;
  const {
    register,
    handleSubmit,
    setError,
    reset,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<ProfileFormValues>({
    defaultValues: {
      name: "",
      phone: "",
      bloodGroup: "",
      district: "",
      upazila: "",
      address: "",
      isDonorPublic: false,
    },
  });

  useEffect(() => {
    if (user) {
      reset({
        name: user.name || "",
        phone: user.phone || "",
        bloodGroup:
          typeof user.bloodGroup === "string" && isBloodGroup(user.bloodGroup)
            ? user.bloodGroup
            : "",
        district: user.district || "",
        upazila: user.upazila || "",
        address: user.address || "",
        isDonorPublic: user.isDonorPublic === true,
      });
    }
  }, [reset, user]);

  useEffect(() => {
    return () => {
      if (previewURL.current) URL.revokeObjectURL(previewURL.current);
    };
  }, []);

  function clearImageSelection() {
    if (previewURL.current) URL.revokeObjectURL(previewURL.current);
    previewURL.current = null;
    setImageFile(null);
    setImagePreview("");
  }

  async function onSubmit(values: ProfileFormValues) {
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
      const { data } = await api.patch<{ user?: unknown }>("/users/me", validation.data);
      if (!isRecord(data.user)) {
        throw new Error("The service did not return the saved profile.");
      }

      const savedBloodGroup = getString(data.user, "bloodGroup");
      reset({
        name: getString(data.user, "name"),
        phone: getString(data.user, "phone"),
        bloodGroup: isBloodGroup(savedBloodGroup) ? savedBloodGroup : "",
        district: getString(data.user, "district"),
        upazila: getString(data.user, "upazila"),
        address: getString(data.user, "address"),
        isDonorPublic: data.user.isDonorPublic === true,
      });
      setMessage("Your profile was updated.");
      try {
        await refetch({ query: { disableCookieCache: true } });
      } catch {
        setMessage(
          "Your profile was saved. Reload the page if your account details still look out of date.",
        );
      }
    } catch (error) {
      setErrorMessage(
        getProfileErrorMessage(error, "Profile editing"),
      );
    }
  }

  function onImageSelected(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0] || null;
    setImageError("");
    setImageMessage("");
    clearImageSelection();

    if (!file) return;
    if (!allowedImageTypes.has(file.type)) {
      setImageError("Choose a JPEG, PNG, or WebP image.");
      event.target.value = "";
      return;
    }
    if (file.size === 0 || file.size > maxImageSize) {
      setImageError("Choose an image smaller than 2 MB.");
      event.target.value = "";
      return;
    }
    previewURL.current = URL.createObjectURL(file);
    setImageFile(file);
    setImagePreview(previewURL.current);
  }

  async function uploadImage() {
    if (!imageFile || isUploadingImage) return;
    setImageError("");
    setImageMessage("");
    setIsUploadingImage(true);
    try {
      const { data } = await api.post<{ user?: unknown }>("/users/me/image", imageFile, {
        headers: { "Content-Type": imageFile.type },
      });
      const updatedUser = isRecord(data.user) ? data.user : undefined;
      if (!updatedUser || typeof updatedUser.image !== "string") {
        throw new Error("The service did not return the saved profile image.");
      }

      setProfileImageOverride(updatedUser.image);
      clearImageSelection();
      if (imageInput.current) imageInput.current.value = "";
      setImageMessage("Your profile image was updated.");
      try {
        await refetch({ query: { disableCookieCache: true } });
      } catch {
        setImageMessage(
          "Your profile image was saved. Reload the page if your account details still look out of date.",
        );
      }
    } catch (error) {
      setImageError(
        getProfileErrorMessage(error, "Profile image upload"),
      );
    } finally {
      setIsUploadingImage(false);
    }
  }

  const visibleImage =
    imagePreview || profileImageOverride || user?.image || "";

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
          <div className="flex flex-wrap items-center gap-4">
            <div
              aria-label={visibleImage ? "Profile image preview" : "No profile image"}
              role="img"
              className="size-16 rounded-full border border-border bg-muted bg-cover bg-center"
              style={{
                backgroundImage: visibleImage
                  ? `url(${JSON.stringify(visibleImage)})`
                  : undefined,
              }}
            />
            <div className="min-w-0 flex-1">
              <label htmlFor="profile-image" className="mb-2 block text-sm font-semibold">
                Profile image
              </label>
              <input
                ref={imageInput}
                id="profile-image"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={onImageSelected}
                className="block w-full text-sm file:mr-3 file:rounded-md file:border-0 file:bg-secondary file:px-3 file:py-2 file:text-xs file:font-semibold file:text-secondary-foreground"
              />
              <p className="mt-1 text-xs text-muted-foreground">
                JPEG, PNG, or WebP; maximum 2 MB.
              </p>
            </div>
            <Button
              type="button"
              variant="outline"
              disabled={!imageFile || isUploadingImage}
              onClick={uploadImage}
            >
              {isUploadingImage ? "Uploading..." : "Upload image"}
            </Button>
          </div>
          {imageMessage && <p role="status" className="text-sm text-emerald-700">{imageMessage}</p>}
          {imageError && <p role="alert" className="text-sm text-destructive">{imageError}</p>}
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
          <div>
            <label htmlFor="profile-phone" className="mb-2 block text-sm font-semibold">Phone</label>
            <input
              id="profile-phone"
              type="tel"
              autoComplete="tel"
              aria-invalid={Boolean(errors.phone)}
              className="h-11 w-full rounded-lg border border-input bg-background px-3 text-sm aria-[invalid=true]:border-destructive"
              {...register("phone")}
            />
            {errors.phone && <p className="mt-1 text-xs text-destructive">{errors.phone.message}</p>}
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="profile-blood-group" className="mb-2 block text-sm font-semibold">Blood group</label>
              <select id="profile-blood-group" className="h-11 w-full rounded-lg border border-input bg-background px-3 text-sm" {...register("bloodGroup")}>
                <option value="">Not specified</option>
                {bloodGroups.map((group) => <option key={group}>{group}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="profile-district" className="mb-2 block text-sm font-semibold">District</label>
              <input id="profile-district" className="h-11 w-full rounded-lg border border-input bg-background px-3 text-sm" list="lifeline-districts" {...register("district")} />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="profile-upazila" className="mb-2 block text-sm font-semibold">Upazila</label>
              <input id="profile-upazila" className="h-11 w-full rounded-lg border border-input bg-background px-3 text-sm" list="lifeline-upazilas" {...register("upazila")} />
            </div>
            <LocationDatalists district={watch("district")} />
            <div className="sm:col-span-2">
              <label htmlFor="profile-address" className="mb-2 block text-sm font-semibold">Address</label>
              <textarea
                id="profile-address"
                rows={3}
                aria-invalid={Boolean(errors.address)}
                className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm aria-[invalid=true]:border-destructive"
                {...register("address")}
              />
              {errors.address && <p className="mt-1 text-xs text-destructive">{errors.address.message}</p>}
            </div>
          </div>
          <label className="flex items-start gap-3 rounded-lg border border-border p-4">
            <input
              type="checkbox"
              className="mt-1 size-4 accent-primary"
              {...register("isDonorPublic")}
            />
            <span>
              <span className="block text-sm font-semibold">
                Include me in public donor search
              </span>
              <span className="mt-1 block text-xs leading-5 text-muted-foreground">
                When enabled, your name, blood group, district, and upazila may
                appear in search results. This does not confirm current
                availability. Your phone, email, and address stay private.
              </span>
            </span>
          </label>
          {message && <p role="status" className="text-sm text-emerald-700">{message}</p>}
          {errorMessage && <p role="alert" className="text-sm text-destructive">{errorMessage}</p>}
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Saving..." : "Save changes"}
          </Button>
        </div>
      </form>

      <div className="space-y-4">
        <FeatureNotice title="Profile details">
          Editable contact and donation details are saved to your Lifeline account.
          Medical eligibility and donor availability must be confirmed directly.
        </FeatureNotice>
        <FeatureNotice title="Profile image privacy">
          Images are uploaded through the protected service. Do not upload
          sensitive medical documents or information.
        </FeatureNotice>
      </div>
    </div>
  );
}
