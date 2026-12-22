import assert from "node:assert/strict";
import test from "node:test";
import {
  getPostAuthDestination,
  getRoleDashboardPath,
} from "./auth-redirect.mjs";

test("uses a dashboard appropriate to the authenticated role", () => {
  assert.equal(getRoleDashboardPath("admin"), "/dashboard/admin");
  assert.equal(getRoleDashboardPath("volunteer"), "/dashboard/volunteer");
  assert.equal(getRoleDashboardPath("donor"), "/dashboard/donor");
});

test("preserves safe same-site callback paths and their query/hash", () => {
  assert.equal(
    getPostAuthDestination(
      "/dashboard/my-requests/new?source=profile#form",
      "donor",
    ),
    "/dashboard/my-requests/new?source=profile#form",
  );
  assert.equal(
    getPostAuthDestination(
      "https://lifeline.example/dashboard/my-requests",
      "donor",
      "https://lifeline.example",
    ),
    "/dashboard/my-requests",
  );
});

test("rejects external, looping, and role-incompatible callback paths", () => {
  assert.equal(
    getPostAuthDestination("https://example.com/steal", "donor"),
    "/dashboard/donor",
  );
  assert.equal(
    getPostAuthDestination("//example.com/steal", "donor"),
    "/dashboard/donor",
  );
  assert.equal(getPostAuthDestination("/login", "donor"), "/dashboard/donor");
  assert.equal(
    getPostAuthDestination("/dashboard/users", "donor"),
    "/dashboard/donor",
  );
  assert.equal(
    getPostAuthDestination(
      "https://example.com/dashboard",
      "donor",
      "https://lifeline.example",
    ),
    "/dashboard/donor",
  );
});
