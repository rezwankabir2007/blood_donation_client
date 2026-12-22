"use client";

import type { FormEvent } from "react";
import { useEffect, useState } from "react";
import { CircleDollarSign, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ErrorState, LoadingState } from "@/components/feature-state";
import { api, getApiErrorMessage } from "@/lib/api";

interface FundingRecord {
  id: string;
  status?: string;
}

type FundingState =
  | { status: "loading" }
  | { status: "error"; message: string }
  | {
      status: "success";
      paymentReady: boolean;
      records: FundingRecord[];
    };

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function parseFundingRecords(value: unknown): FundingRecord[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((record, index) => {
    if (!isRecord(record)) return [];
    const id =
      typeof record.id === "string"
        ? record.id
        : typeof record._id === "string"
          ? record._id
          : `funding-${index}`;
    return [
      {
        id,
        status: typeof record.status === "string" ? record.status : undefined,
      },
    ];
  });
}

export function FundingWorkspace() {
  const [result, setResult] = useState<FundingState>({ status: "loading" });
  const [amount, setAmount] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    api
      .get<unknown>("/funding", { signal: controller.signal })
      .then(({ data }) => {
        const payload = isRecord(data) ? data : {};
        const funding = isRecord(payload.data) ? payload.data : payload;
        setResult({
          status: "success",
          paymentReady: funding.paymentReady === true,
          records: parseFundingRecords(funding.records),
        });
      })
      .catch((error) => {
        if (!controller.signal.aborted) {
          setResult({
            status: "error",
            message: getApiErrorMessage(error, "Funding records"),
          });
        }
      });
    return () => controller.abort();
  }, []);

  async function initiatePayment(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    const value = Number(amount);
    if (!Number.isFinite(value) || value <= 0) {
      setMessage("Enter a valid contribution amount.");
      return;
    }
    try {
      await api.post("/funding/initiate", { amount: value });
      setMessage("A verified payment session was created.");
    } catch (error) {
      setMessage(getApiErrorMessage(error, "Payment initiation"));
    }
  }

  if (result.status === "loading") return <LoadingState label="Loading funding information..." />;
  if (result.status === "error") return <ErrorState title="Funding unavailable" message={result.message} />;

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_0.75fr]">
      <form onSubmit={initiatePayment} noValidate className="rounded-xl border border-border bg-card p-5 sm:p-6">
        <div className="flex items-center gap-3">
          <span className="grid size-10 place-items-center rounded-lg bg-secondary text-primary">
            <CircleDollarSign className="size-5" aria-hidden="true" />
          </span>
          <div>
            <h2 className="font-semibold">Contribute to Lifeline</h2>
            <p className="text-xs text-muted-foreground">Sandbox payment integration required</p>
          </div>
        </div>
        <div className="mt-6">
          <label htmlFor="fundingAmount" className="mb-2 block text-sm font-semibold">Amount</label>
          <input
            id="fundingAmount"
            type="number"
            min="1"
            step="1"
            value={amount}
            onChange={(event) => setAmount(event.target.value)}
            placeholder="Enter amount"
            className="h-11 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus:border-ring focus:ring-2 focus:ring-ring/20"
          />
        </div>
        {message && <p role="alert" className="mt-4 text-sm text-destructive">{message}</p>}
        <Button type="submit" className="mt-5" disabled={!result.paymentReady}>
          Initiate payment
        </Button>
        {!result.paymentReady && (
          <p className="mt-3 text-xs text-muted-foreground">
            Payment initiation remains disabled until the SSLCommerz Sandbox flow is implemented and verified.
          </p>
        )}
      </form>
      <aside className="h-fit rounded-xl border border-border bg-card p-5">
        <ShieldCheck className="size-5 text-primary" aria-hidden="true" />
        <h2 className="mt-4 font-semibold">Funding records</h2>
        {result.records?.length ? (
          <ul className="mt-4 space-y-3">
            {result.records.map((record) => <li key={record.id} className="text-sm">{record.status}</li>)}
          </ul>
        ) : (
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            No funding records are available. Lifeline does not report simulated or frontend-confirmed payments.
          </p>
        )}
      </aside>
    </div>
  );
}
