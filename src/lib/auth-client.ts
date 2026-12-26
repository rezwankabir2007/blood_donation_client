"use client";

import { createAuthClient } from "better-auth/react";
import { inferAdditionalFields } from "better-auth/client/plugins";
import type { BetterAuthOptions } from "better-auth";

const authBaseURL =
  typeof window === "undefined"
    ? process.env.NEXT_PUBLIC_BETTER_AUTH_URL ||
      "http://localhost:5000/api/auth"
    : new URL("/api/auth", window.location.origin).toString();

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
