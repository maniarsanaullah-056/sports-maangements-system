import assert from "node:assert/strict";
import test from "node:test";
import { localOriginRedirect } from "../lib/local-origin.mjs";

const request = {
  host: "127.0.0.1:3000",
  url: "http://127.0.0.1:3000/admin?from=bookmark",
  method: "GET",
  environment: "development",
};

test("old local bookmarks redirect to the same path and query on localhost", () => {
  assert.equal(localOriginRedirect(request).href, "http://localhost:3000/admin?from=bookmark");
});

test("production, canonical local URLs, other hosts and submissions remain unchanged", () => {
  for (const patch of [
    { environment: "production" }, { method: "POST" },
    { host: "localhost:3000" }, { host: "127.0.0.1:3001" }, { host: "example.test:3000" },
  ]) assert.equal(localOriginRedirect({ ...request, ...patch }), null);
});
