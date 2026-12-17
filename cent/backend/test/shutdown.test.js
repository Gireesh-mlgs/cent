import assert from "node:assert/strict";
import { createServer } from "node:http";
import { describe, it } from "node:test";
import { closeHttpServer } from "../dist/shutdown.js";

const listen = (server) => new Promise((resolve, reject) => {
  server.once("error", reject);
  server.listen(0, "127.0.0.1", () => {
    const address = server.address();
    if (!address || typeof address === "string") reject(new Error("Server did not bind"));
    else resolve(address.port);
  });
});

describe("bounded HTTP shutdown", () => {
  it("closes a listening server and resolves after its sockets close", async () => {
    const server = createServer((_request, response) => response.end("ok"));
    await listen(server);

    await closeHttpServer(server, 100);
    assert.equal(server.listening, false);
  });

  it("force-closes an active request after the grace period", async () => {
    const server = createServer(() => {
      // Deliberately hold the response open to simulate a stuck request.
    });
    const port = await listen(server);
    const responsePromise = fetch(`http://127.0.0.1:${port}`).catch(() => undefined);
    await new Promise((resolve) => setTimeout(resolve, 20));

    await closeHttpServer(server, 20);
    await responsePromise;
    assert.equal(server.listening, false);
  });

  it("rejects invalid grace periods", async () => {
    const server = createServer();
    await assert.rejects(closeHttpServer(server, -1), RangeError);
    assert.equal(server.listening, false);
  });
});
