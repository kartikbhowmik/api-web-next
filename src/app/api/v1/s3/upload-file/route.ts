import { PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { z } from "zod";

import { getAuthenticatedAdmin, jsonResponse } from "../../admin/blogs/category/_utils";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const CONTACT_MAX_FILE_SIZE = 2 * 1024 * 1024;
const CONTACT_ALLOWED_TYPES = new Set(["image/jpg", "image/jpeg", "image/png", "application/pdf"]);

const uploadRequestSchema = z.object({
  fileName: z.string().trim().min(1).max(220),
  contentType: z.string().trim().min(1).max(160).default("application/octet-stream"),
  folder: z.string().trim().min(1).max(300),
  fileSize: z.coerce.number().int().min(1).optional(),
  purpose: z.enum(["contact_form", "user_dp", "admin"]).default("admin"),
});

function sanitizeFolder(value: string) {
  return value.replace(/\\/g, "/").replace(/(^\/+|\/+$)/g, "").replace(/\.\./g, "");
}

function sanitizeFileName(value: string) {
  return value.replace(/[^a-zA-Z0-9._-]+/g, "-").replace(/^-+|-+$/g, "") || "file";
}

export async function POST(request: Request) {
  const parsed = uploadRequestSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return jsonResponse({ success: false, message: "Invalid upload request", errors: parsed.error.issues }, 400);

  const folder = sanitizeFolder(parsed.data.folder);

  if (parsed.data.purpose === "admin") {
    const auth = await getAuthenticatedAdmin();
    if (auth.error) return auth.error;
  } else if (parsed.data.purpose === "contact_form") {
    if (folder !== "private/contact_form") {
      return jsonResponse({ success: false, message: "Contact attachments must be uploaded to the contact form folder" }, 403);
    }
    if (!CONTACT_ALLOWED_TYPES.has(parsed.data.contentType) || !parsed.data.fileSize || parsed.data.fileSize > CONTACT_MAX_FILE_SIZE) {
      return jsonResponse({ success: false, message: "Contact attachment type or size is not allowed" }, 403);
    }
  } else if (parsed.data.purpose === "user_dp") {
    return jsonResponse({ success: false, message: "User avatar uploads are not enabled yet" }, 403);
  }

  const fileName = sanitizeFileName(parsed.data.fileName);
  const fileKey = `${folder}/${Date.now()}-${fileName}`;

  try {
    const { s3Client } = await import("@/lib/s3");
    const command = new PutObjectCommand({
      Bucket: process.env.S3_BUCKET_NAME!,
      Key: fileKey,
      ContentType: parsed.data.contentType,
    });

    const signedUrl = await getSignedUrl(s3Client, command, { expiresIn: 60 });
    return jsonResponse({ success: true, signedUrl, fileKey }, 200);
  } catch (error) {
    return jsonResponse({ success: false, message: (error as Error).message }, 500);
  }
}
