"use client";

import type { ComponentPropsWithoutRef } from "react";
import { useState } from "react";
import { useForm, type UseFormSetError } from "react-hook-form";
import { z } from "zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Check,
  Eye,
  EyeOff,
  Heart,
  Lock,
  LockKeyhole,
  Mail,
  MapPin,
  UserRound,
  X,
  type LucideIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { LocationDatalists } from "@/components/location-datalists";
import { authClient } from "@/lib/auth-client";
import { getPostAuthDestination } from "@/lib/auth-redirect";
import {
  checkPassword,
  getPasswordStrength,
  signupPasswordSchema,
  type PasswordStrength,
} from "@/lib/password-validation";
import { parseUserRole } from "@/lib/types";

const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address."),
  password: z.string().min(1, "Enter your password."),
});

const registrationSchema = z
  .object({
    name: z.string().trim().min(2, "Your name must be at least 2 characters."),
    email: z.string().trim().email("Enter a valid email address."),
    password: signupPasswordSchema,
    confirmPassword: z.string().min(1, "Re-enter your password."),
    bloodGroup: z.string().min(1, "Choose a blood group."),
    district: z.string().trim().min(2, "Enter your district."),
    upazila: z.string().trim().min(2, "Enter your upazila."),
  })
  .refine((values) => values.password === values.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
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

const strengthAppearance: Record<
  PasswordStrength,
  { bar: string; text: string }
> = {
  weak: { bar: "bg-destructive", text: "text-destructive" },
  medium: {
    bar: "bg-amber-500",
    text: "text-amber-600 dark:text-amber-500",
  },
  strong: {
    bar: "bg-emerald-500",
    text: "text-emerald-600 dark:text-emerald-500",
  },
};

function strengthSegments(level: PasswordStrength): number {
  return level === "weak" ? 1 : level === "medium" ? 2 : 3;
}

function strengthLabel(level: PasswordStrength): string {
  return level === "weak"
    ? "Weak"
    : level === "medium"
      ? "Medium"
      : "Strong";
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
      field === "confirmPassword" ||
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
  const [confirmPasswordVisible, setConfirmPasswordVisible] = useState(false);
  const router = useRouter();
  const [serverError, setServerError] = useState("");
  const {
    register,
    handleSubmit,
    setError,
    clearErrors,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<AuthFormValues>({
    defaultValues: {
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
      bloodGroup: "",
      district: "",
      upazila: "",
    },
  });

  const watchedPassword = watch("password") ?? "";
  const watchedConfirmPassword = watch("confirmPassword") ?? "";
  const passwordCheck = checkPassword(watchedPassword);
  const passwordStrength = getPasswordStrength(watchedPassword);
  const passwordsMatch =
    watchedPassword.length > 0 && watchedPassword === watchedConfirmPassword;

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
        const {
          name,
          email,
          password,
          bloodGroup,
          district,
          upazila,
        } = validation.data;
        result = await authClient.signUp.email({
          name,
          email,
          password,
          bloodGroup,
          district,
          upazila,
        });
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
              placeholder={isRegistration ? "8+ characters, upper & lower, number, symbol" : "Your password"}
              aria-invalid={Boolean(errors.password)}
              aria-describedby={
                [
                  errors.password ? "password-error" : null,
                  isRegistration ? "password-requirements" : null,
                ]
                  .filter(Boolean)
                  .join(" ") || undefined
              }
              className="h-12 w-full rounded-lg border border-input bg-background pl-10 pr-11 text-sm outline-none transition focus:border-ring focus:ring-2 focus:ring-ring/20 aria-[invalid=true]:border-destructive"
              {...register("password", {
                onChange: () => clearErrors("password"),
              })}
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
          {isRegistration && watchedPassword.length > 0 && (
            <div className="mt-2.5 flex items-center gap-2.5">
              <div className="flex flex-1 gap-1" aria-hidden="true">
                {[0, 1, 2].map((segment) => (
                  <span
                    key={segment}
                    className={`h-1.5 flex-1 rounded-full transition-colors ${
                      segment < strengthSegments(passwordStrength.level)
                        ? strengthAppearance[passwordStrength.level].bar
                        : "bg-muted"
                    }`}
                  />
                ))}
              </div>
              <span
                aria-live="polite"
                className={`text-xs font-bold uppercase tracking-wide ${strengthAppearance[passwordStrength.level].text}`}
              >
                {strengthLabel(passwordStrength.level)}
              </span>
            </div>
          )}
          {isRegistration && (
            <ul
              id="password-requirements"
              className="mt-3 grid gap-1.5 sm:grid-cols-2"
            >
              {passwordCheck.results.map((rule) => (
                <li
                  key={rule.id}
                  className={`flex items-center gap-2 text-xs ${
                    rule.passed
                      ? "text-emerald-600 dark:text-emerald-500"
                      : "text-muted-foreground"
                  }`}
                >
                  {rule.passed ? (
                    <Check className="size-3.5 shrink-0" aria-hidden="true" />
                  ) : (
                    <X className="size-3.5 shrink-0 opacity-60" aria-hidden="true" />
                  )}
                  {rule.label}
                </li>
              ))}
            </ul>
          )}
          {errors.password && <p id="password-error" className="mt-1.5 text-xs text-destructive">{errors.password.message}</p>}
        </div>
        {isRegistration && (
          <div>
            <label htmlFor="confirmPassword" className="mb-2 block text-sm font-semibold">
              Confirm password
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
              <input
                id="confirmPassword"
                type={confirmPasswordVisible ? "text" : "password"}
                autoComplete="new-password"
                placeholder="Re-enter your password"
                aria-invalid={Boolean(errors.confirmPassword)}
                aria-describedby={
                  [
                    errors.confirmPassword ? "confirmPassword-error" : null,
                    !errors.confirmPassword && watchedConfirmPassword.length > 0
                      ? "confirmPassword-match"
                      : null,
                  ]
                    .filter(Boolean)
                    .join(" ") || undefined
                }
                className="h-12 w-full rounded-lg border border-input bg-background pl-10 pr-11 text-sm outline-none transition focus:border-ring focus:ring-2 focus:ring-ring/20 aria-[invalid=true]:border-destructive"
                {...register("confirmPassword", {
                  validate: (value, formValues) =>
                    value === formValues.password ||
                    "Passwords do not match.",
                  onChange: () => clearErrors("confirmPassword"),
                })}
              />
              <button
                type="button"
                className="absolute right-2.5 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground"
                aria-label={
                  confirmPasswordVisible ? "Hide password" : "Show password"
                }
                onClick={() =>
                  setConfirmPasswordVisible((visible) => !visible)
                }
              >
                {confirmPasswordVisible ? (
                  <EyeOff className="size-4" />
                ) : (
                  <Eye className="size-4" />
                )}
              </button>
            </div>
            {!errors.confirmPassword &&
              watchedConfirmPassword.length > 0 &&
              watchedPassword.length > 0 && (
                <p
                  id="confirmPassword-match"
                  className={`mt-1.5 flex items-center gap-1.5 text-xs ${
                    passwordsMatch
                      ? "text-emerald-600 dark:text-emerald-500"
                      : "text-muted-foreground"
                  }`}
                >
                  {passwordsMatch ? (
                    <>
                      <Check className="size-3.5" aria-hidden="true" />
                      Passwords match
                    </>
                  ) : (
                    <>
                      <X className="size-3.5" aria-hidden="true" />
                      Passwords do not match yet
                    </>
                  )}
                </p>
              )}
            {errors.confirmPassword && (
              <p id="confirmPassword-error" className="mt-1.5 text-xs text-destructive">
                {errors.confirmPassword.message}
              </p>
            )}
          </div>
        )}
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
            <Field id="district" label="District" icon={MapPin} placeholder="District" list="lifeline-districts" error={errors.district?.message} {...register("district")} />
            <div className="sm:col-span-2">
              <Field id="upazila" label="Upazila" icon={MapPin} placeholder="Upazila" list="lifeline-upazilas" error={errors.upazila?.message} {...register("upazila")} />
            </div>
            <LocationDatalists district={watch("district")} />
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
