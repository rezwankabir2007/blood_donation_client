"use client";

import type { FormEvent } from "react";
import { useEffect, useState } from "react";
import { CircleDollarSign, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ErrorState, LoadingState } from "@/components/feature-state";
import { api, getApiErrorMessage } from "@/lib/api";

interface FundingRecord {
  id: string;
  amount: string;
  currency: string;
  status: string;
}

type FundingMessage = {
  kind: "error" | "status" | "verified";
  text: string;
};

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
  return value.flatMap((record) =>
    isRecord(record)
      && typeof record.id === "string"
      && typeof record.amount === "string"
      && typeof record.currency === "string"
      && typeof record.status === "string"
      ? [{
          id: record.id,
          amount: record.amount,
          currency: record.currency,
          status: record.status,
        }]
      : [],
  );
}

export function FundingWorkspace() {
  const [result, setResult] = useState<FundingState>({ status: "loading" });
  const [amount, setAmount] = useState("");
  const [message, setMessage] = useState<FundingMessage | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    api
      .get<unknown>("/funding", { signal: controller.signal })
      .then(({ data }) => {
        const payload = isRecord(data) ? data : {};
        const funding = isRecord(payload.data) ? payload.data : payload;
        const records = parseFundingRecords(funding.records);
        const returnedTransactionId = new URLSearchParams(window.location.search).get("tran_id");
        const returnedTransaction = records.find(({ id }) => id === returnedTransactionId);
        if (returnedTransaction?.status === "paid") {
          setMessage({
            kind: "verified",
            text: "SSLCommerz Sandbox verified this contribution.",
          });
        } else if (returnedTransaction?.status === "pending") {
          setMessage({
            kind: "status",
            text: "Payment is awaiting provider verification. Do not retry until its status updates.",
          });
        } else if (returnedTransaction?.status === "failed" || returnedTransaction?.status === "cancelled") {
          setMessage({
            kind: "status",
            text: `The Sandbox payment was ${returnedTransaction.status}. No contribution was recorded.`,
          });
        }
        setResult({
          status: "success",
          paymentReady: funding.paymentReady === true,
          records,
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
    setMessage(null);
    const value = Number(amount);
    if (!Number.isFinite(value) || value <= 0) {
      setMessage({ kind: "error", text: "Enter a valid contribution amount." });
      return;
    }
    try {
      const { data } = await api.post<unknown>("/funding/initiate", { amount: value });
      if (!isRecord(data) || typeof data.gatewayUrl !== "string") {
        throw new Error("The service did not return a Sandbox payment session.");
      }
      const gatewayUrl = new URL(data.gatewayUrl);
      if (
        gatewayUrl.protocol !== "https:"
        || gatewayUrl.hostname !== "sandbox.sslcommerz.com"
      ) {
        throw new Error("The service returned an untrusted payment destination.");
      }
      window.location.assign(gatewayUrl.toString());
    } catch (error) {
      setMessage({
        kind: "error",
        text: getApiErrorMessage(error, "Payment initiation"),
      });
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
            max="500000"
            step="0.01"
            value={amount}
            onChange={(event) => setAmount(event.target.value)}
            placeholder="Enter amount"
            className="h-11 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus:border-ring focus:ring-2 focus:ring-ring/20"
          />
        </div>
        <p className="mt-3 text-xs leading-5 text-muted-foreground">
          Starting a Sandbox payment shares your account name, email, phone,
          address, and district with SSLCommerz. Use test payment details only.
        </p>
        {message && (
          <p
            role={message.kind === "error" ? "alert" : "status"}
            className={`mt-4 text-sm ${message.kind === "error" ? "text-destructive" : "text-emerald-700"}`}
          >
            {message.text}
          </p>
        )}
        <Button type="submit" className="mt-5" disabled={!result.paymentReady}>
          Initiate payment
        </Button>
        {!result.paymentReady && (
          <p className="mt-3 text-xs text-muted-foreground">
            A public HTTPS callback URL must be configured before Sandbox payments can start.
          </p>
        )}
      </form>
      <aside className="h-fit rounded-xl border border-border bg-card p-5">
        <ShieldCheck className="size-5 text-primary" aria-hidden="true" />
        <h2 className="mt-4 font-semibold">Funding records</h2>
        {result.records?.length ? (
          <ul className="mt-4 space-y-3">
            {result.records.map((record) => (
              <li key={record.id} className="flex justify-between gap-3 text-sm">
                <span>{record.currency} {record.amount}</span>
                <span className="capitalize">{record.status.replaceAll("_", " ")}</span>
              </li>
            ))}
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
