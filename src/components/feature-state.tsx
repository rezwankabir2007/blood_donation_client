import type { ReactNode } from "react";
import { AlertCircle, HeartHandshake, LoaderCircle } from "lucide-react";

interface PageIntroProps {
  eyebrow?: string;
  title: string;
  description?: string;
  children?: ReactNode;
}

interface FeatureNoticeProps {
  title: string;
  children: ReactNode;
  className?: string;
}

interface ErrorStateProps {
  title: string;
  message: string;
}

export function PageIntro({ eyebrow, title, description, children }: PageIntroProps) {
  return (
    <div className="mb-9 flex flex-col gap-5 border-b border-border pb-7 sm:flex-row sm:items-end sm:justify-between">
      <div className="max-w-3xl">
        {eyebrow && (
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-primary">
            {eyebrow}
          </p>
        )}
        <h1 className="mt-2 text-3xl font-semibold tracking-[-0.04em] sm:text-4xl">
          {title}
        </h1>
        {description && (
          <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground sm:text-base">
            {description}
          </p>
        )}
      </div>
      {children}
    </div>
  );
}

export function FeatureNotice({ title, children, className = "" }: FeatureNoticeProps) {
  return (
    <div
      role="status"
      className={`flex gap-3 rounded-xl border border-amber-500/25 bg-amber-500/[0.07] p-4 text-sm ${className}`}
    >
      <AlertCircle
        className="mt-0.5 size-4 shrink-0 text-amber-700 dark:text-amber-300"
        aria-hidden="true"
      />
      <div>
        <p className="font-semibold">{title}</p>
        <div className="mt-1 leading-6 text-muted-foreground">{children}</div>
      </div>
    </div>
  );
}

export function FeatureUnavailable({
  name,
  detail,
  title,
}: {
  name: string;
  detail: string;
  title?: string;
}) {
  return (
    <div className="rounded-2xl border border-dashed border-border bg-card px-6 py-12 text-center sm:px-10">
      <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-secondary text-primary">
        <HeartHandshake className="size-6" aria-hidden="true" />
      </span>
      <h2 className="mt-4 text-lg font-semibold">
        {title ?? `${name} is not connected yet`}
      </h2>
      <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-muted-foreground">
        {detail}
      </p>
    </div>
  );
}

export function LoadingState({ label = "Loading..." }: { label?: string }) {
  return (
    <div
      role="status"
      className="flex min-h-44 items-center justify-center gap-3 text-sm text-muted-foreground"
    >
      <LoaderCircle className="size-5 animate-spin text-primary" aria-hidden="true" />
      <span>{label}</span>
    </div>
  );
}

export function ErrorState({ title, message }: ErrorStateProps) {
  return (
    <div
      role="alert"
      className="rounded-xl border border-destructive/20 bg-destructive/[0.04] p-5"
    >
      <div className="flex items-start gap-3">
        <AlertCircle
          className="mt-0.5 size-5 shrink-0 text-destructive"
          aria-hidden="true"
        />
        <div>
          <p className="font-semibold">{title}</p>
          <p className="mt-1 text-sm leading-6 text-muted-foreground">{message}</p>
        </div>
      </div>
    </div>
  );
}
