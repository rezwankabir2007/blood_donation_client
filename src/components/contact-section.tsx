"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { CheckCircle2, Phone, Send, TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { api, getApiErrorMessage } from "@/lib/api";

// Support line shown on the homepage. Replace the placeholder with the
// project team's real number (or set NEXT_PUBLIC_CONTACT_PHONE) before
// release; it is documented as a manual task in the README.
export const CONTACT_PHONE =
  process.env.NEXT_PUBLIC_CONTACT_PHONE || "+880 1700-000000";
const CONTACT_PHONE_HREF = `tel:${CONTACT_PHONE.replace(/[^+\d]/g, "")}`;

const contactSchema = z.object({
  name: z.string().trim().min(2, "Enter your name."),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email("Enter a valid email address.")
    .max(200, "Keep the email under 200 characters."),
  message: z
    .string()
    .trim()
    .min(10, "Tell us a little more (at least 10 characters).")
    .max(2000, "Keep your message under 2000 characters."),
});
type ContactValues = z.infer<typeof contactSchema>;
type ContactField = keyof ContactValues;

type Feedback = { kind: "success" | "error"; text: string } | null;

const fieldClass =
  "h-11 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus:border-ring focus:ring-2 focus:ring-ring/20 aria-[invalid=true]:border-destructive";

export function ContactSection() {
  const [feedback, setFeedback] = useState<Feedback>(null);
  const {
    register,
    handleSubmit,
    setError,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactValues>({
    defaultValues: { name: "", email: "", message: "" },
  });

  async function onSubmit(values: ContactValues) {
    setFeedback(null);
    const validation = contactSchema.safeParse(values);
    if (!validation.success) {
      validation.error.issues.forEach((issue) => {
        const field = issue.path[0];
        if (field === "name" || field === "email" || field === "message") {
          setError(field, { type: "manual", message: issue.message });
        }
      });
      return;
    }

    try {
      await api.post("/contact", validation.data);
      setFeedback({
        kind: "success",
        text: "Thanks for reaching out. Your message has been received and the team will review it.",
      });
      reset();
    } catch (error) {
      setFeedback({
        kind: "error",
        text: getApiErrorMessage(error, "the contact form"),
      });
    }
  }

  function fieldError(name: ContactField) {
    return errors[name]?.message ? (
      <p className="mt-1 text-xs text-destructive">{errors[name].message}</p>
    ) : null;
  }

  return (
    <section id="contact" className="border-t border-border bg-secondary/35">
      <div className="mx-auto grid w-full max-w-7xl gap-10 px-5 py-16 sm:px-8 lg:grid-cols-[0.85fr_1.15fr] lg:py-20">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.15em] text-primary">
            Get in touch
          </p>
          <h2 className="mt-3 text-3xl font-semibold leading-tight tracking-[-0.04em] sm:text-4xl">
            Here to help, when you need us.
          </h2>
          <p className="mt-4 max-w-md text-sm leading-6 text-muted-foreground">
            Questions about donation requests, donor profiles, or the
            platform? Call our support line or send a message and the team
            will review your message.
          </p>

          <a
            href={CONTACT_PHONE_HREF}
            className="mt-7 inline-flex items-center gap-3 rounded-xl border border-border bg-card px-4 py-3.5 transition-colors hover:border-primary/40"
          >
            <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-secondary text-primary">
              <Phone className="size-5" aria-hidden="true" />
            </span>
            <span>
              <span className="block text-xs font-bold uppercase tracking-wide text-muted-foreground">
                Support line
              </span>
              <span className="mt-0.5 block text-lg font-bold tracking-tight">
                {CONTACT_PHONE}
              </span>
            </span>
          </a>

          <p className="mt-6 max-w-sm text-xs leading-5 text-muted-foreground">
            Lifeline is not an emergency service. For urgent medical help,
            contact your local emergency services or healthcare provider.
          </p>
        </div>

        <form
          onSubmit={handleSubmit(onSubmit)}
          noValidate
          className="rounded-2xl border border-border bg-card p-5 sm:p-7"
        >
          <h3 className="text-lg font-semibold">Send a message</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Send your message to the Lifeline team for review.
          </p>

          {feedback && (
            <div
              role={feedback.kind === "success" ? "status" : "alert"}
              className={`mt-4 flex items-start gap-2.5 rounded-lg border px-3.5 py-3 text-sm ${
                feedback.kind === "success"
                  ? "border-primary/25 bg-primary/[0.06] text-foreground"
                  : "border-destructive/30 bg-destructive/5 text-destructive"
              }`}
            >
              {feedback.kind === "success" ? (
                <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
              ) : (
                <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              )}
              <span>{feedback.text}</span>
            </div>
          )}

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="contact-name" className="mb-2 block text-sm font-semibold">
                Your name
              </label>
              <input
                id="contact-name"
                autoComplete="name"
                aria-invalid={Boolean(errors.name)}
                className={fieldClass}
                {...register("name")}
              />
              {fieldError("name")}
            </div>
            <div>
              <label htmlFor="contact-email" className="mb-2 block text-sm font-semibold">
                Email address
              </label>
              <input
                id="contact-email"
                type="email"
                autoComplete="email"
                aria-invalid={Boolean(errors.email)}
                className={fieldClass}
                {...register("email")}
              />
              {fieldError("email")}
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="contact-message" className="mb-2 block text-sm font-semibold">
                Message
              </label>
              <textarea
                id="contact-message"
                rows={5}
                aria-invalid={Boolean(errors.message)}
                className="w-full resize-y rounded-lg border border-input bg-background px-3 py-2.5 text-sm outline-none focus:border-ring focus:ring-2 focus:ring-ring/20 aria-[invalid=true]:border-destructive"
                {...register("message")}
              />
              {fieldError("message")}
            </div>
          </div>

          <Button type="submit" className="mt-5" disabled={isSubmitting}>
            {isSubmitting ? "Sending..." : "Send message"}
            {!isSubmitting && <Send aria-hidden="true" />}
          </Button>
        </form>
      </div>
    </section>
  );
}
