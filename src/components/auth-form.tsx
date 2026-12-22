"use client";

import type { ComponentPropsWithoutRef } from "react";
import { useState } from "react";
import { useForm, type UseFormSetError } from "react-hook-form";
import { z } from "zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Eye,
  EyeOff,
  Heart,
  LockKeyhole,
  Mail,
  MapPin,
  UserRound,
  type LucideIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";
import { getPostAuthDestination } from "@/lib/auth-redirect";
import { parseUserRole } from "@/lib/types";

const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address."),
  password: z.string().min(1, "Enter your password."),
});

const registrationSchema = z.object({
  name: z.string().trim().min(2, "Your name must be at least 2 characters."),
  email: z.string().trim().email("Enter a valid email address."),
  password: z.string().min(8, "Use at least 8 characters for your password."),
  bloodGroup: z.string().min(1, "Choose a blood group."),
  district: z.string().trim().min(2, "Enter your district."),
  upazila: z.string().trim().min(2, "Enter your upazila."),
});

type AuthFormValues = z.infer<typeof registrationSchema>;

interface FieldProps extends ComponentPropsWithoutRef<"input"> {
  id: string;
  label: string;
  icon: LucideIcon;
  error?: string;
}

function Field({ id, label, icon: Icon, error, ...props }: FieldProps) {
  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-sm font-semibold">
        {label}
      </label>
      <div className="relative">
        <Icon
          className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
          aria-hidden="true"
        />
        <input
          id={id}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          className="h-12 w-full rounded-lg border border-input bg-background pl-10 pr-3.5 text-sm outline-none transition focus:border-ring focus:ring-2 focus:ring-ring/20 aria-[invalid=true]:border-destructive"
          {...props}
        />
      </div>
      {error && (
        <p id={`${id}-error`} className="mt-1.5 text-xs text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}

function setValidationErrors(
  validationError: z.ZodError,
  setError: UseFormSetError<AuthFormValues>,
) {
  validationError.issues.forEach((issue) => {
    const field = issue.path[0];
    if (
      field === "name" ||
      field === "email" ||
      field === "password" ||
      field === "bloodGroup" ||
      field === "district" ||
      field === "upazila"
    ) {
      setError(field, { type: "manual", message: issue.message });
    }
  });
}

export function AuthForm({ mode = "login" }: { mode?: "login" | "register" }) {
  const isRegistration = mode === "register";
  const [passwordVisible, setPasswordVisible] = useState(false);
  const router = useRouter();
  const [serverError, setServerError] = useState("");
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<AuthFormValues>({
    defaultValues: {
      name: "",
      email: "",
      password: "",
      bloodGroup: "",
      district: "",
      upazila: "",
    },
  });

  async function onSubmit(values: AuthFormValues) {
    setServerError("");
    try {
      let result;
      if (isRegistration) {
        const validation = registrationSchema.safeParse(values);
        if (!validation.success) {
          setValidationErrors(validation.error, setError);
          return;
        }
        result = await authClient.signUp.email(validation.data);
      } else {
        const validation = loginSchema.safeParse(values);
        if (!validation.success) {
          setValidationErrors(validation.error, setError);
          return;
        }
        result = await authClient.signIn.email(validation.data);
      }

      if (result.error) {
        setServerError(result.error.message || "Authentication failed. Try again.");
        return;
      }

      const callbackURL = new URLSearchParams(window.location.search).get(
        "callbackURL",
      );
      router.replace(
        getPostAuthDestination(
          callbackURL,
          parseUserRole(result.data?.user?.role),
          window.location.origin,
        ),
      );
      router.refresh();
    } catch (error) {
      setServerError(
        error instanceof Error
          ? error.message
          : "The authentication service could not be reached.",
      );
    }
  }

  return (
    <div className="w-full max-w-md">
      <div className="mb-7">
        <span className="grid size-12 place-items-center rounded-xl bg-primary text-primary-foreground">
          <Heart className="size-5 fill-current" aria-hidden="true" />
        </span>
        <h1 className="mt-5 text-3xl font-semibold tracking-[-0.04em]">
          {isRegistration ? "Join the community" : "Welcome back"}
        </h1>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          {isRegistration
            ? "Create an account to get started with Lifeline."
            : "Sign in to continue to your Lifeline account."}
        </p>
      </div>

      <form className="space-y-5" onSubmit={handleSubmit(onSubmit)} noValidate>
        {isRegistration && (
          <Field
            id="name"
            label="Full name"
            icon={UserRound}
            autoComplete="name"
            placeholder="Your name"
            error={errors.name?.message}
            {...register("name")}
          />
        )}
        <Field
          id="email"
          label="Email address"
          icon={Mail}
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          error={errors.email?.message}
          {...register("email")}
        />
        <div>
          <label htmlFor="password" className="mb-2 block text-sm font-semibold">Password</label>
          <div className="relative">
            <LockKeyhole className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <input
              id="password"
              type={passwordVisible ? "text" : "password"}
              autoComplete={isRegistration ? "new-password" : "current-password"}
              placeholder={isRegistration ? "At least 8 characters" : "Your password"}
              aria-invalid={Boolean(errors.password)}
              aria-describedby={errors.password ? "password-error" : undefined}
              className="h-12 w-full rounded-lg border border-input bg-background pl-10 pr-11 text-sm outline-none transition focus:border-ring focus:ring-2 focus:ring-ring/20 aria-[invalid=true]:border-destructive"
              {...register("password")}
            />
            <button
              type="button"
              className="absolute right-2.5 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground"
              aria-label={passwordVisible ? "Hide password" : "Show password"}
              onClick={() => setPasswordVisible((visible) => !visible)}
            >
              {passwordVisible ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
          </div>
          {errors.password && <p id="password-error" className="mt-1.5 text-xs text-destructive">{errors.password.message}</p>}
        </div>
        {isRegistration && (
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="bloodGroup" className="mb-2 block text-sm font-semibold">Blood group</label>
              <select id="bloodGroup" className="h-12 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus:border-ring focus:ring-2 focus:ring-ring/20" {...register("bloodGroup")}>
                <option value="">Select blood group</option>
                {["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].map((group) => <option key={group}>{group}</option>)}
              </select>
              {errors.bloodGroup && <p className="mt-1.5 text-xs text-destructive">{errors.bloodGroup.message}</p>}
            </div>
            <Field id="district" label="District" icon={MapPin} placeholder="District" error={errors.district?.message} {...register("district")} />
            <div className="sm:col-span-2">
              <Field id="upazila" label="Upazila" icon={MapPin} placeholder="Upazila" error={errors.upazila?.message} {...register("upazila")} />
            </div>
          </div>
        )}
        {serverError && (
          <p
            role="alert"
            className="rounded-lg border border-destructive/20 bg-destructive/[0.05] px-3.5 py-3 text-sm text-destructive"
          >
            {serverError}
          </p>
        )}
        <Button type="submit" className="h-12 w-full" disabled={isSubmitting}>
          {isSubmitting
            ? "Please wait..."
            : isRegistration
              ? "Create account"
              : "Sign in"}
          {!isSubmitting && <ArrowRight aria-hidden="true" />}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        {isRegistration ? "Already part of Lifeline?" : "New to Lifeline?"}{" "}
        <Link
          className="font-semibold text-primary hover:underline"
          href={isRegistration ? "/login" : "/register"}
        >
          {isRegistration ? "Sign in" : "Create an account"}
        </Link>
      </p>
      {isRegistration && (
        <p className="mt-5 rounded-lg bg-muted px-4 py-3 text-xs leading-5 text-muted-foreground">
          Public registration creates a donor account. Admin and volunteer roles
          can only be assigned through authorized account management.
        </p>
      )}
    </div>
  );
}
