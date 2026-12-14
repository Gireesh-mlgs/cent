import "dotenv/config";
import { z } from "zod";

const clientOriginSchema = z.string().url().refine((value) => {
  const origin = new URL(value);
  return (origin.protocol === "http:" || origin.protocol === "https:") && origin.origin === value;
}, {
  message: "CLIENT_ORIGIN must be an http(s) origin without credentials, path, query, or fragment",
});

export const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().int().min(1).max(65535).default(4000),
  CLIENT_ORIGIN: clientOriginSchema.default("http://localhost:3000"),
  TRUST_PROXY: z.enum(["0", "1"]).default("0"),
  LOG_LEVEL: z.enum(["fatal", "error", "warn", "info", "debug"]).default("info"),
}).superRefine((config, context) => {
  if (config.NODE_ENV === "production" && !config.CLIENT_ORIGIN.startsWith("https://")) {
    context.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["CLIENT_ORIGIN"],
      message: "CLIENT_ORIGIN must use HTTPS in production",
    });
  }
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error("Invalid environment configuration:", parsed.error.flatten().fieldErrors);
  process.exit(1);
}

export const env = parsed.data;
