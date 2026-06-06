import { PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { z } from "zod";

import { s3Client } from "@/lib/s3";
import { getAuthenticatedAdmin, jsonResponse } from "../../admin/blogs/category/_utils";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const uploadRequestSchema = z.object({
  fileName: z.string().trim().min(1).max(220),
  contentType: z.string().trim().min(1).max(160).default("application/octet-stream"),
  folder: z.string().trim().min(1).max(300),
});

function sanitizeFolder(value: string) {
  return value.replace(/\\/g, "/").replace(/(^\/+|\/+$)/g, "").replace(/\.\./g, "");
}

function sanitizeFileName(value: string) {
  return value.replace(/[^a-zA-Z0-9._-]+/g, "-").replace(/^-+|-+$/g, "") || "file";
}

export async function POST(request: Request) {
  const auth = await getAuthenticatedAdmin();
  if (auth.error) return auth.error;

  const parsed = uploadRequestSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return jsonResponse({ success: false, message: "Invalid upload request", errors: parsed.error.issues }, 400);

  const folder = sanitizeFolder(parsed.data.folder);
  const fileName = sanitizeFileName(parsed.data.fileName);
  const fileKey = `${folder}/${Date.now()}-${fileName}`;

  try {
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
