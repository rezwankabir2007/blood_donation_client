/** @type {import('next').NextConfig} */
const backendApiURL =
  process.env.BACKEND_API_URL ||
  (process.env.NODE_ENV === "development"
    ? "http://localhost:5000/api"
    : undefined);

if (!backendApiURL) {
  throw new Error(
    "BACKEND_API_URL must be configured as an absolute backend URL ending in /api.",
  );
}

let backendApiBaseURL;
try {
  const parsedURL = new URL(backendApiURL);
  const apiPath = parsedURL.pathname.replace(/\/+$/, "");
  if (
    !["http:", "https:"].includes(parsedURL.protocol) ||
    !apiPath.endsWith("/api") ||
    parsedURL.search ||
    parsedURL.hash
  ) {
    throw new Error();
  }
  backendApiBaseURL = `${parsedURL.origin}${apiPath}`;
} catch {
  throw new Error(
    "BACKEND_API_URL must be an absolute HTTP(S) backend URL ending in /api.",
  );
}

const nextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  reactCompiler: true,
  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: `${backendApiBaseURL}/:path*`,
      },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
