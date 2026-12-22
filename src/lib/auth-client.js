"use client";

import { createAuthClient } from "better-auth/react";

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

export const authClient = createAuthClient({
  baseURL: authBaseURL,
  fetchOptions: {
    credentials: "include",
  },
});
