import axios from "axios";

export const apiBaseURL =
  process.env.NEXT_PUBLIC_API_URL ||
  (process.env.NODE_ENV === "development"
    ? "http://localhost:5000/api"
    : undefined);

if (!apiBaseURL) {
  throw new Error("NEXT_PUBLIC_API_URL must be configured outside development.");
}

export const api = axios.create({
  baseURL: apiBaseURL,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

export function getApiErrorMessage(error: unknown, resource: string): string {
  if (!axios.isAxiosError<{ message?: unknown }>(error)) {
    return `We couldn't load ${resource}. Please try again.`;
  }

  if (!error.response) {
    return "The service could not be reached. Check that the API server is running.";
  }

  const { status, data } = error.response;
  const serverMessage =
    typeof data?.message === "string" && status < 500 ? data.message : null;

  if (status === 401) {
    return serverMessage || "Your session has expired. Sign in and try again.";
  }

  if (status === 403) {
    return serverMessage || "You do not have permission to perform this action.";
  }

  if (status === 404) {
    return serverMessage || `${resource} could not be found.`;
  }

  if ([400, 409, 422].includes(status)) {
    return serverMessage || `Please check the information for ${resource}.`;
  }

  if (status === 429) {
    return "Too many requests. Wait a moment and try again.";
  }

  if (status >= 500) {
    return `The service could not complete the request for ${resource}. Try again later.`;
  }

  return `We couldn't load ${resource}. The service returned an error (${status}).`;
}
