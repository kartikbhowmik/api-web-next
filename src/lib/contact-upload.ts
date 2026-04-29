import crypto from "node:crypto";
import { z } from "zod";

export const MAX_FILE_SIZE_BYTES = 2 * 1024 * 1024;
export const ALLOWED_FILE_TYPES = [
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "image/jpeg",
  "image/png",
] as const;

export const contactSchema = z.object({
  fullName: z.string().trim().min(2).max(80),
  email: z.string().trim().email(),
  subject: z.string().trim().min(3).max(120),
  message: z.string().trim().min(10).max(2000),
  website: z.string().max(0),
  attachment: z
    .object({
      key: z.string().min(1),
      originalName: z.string().min(1).max(150),
      contentType: z.string(),
      size: z.number().int().positive().max(MAX_FILE_SIZE_BYTES),
      eTag: z.string().min(1),
    })
    .nullable(),
});

const uploadRequestSchema = z.object({
  fileName: z.string().min(1).max(150),
  contentType: z.enum(ALLOWED_FILE_TYPES),
  size: z.number().int().positive().max(MAX_FILE_SIZE_BYTES),
});

const s3EnvSchema = z.object({
  AWS_REGION: z.string().min(1),
  AWS_S3_BUCKET: z.string().min(3),
  AWS_ACCESS_KEY_ID: z.string().min(16),
  AWS_SECRET_ACCESS_KEY: z.string().min(32),
});

function getS3Env() {
  const parsed = s3EnvSchema.safeParse(process.env);
  if (!parsed.success) {
    throw new Error("S3 configuration is missing. Set AWS_REGION, AWS_S3_BUCKET, AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY");
  }
  return parsed.data;
}

function hash(value: string) {
  return crypto.createHash("sha256").update(value, "utf8").digest("hex");
}
function hmac(key: Buffer | string, value: string) {
  return crypto.createHmac("sha256", key).update(value, "utf8").digest();
}

export function createPresignedUploadUrl(input: unknown) {
  const parsed = uploadRequestSchema.parse(input);
  const env = getS3Env();

  const safeName = parsed.fileName.replace(/[^a-zA-Z0-9._-]/g, "_");
  const fileKey = `contact-us/${new Date().toISOString().slice(0, 10)}/${crypto.randomUUID()}-${safeName}`;

  const method = "PUT";
  const host = `${env.AWS_S3_BUCKET}.s3.${env.AWS_REGION}.amazonaws.com`;
  const endpoint = `https://${host}/${fileKey}`;

  const now = new Date();
  const amzDate = now.toISOString().replace(/[:-]|\.\d{3}/g, "");
  const shortDate = amzDate.slice(0, 8);
  const expires = 300;

  const credentialScope = `${shortDate}/${env.AWS_REGION}/s3/aws4_request`;
  const canonicalQuery = new URLSearchParams({
    "X-Amz-Algorithm": "AWS4-HMAC-SHA256",
    "X-Amz-Credential": `${env.AWS_ACCESS_KEY_ID}/${credentialScope}`,
    "X-Amz-Date": amzDate,
    "X-Amz-Expires": String(expires),
    "X-Amz-SignedHeaders": "content-type;host",
  });

  const canonicalRequest = [
    method,
    `/${fileKey}`,
    canonicalQuery.toString(),
    `content-type:${parsed.contentType}\nhost:${host}\n`,
    "content-type;host",
    "UNSIGNED-PAYLOAD",
  ].join("\n");

  const stringToSign = [
    "AWS4-HMAC-SHA256",
    amzDate,
    credentialScope,
    hash(canonicalRequest),
  ].join("\n");

  const kDate = hmac(`AWS4${env.AWS_SECRET_ACCESS_KEY}`, shortDate);
  const kRegion = hmac(kDate, env.AWS_REGION);
  const kService = hmac(kRegion, "s3");
  const kSigning = hmac(kService, "aws4_request");
  const signature = crypto.createHmac("sha256", kSigning).update(stringToSign, "utf8").digest("hex");

  canonicalQuery.set("X-Amz-Signature", signature);

  return {
    uploadUrl: `${endpoint}?${canonicalQuery.toString()}`,
    key: fileKey,
    expiresInSeconds: expires,
    requiredHeaders: {
      "Content-Type": parsed.contentType,
    },
    maxFileSizeBytes: MAX_FILE_SIZE_BYTES,
  };
}
