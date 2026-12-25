import { randomUUID } from "node:crypto";
import cors from "cors";
import express, { type ErrorRequestHandler } from "express";
import helmet from "helmet";
import { rateLimit } from "express-rate-limit";
import { env } from "./config/env.js";

export const app = express();

app.disable("x-powered-by");
if (env.TRUST_PROXY === "1") app.set("trust proxy", 1);

// Generate IDs at the edge instead of trusting caller-supplied identifiers.
app.use((_req, res, next) => {
  const requestId = randomUUID();
  res.locals.requestId = requestId;
  res.setHeader("X-Request-Id", requestId);
  next();
});

// API responses may contain financial, identity, or operational data.
// Never allow browsers or shared intermediaries to reuse an API response.
app.use((req, res, next) => {
  if (/^\/api\/v1(?:\/|$)/.test(req.path)) {
    res.setHeader("Cache-Control", "no-store");
  }
  next();
});

app.use(helmet());

// Handle CORS preflight before rate limiting. Browser OPTIONS probes do not
// execute application work and should not consume the caller's API quota.
app.use(cors({
  origin: (origin, callback) => {
    callback(null, origin === env.CLIENT_ORIGIN ? env.CLIENT_ORIGIN : false);
  },
  methods: ["GET", "POST", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization", "Idempotency-Key"],
  exposedHeaders: ["X-Request-Id"],
  credentials: false,
}));

// Apply the request budget before parsing bodies so malformed or oversized
// payloads cannot consume unmetered JSON parsing work.
app.use(rateLimit({
  // Keep platform health probes independent from the public API quota.
  // Frequent infrastructure checks must not consume a client shared IP budget.
  skip: (req) => req.path === "/api/v1/health" && (req.method === "GET" || req.method === "HEAD"),
  windowMs: 60_000,
  limit: 120,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  handler: (_req, res) => {
    res.status(429).json({
      error: {
        code: "RATE_LIMITED",
        message: "Too many requests. Try again shortly.",
        requestId: res.locals.requestId as string,
      },
    });
  },
}));

app.use(express.json({ limit: "32kb", strict: true }));

app.get("/api/v1/health", (_req, res) => {
  res.status(200).json({
    status: "ok",
    service: "cent-api",
    timestamp: new Date().toISOString(),
  });
});

app.use((_req, res) => {
  res.status(404).json({
    error: {
      code: "NOT_FOUND",
      message: "The requested API endpoint does not exist.",
      requestId: res.locals.requestId as string,
    },
  });
});

const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  const errorType = typeof err?.type === "string" ? err.type : undefined;
  const parserError = errorType === "entity.parse.failed" || errorType === "entity.too.large";
  const status = parserError
    ? errorType === "entity.too.large" ? 413 : 400
    : typeof err?.status === "number" && err.status >= 400 && err.status < 500
      ? err.status
      : 500;
  const requestId = res.locals.requestId as string | undefined;
  if (status >= 500) {
    console.error("Unhandled API error", { requestId, error: err });
  }

  const code = errorType === "entity.too.large"
    ? "PAYLOAD_TOO_LARGE"
    : errorType === "entity.parse.failed"
      ? "INVALID_JSON"
      : status >= 500 ? "INTERNAL_ERROR" : "BAD_REQUEST";

  res.status(status).json({
    error: {
      code,
      message: code === "PAYLOAD_TOO_LARGE"
        ? "The request body exceeds the allowed size."
        : code === "INVALID_JSON"
          ? "The request body contains invalid JSON."
          : status >= 500
            ? "An unexpected error occurred."
            : "The request could not be processed.",
      ...(requestId ? { requestId } : {}),
    },
  });
};

app.use(errorHandler);
