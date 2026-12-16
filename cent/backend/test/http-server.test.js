import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { createHttpServer } from "../dist/http-server.js";

describe("HTTP server resource limits", () => {
  it("sets bounded header, request, keep-alive, and per-socket request limits", () => {
    const server = createHttpServer();

    assert.equal(server.headersTimeout, 10_000);
    assert.equal(server.requestTimeout, 30_000);
    assert.equal(server.keepAliveTimeout, 5_000);
    assert.equal(server.maxRequestsPerSocket, 1_000);
  });
});
