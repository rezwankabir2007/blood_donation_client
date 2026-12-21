import axios from "axios";

export const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api",
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

export function getApiErrorMessage(error, resource) {
  if (!axios.isAxiosError(error)) {
    return `We couldn't load ${resource}. Please try again.`;
  }

  if (!error.response) {
    return "The service could not be reached. Check that the API server is running.";
  }

  if (error.response.status === 404) {
    return `${resource} is not available yet because its API endpoint has not been implemented.`;
  }

  if (error.response.status === 401 || error.response.status === 403) {
    return "You do not have permission to access this information.";
  }

  return `We couldn't load ${resource}. The service returned an error (${error.response.status}).`;
}
