import { createHttpServer } from "./http-server.js";
import { closeHttpServer } from "./shutdown.js";
import { env } from "./config/env.js";

const server = createHttpServer();
server.listen(env.PORT, () => {
  console.info(`Cent API listening on port ${env.PORT} (${env.NODE_ENV})`);
});

let shuttingDown = false;
const shutdown = (signal: string) => {
  if (shuttingDown) return;
  shuttingDown = true;
  console.info(`${signal} received; closing HTTP server`);

  void closeHttpServer(server).then(
    () => process.exit(0),
    (error: unknown) => {
      console.error("Error while closing HTTP server:", error);
      process.exit(1);
    },
  );
};

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));
