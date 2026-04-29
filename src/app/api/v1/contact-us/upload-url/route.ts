import { NextRequest, NextResponse } from "next/server";
import { ZodError } from "zod";
import { createPresignedUploadUrl } from "@/lib/contact-upload";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const result = createPresignedUploadUrl(body);
    return NextResponse.json({ success: true, data: result }, { status: 200 });
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json({ success: false, message: "Invalid file metadata", issues: error.issues }, { status: 422 });
    }

    return NextResponse.json(
      {
        success: false,
        message: error instanceof Error ? error.message : "Unable to generate upload URL",
      },
      { status: 500 }
    );
  }
}
