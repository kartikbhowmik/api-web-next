import { NextRequest, NextResponse } from "next/server";
import { GetObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { s3Client } from "@/lib/s3";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const fileKey = searchParams.get("key");

  if (!fileKey) {
    return NextResponse.json({ error: "File key is required" }, { status: 400 });
  }

  try {
    const command = new GetObjectCommand({
      Bucket: process.env.S3_BUCKET_NAME,
      Key: fileKey,
    });

    // URL expires in 60 minutes
    const url = await getSignedUrl(s3Client, command, { expiresIn: 30 });

    return NextResponse.json({ url });
  } catch (error) {
    console.error("S3 Error:", error);
    return NextResponse.json({ error: "Failed to generate link" }, { status: 500 });
  }
}
