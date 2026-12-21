"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Heart, LockKeyhole, Mail, UserRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";

const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address."),
  password: z.string().min(1, "Enter your password."),
});

const registrationSchema = z.object({
  name: z.string().trim().min(2, "Your name must be at least 2 characters."),
  email: z.string().trim().email("Enter a valid email address."),
  password: z.string().min(8, "Use at least 8 characters for your password."),
});

function Field({ id, label, icon: Icon, error, ...props }) {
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

export function AuthForm({ mode = "login" }) {
  const isRegistration = mode === "register";
  const router = useRouter();
  const [serverError, setServerError] = useState("");
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: { name: "", email: "", password: "" },
  });

  async function onSubmit(values) {
    setServerError("");
    const schema = isRegistration ? registrationSchema : loginSchema;
    const validation = schema.safeParse(values);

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
      const result = isRegistration
        ? await authClient.signUp.email(validation.data)
        : await authClient.signIn.email(validation.data);

      if (result.error) {
        setServerError(result.error.message || "Authentication failed. Try again.");
        return;
      }

      router.replace("/dashboard");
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
        <Field
          id="password"
          label="Password"
          icon={LockKeyhole}
          type="password"
          autoComplete={isRegistration ? "new-password" : "current-password"}
          placeholder={isRegistration ? "At least 8 characters" : "Your password"}
          error={errors.password?.message}
          {...register("password")}
        />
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
          Donor profiles and role assignments are not available until their
          supporting API features are implemented.
        </p>
      )}
    </div>
  );
}
