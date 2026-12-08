import { randomUUID } from "node:crypto";
import cors from "cors";
import express, { type ErrorRequestHandler } from "express";
import helmet from "helmet";
import { rateLimit } from "express-rate-limit";
import { env } from "./config/env.js";

export const app = express();

app.disable("x-powered-by");
if (env.TRUST_PROXY === "1") app.set("trust proxy", 1);

app.use((_req, res, next) => {
  res.setHeader("X-Request-Id", randomUUID());
  next();
});

app.use(helmet());
app.use(cors({
  origin: (origin, callback) => {
    callback(null, origin === env.CLIENT_ORIGIN ? env.CLIENT_ORIGIN : false);
  },
  methods: ["GET", "POST", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization", "Idempotency-Key"],
  credentials: false,
}));
app.use(express.json({ limit: "32kb", strict: true }));

app.use(rateLimit({
  windowMs: 60_000,
  limit: 120,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { error: { code: "RATE_LIMITED", message: "Too many requests. Try again shortly." } },
}));

app.get("/api/v1/health", (_req, res) => {
  res.status(200).json({
    status: "ok",
    service: "cent-api",
    timestamp: new Date().toISOString(),
  });
});

app.use((_req, res) => {
  res.status(404).json({
    error: { code: "NOT_FOUND", message: "The requested API endpoint does not exist." },
  });
});

const errorHandler: ErrorRequestHandler = (err, req, res, _next) => {
  const status = typeof err?.status === "number" ? err.status : 500;
  const requestId = res.getHeader("X-Request-Id");
  if (status >= 500) console.error("Unhandled API error:", { requestId, error: err });
  res.status(status).json({
    error: {
      code: status >= 500 ? "INTERNAL_ERROR" : "BAD_REQUEST",
      message: status >= 500 ? "An unexpected error occurred." : "The request could not be processed.",
    },
  });
};

app.use(errorHandler);
