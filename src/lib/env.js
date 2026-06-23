import { z } from "zod";

const envSchema = z.object({
  BASE_URL: z.string().optional(),
  VERCEL_URL: z.string().optional(),
  VERCEL_PROJECT_PRODUCTION_URL: z.string().optional(),
  MONGODB_URI: z.string().min(1, "MONGODB_URI is required"),
  REDIS_URL: z.string().min(1, "REDIS_URL is required"),
  SMTP_HOST: z.string().min(1, "SMTP_HOST is required"),
  SMTP_PORT: z.coerce.number().int().positive(),
  SMTP_USER: z.string().min(1, "SMTP_USER is required"),
  SMTP_PASS: z.string().min(1, "SMTP_PASS is required"),
  SMTP_FROM: z.string().email("SMTP_FROM must be a valid email"),
  OTP_TTL_SECONDS: z.coerce.number().int().positive().default(600),
  JWT_ACCESS_SECRET: z.string().min(32, "JWT_ACCESS_SECRET must be at least 32 chars"),
  JWT_REFRESH_SECRET: z.string().min(32, "JWT_REFRESH_SECRET must be at least 32 chars"),
  JWT_ACCESS_EXPIRES_IN: z.string().default("30m"),
  JWT_REFRESH_EXPIRES_IN: z.string().default("30d"),
  ACCESS_COOKIE_MAX_AGE_SECONDS: z.coerce.number().int().positive().default(1800),
  REFRESH_COOKIE_MAX_AGE_SECONDS: z.coerce.number().int().positive().default(2592000),
});

let cachedEnv;

function withProtocol(url) {
  if (!url) {
    return undefined;
  }

  return /^https?:\/\//i.test(url) ? url : `https://${url}`;
}

function isLocalhostUrl(url) {
  try {
    const { hostname } = new URL(url);
    return hostname === "localhost" || hostname === "127.0.0.1" || hostname === "0.0.0.0" || hostname === "[::1]";
  } catch {
    return false;
  }
}

function resolveBaseUrl(env) {
  const vercelUrl = withProtocol(env.VERCEL_PROJECT_PRODUCTION_URL ?? env.VERCEL_URL);
  const configuredBaseUrl = withProtocol(env.BASE_URL);

  if (configuredBaseUrl && !(process.env.VERCEL && isLocalhostUrl(configuredBaseUrl))) {
    return configuredBaseUrl.replace(/\/$/, "");
  }

  if (vercelUrl) {
    return vercelUrl.replace(/\/$/, "");
  }

  throw new Error("BASE_URL is required outside Vercel");
}

export function getEnv() {
  if (cachedEnv) {
    return cachedEnv;
  }

  const parsed = envSchema.safeParse(process.env);

  if (!parsed.success) {
    const missing = parsed.error.issues.map((issue) => ({
      field: issue.path.join("."),
      message: issue.message,
    }));

    throw new Error(`Invalid environment configuration: ${JSON.stringify(missing)}`);
  }

  const baseUrl = resolveBaseUrl(parsed.data);

  cachedEnv = {
    ...parsed.data,
    BASE_URL: baseUrl,
  };
  return cachedEnv;
}
