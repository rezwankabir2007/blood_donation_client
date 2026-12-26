import assert from "node:assert/strict";
import { test } from "node:test";

async function loadConfig(backendApiURL) {
  const previous = {
    backend: process.env.BACKEND_API_URL,
    nodeEnv: process.env.NODE_ENV,
  };
  process.env.BACKEND_API_URL = backendApiURL;
  process.env.NODE_ENV = "production";

  try {
    const configModule = await import(
      `../next.config.mjs?test=${encodeURIComponent(backendApiURL)}`
    );
    return configModule.default;
  } finally {
    if (previous.backend === undefined) delete process.env.BACKEND_API_URL;
    else process.env.BACKEND_API_URL = previous.backend;
    if (previous.nodeEnv === undefined) delete process.env.NODE_ENV;
    else process.env.NODE_ENV = previous.nodeEnv;
  }
}

test("proxies frontend API paths to the configured backend API base", async () => {
  const config = await loadConfig("https://api.example.test/api/");

  assert.deepEqual(await config.rewrites(), [
    {
      source: "/api/:path*",
      destination: "https://api.example.test/api/:path*",
    },
  ]);
});

test("rejects a backend URL that does not end at the API base", async () => {
  await assert.rejects(
    () => loadConfig("https://api.example.test"),
    /must be an absolute HTTP\(S\) backend URL ending in \/api/,
  );
});
