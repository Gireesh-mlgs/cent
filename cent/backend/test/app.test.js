import assert from "node:assert/strict";
import { after, before, describe, it } from "node:test";
import { app } from "../dist/app.js";

let server;
let baseUrl;

before(async () => {
  server = app.listen(0);
  await new Promise((resolve, reject) => {
    server.once("listening", resolve);
    server.once("error", reject);
  });
  const address = server.address();
  if (!address || typeof address === "string") throw new Error("Test server did not bind to a TCP port");
  baseUrl = `http://127.0.0.1:${address.port}`;
});

after(async () => {
  if (server) await new Promise((resolve, reject) => server.close(error => error ? reject(error) : resolve()));
});

describe("Cent API baseline", () => {
  it("exposes a versioned health response", async () => {
    const response = await fetch(`${baseUrl}/api/v1/health`);
    const body = await response.json();
    assert.equal(response.status, 200);
    assert.equal(body.status, "ok");
    assert.equal(body.service, "cent-api");
    assert.equal(response.headers.get("cache-control"), "no-store");
    assert.ok(Number.isNaN(Date.parse(body.timestamp)) === false);
  });

  it("prevents caching API error responses as well as successful health responses", async () => {
    const notFound = await fetch(`${baseUrl}/api/v1/does-not-exist`);
    assert.equal(notFound.status, 404);
    assert.equal(notFound.headers.get("cache-control"), "no-store");

    const malformed = await fetch(`${baseUrl}/api/v1/health`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: "{invalid",
    });
    assert.equal(malformed.status, 400);
    assert.equal(malformed.headers.get("cache-control"), "no-store");
  });

  it("sets security headers and hides the Express signature", async () => {
    const response = await fetch(`${baseUrl}/api/v1/health`);
    assert.equal(response.headers.get("x-powered-by"), null);
    assert.ok(response.headers.has("x-content-type-options"));
    assert.ok(response.headers.has("content-security-policy"));
  });

  it("returns a stable JSON 404 envelope with its request correlation ID", async () => {
    const response = await fetch(`${baseUrl}/api/v1/does-not-exist`);
    const body = await response.json();
    const headerRequestId = response.headers.get("x-request-id");
    assert.equal(response.status, 404);
    assert.match(headerRequestId ?? "", /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i);
    assert.deepEqual(body, {
      error: {
        code: "NOT_FOUND",
        message: "The requested API endpoint does not exist.",
        requestId: headerRequestId,
      },
    });
  });

  it("returns a specific client error contract for malformed JSON", async () => {
    const response = await fetch(`${baseUrl}/api/v1/health`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: "{invalid",
    });
    const body = await response.json();
    assert.equal(response.status, 400);
    assert.equal(body.error.code, "INVALID_JSON");
    assert.equal(body.error.message, "The request body contains invalid JSON.");
    assert.equal(body.error.requestId, response.headers.get("x-request-id"));
  });

  it("returns a specific client error contract when JSON exceeds the configured 32kb limit", async () => {
    const response = await fetch(`${baseUrl}/api/v1/health`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ value: "x".repeat(33_000) }),
    });
    const body = await response.json();
    assert.equal(response.status, 413);
    assert.equal(body.error.code, "PAYLOAD_TOO_LARGE");
    assert.equal(body.error.message, "The request body exceeds the allowed size.");
    assert.equal(body.error.requestId, response.headers.get("x-request-id"));
  });

  it("allows the configured frontend origin in CORS responses", async () => {
    const response = await fetch(`${baseUrl}/api/v1/health`, {
      headers: { origin: "http://localhost:3000" },
    });
    assert.equal(response.headers.get("access-control-allow-origin"), "http://localhost:3000");
  });

  it("exposes the request correlation ID to the configured browser origin", async () => {
    const response = await fetch(`${baseUrl}/api/v1/health`, {
      headers: { origin: "http://localhost:3000" },
    });
    assert.equal(response.headers.get("access-control-expose-headers"), "X-Request-Id");
    assert.match(response.headers.get("x-request-id") ?? "", /^[0-9a-f-]{36}$/i);
  });

  it("answers preflight requests with the supported API headers", async () => {
    const response = await fetch(`${baseUrl}/api/v1/health`, {
      method: "OPTIONS",
      headers: {
        origin: "http://localhost:3000",
        "access-control-request-method": "POST",
        "access-control-request-headers": "content-type,idempotency-key",
      },
    });
    assert.equal(response.status, 204);
    assert.equal(response.headers.get("access-control-allow-origin"), "http://localhost:3000");
    assert.match(response.headers.get("access-control-allow-methods") ?? "", /POST/);
    assert.match(response.headers.get("access-control-allow-headers") ?? "", /Idempotency-Key/i);
  });

  it("does not grant CORS access to an unconfigured origin", async () => {
    const response = await fetch(`${baseUrl}/api/v1/health`, {
      headers: { origin: "https://untrusted.example" },
    });
    assert.equal(response.headers.get("access-control-allow-origin"), null);
  });

  it("returns a server-generated UUID request ID", async () => {
    const response = await fetch(`${baseUrl}/api/v1/health`, {
      headers: { "x-request-id": "caller-controlled-id" },
    });
    const requestId = response.headers.get("x-request-id");
    assert.match(requestId ?? "", /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i);
    assert.notEqual(requestId, "caller-controlled-id");
  });

  it("generates a distinct request ID for each response", async () => {
    const first = await fetch(`${baseUrl}/api/v1/health`);
    const second = await fetch(`${baseUrl}/api/v1/health`);
    assert.ok(first.headers.get("x-request-id"));
    assert.ok(second.headers.get("x-request-id"));
    assert.notEqual(first.headers.get("x-request-id"), second.headers.get("x-request-id"));
  });

  it("does not consume the public API quota for browser CORS preflights", async () => {
    for (let attempt = 0; attempt < 125; attempt += 1) {
      const response = await fetch(`${baseUrl}/api/v1/health`, {
        method: "OPTIONS",
        headers: {
          origin: "http://localhost:3000",
          "access-control-request-method": "POST",
          "access-control-request-headers": "content-type,idempotency-key",
        },
      });
      assert.equal(response.status, 204);
      assert.equal(response.headers.get("access-control-allow-origin"), "http://localhost:3000");
    }
  });

  it("does not consume the public API quota for health probes", async () => {
    for (let attempt = 0; attempt < 125; attempt += 1) {
      const response = await fetch(`${baseUrl}/api/v1/health`);
      assert.equal(response.status, 200);
    }
  });



  it("rate-limits non-GET requests to the health path", async () => {
    let limitedResponse;
    for (let attempt = 0; attempt < 125; attempt += 1) {
      const response = await fetch(`${baseUrl}/api/v1/health`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: "{}",
      });
      if (response.status === 429) {
        limitedResponse = response;
        break;
      }
      assert.equal(response.status, 404);
    }

    assert.ok(limitedResponse, "expected non-GET health-path requests to consume the public API quota");
    const body = await limitedResponse.json();
    assert.equal(body.error.code, "RATE_LIMITED");
    assert.equal(body.error.requestId, limitedResponse.headers.get("x-request-id"));
  });

  it("rate-limits malformed payloads before JSON parsing", async () => {
    let limitedResponse;
    for (let attempt = 0; attempt < 125; attempt += 1) {
      const response = await fetch(`${baseUrl}/api/v1/does-not-exist`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: "{invalid",
      });
      if (response.status === 429) {
        limitedResponse = response;
        break;
      }
      assert.equal(response.status, 400);
    }

    assert.ok(limitedResponse, "expected malformed requests to consume the public API quota");
    const body = await limitedResponse.json();
    assert.equal(body.error.code, "RATE_LIMITED");
    assert.equal(body.error.requestId, limitedResponse.headers.get("x-request-id"));
  });

  it("includes the response request ID in rate-limit error envelopes", async () => {
    let limitedResponse;
    for (let attempt = 0; attempt < 125; attempt += 1) {
      const response = await fetch(`${baseUrl}/api/v1/does-not-exist`);
      if (response.status === 429) {
        limitedResponse = response;
        break;
      }
    }

    assert.ok(limitedResponse, "expected the per-IP request limit to be enforced");
    const body = await limitedResponse.json();
    assert.equal(body.error.code, "RATE_LIMITED");
    assert.equal(body.error.requestId, limitedResponse.headers.get("x-request-id"));
    assert.equal(limitedResponse.headers.get("cache-control"), "no-store");
    assert.match(body.error.requestId, /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i);
  });
  it("does not consume the public API quota for HEAD health probes", async () => {
    for (let attempt = 0; attempt < 125; attempt += 1) {
      const response = await fetch(`${baseUrl}/api/v1/health`, { method: "HEAD" });
      assert.equal(response.status, 200);
      assert.equal(response.headers.get("cache-control"), "no-store");
    }
  });

});