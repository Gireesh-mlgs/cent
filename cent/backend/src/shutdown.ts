import type { Server } from "node:http";

/**
 * Stop accepting new connections, close idle keep-alive sockets, and give
 * active requests a bounded grace period before force-closing HTTP sockets.
 */
export const closeHttpServer = (server: Server, gracePeriodMs = 10_000): Promise<void> => {
  if (!Number.isInteger(gracePeriodMs) || gracePeriodMs < 0) {
    return Promise.reject(new RangeError("gracePeriodMs must be a non-negative integer"));
  }

  return new Promise((resolve, reject) => {
    const forceCloseTimer = setTimeout(() => {
      server.closeAllConnections();
    }, gracePeriodMs);
    forceCloseTimer.unref();

    server.close((error) => {
      clearTimeout(forceCloseTimer);
      if (error) reject(error);
      else resolve();
    });

    // Explicitly close idle keep-alive sockets on Node versions where this is
    // not already performed by server.close().
    server.closeIdleConnections();
  });
};
