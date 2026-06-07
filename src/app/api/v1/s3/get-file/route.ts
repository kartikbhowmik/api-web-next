import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { GetObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { getEnv } from "@/lib/env";
import { verifyJwt } from "@/lib/jwt";
import { connectToDatabase } from "@/lib/mongodb";
import { User } from "@/models/User";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

type AuthenticatedUser = { id: string; role: "user" | "admin" };

function sanitizeKey(value: string) {
  return value.replace(/\\/g, "/").replace(/^\/+/, "").replace(/\.\./g, "").trim();
}

async function getAuthenticatedUser(): Promise<AuthenticatedUser | null> {
  const cookieStore = await cookies();
  const accessToken = cookieStore.get("accessToken")?.value;
  if (!accessToken) return null;

  try {
    const payload = verifyJwt({ token: accessToken, secret: getEnv().JWT_ACCESS_SECRET }) as { id?: string; role?: "user" | "admin" };
    if (!payload.id || !payload.role) return null;
    await connectToDatabase();
    const user = await User.findOne({ _id: payload.id, role: payload.role, status: "active" }).select("_id role").lean() as { _id: unknown } | null;
    return user ? { id: String(user._id), role: payload.role } : null;
  } catch {
    return null;
  }
}

function canGeneratePresignedUrl(user: AuthenticatedUser, fileKey: string) {
  if (user.role === "admin") return true;
  return fileKey.startsWith("private/notes/");
}

export async function GET(request: NextRequest) {
  const fileKey = sanitizeKey(request.nextUrl.searchParams.get("key") || "");

  if (!fileKey) {
    return NextResponse.json({ success: false, error: "File key is required" }, { status: 400 });
  }

  const user = await getAuthenticatedUser();
  if (!user) {
    return NextResponse.json({ success: false, error: "Authentication required" }, { status: 401 });
  }

  if (!canGeneratePresignedUrl(user, fileKey)) {
    return NextResponse.json({ success: false, error: "You do not have permission to access this file" }, { status: 403 });
  }

  try {
    const { s3Client } = await import("@/lib/s3");
    const command = new GetObjectCommand({
      Bucket: process.env.S3_BUCKET_NAME,
      Key: fileKey,
    });

    const url = await getSignedUrl(s3Client, command, { expiresIn: 60 });

    return NextResponse.json({ success: true, url, expiresIn: 60, expiresAt: new Date(Date.now() + 60_000).toISOString() });
  } catch (error) {
    console.error("S3 Error:", error);
    return NextResponse.json({ success: false, error: "Failed to generate link" }, { status: 500 });
  }
}
