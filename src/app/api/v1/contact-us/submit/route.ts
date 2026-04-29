import { NextRequest, NextResponse } from "next/server";
import { ZodError } from "zod";
import crypto from "node:crypto";
import { contactSchema } from "@/lib/contact-upload";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const payload = contactSchema.parse(body);

    const ticketId = `ct_${Date.now()}_${crypto.randomUUID().slice(0, 8)}`;

    return NextResponse.json(
      {
        success: true,
        message: "Contact request accepted",
        data: {
          ticketId,
          attachmentVerified: Boolean(payload.attachment),
        },
      },
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json({ success: false, message: "Validation failed", issues: error.issues }, { status: 422 });
    }

    return NextResponse.json({ success: false, message: "Unable to submit contact form" }, { status: 500 });
  }
}
