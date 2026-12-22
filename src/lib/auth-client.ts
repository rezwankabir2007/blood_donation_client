"use client";

import { createAuthClient } from "better-auth/react";
import { inferAdditionalFields } from "better-auth/client/plugins";
import type { BetterAuthOptions } from "better-auth";

const authBaseURL =
  process.env.NEXT_PUBLIC_BETTER_AUTH_URL ||
  (process.env.NODE_ENV === "development"
    ? "http://localhost:5000/api/auth"
    : undefined);

if (!authBaseURL) {
  throw new Error(
    "NEXT_PUBLIC_BETTER_AUTH_URL must be configured outside development.",
  );
}

const authFields = {
  user: {
    additionalFields: {
      role: { type: "string", required: false, input: false },
      phone: { type: "string", required: false },
      bloodGroup: { type: "string", required: false },
      district: { type: "string", required: false },
      upazila: { type: "string", required: false },
      address: { type: "string", required: false },
      isDonorPublic: { type: "boolean", required: false, input: false },
    },
  },
} satisfies BetterAuthOptions;

export const authClient = createAuthClient({
  baseURL: authBaseURL,
  plugins: [inferAdditionalFields<typeof authFields>()],
  fetchOptions: {
    credentials: "include",
  },
});
