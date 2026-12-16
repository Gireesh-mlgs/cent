import { createServer, type Server } from "node:http";
import { app } from "./app.js";

// Bound connection resource usage for the public API. Keep headers shorter than
// the overall request deadline so slow header senders are rejected promptly.
export const createHttpServer = (): Server => {
  const server = createServer(app);
  server.headersTimeout = 10_000;
  server.requestTimeout = 30_000;
  server.keepAliveTimeout = 5_000;
  server.maxRequestsPerSocket = 1_000;
  return server;
};
