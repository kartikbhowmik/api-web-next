import { NextResponse } from "next/server";
import { z } from "zod";
import axios from "axios";
import { connectToDatabase } from "@/lib/mongodb";
import { getEnv } from "@/lib/env";
import { Storage } from "@/models/Storage";
import {ContactForm} from "@/models/ContactForm";

export const runtime = "nodejs";

const MAX_FILE_SIZE = 2 * 1024 * 1024;
const ACCEPTED_TYPES = ["image/jpg", "image/jpeg", "image/png", "application/pdf"];

const ContactSchema = z.object({
  fullname: z.string().trim().min(2, "Full name must be at least 2 characters"),
  email: z.string().trim().email("Enter a valid email address"),
  subject: z.string().trim().min(5, "Subject must be at least 5 characters"),
  message: z.string().trim().min(10, "Message must be at least 10 characters"),
  file: z
    .instanceof(File)
    .refine((file) => file.size <= MAX_FILE_SIZE, "Max file size is 2MB")
    .refine((file) => ACCEPTED_TYPES.includes(file.type), "Unsupported file type")
    .optional(),
});

function formatValidationErrors(error: z.ZodError) {
  return error.issues.map((issue) => ({
    field: issue.path.join("."),
    message: issue.message,
  }));
}

function getOptionalFile(formData: FormData) {
  const file = formData.get("file");

  if (!(file instanceof File) || file.size === 0) {
    return undefined;
  }

  return file;
}

async function uploadAttachment(file: File) {
  const { BASE_URL } = getEnv();
  const presignedResponse = await axios.post(`${BASE_URL}/api/v1/s3/upload-file`, {
    fileName: file.name,
    folder: "private/contact_form",
    contentType: file.type,
    fileSize: file.size,
    purpose: "contact_form",
  });

  const signedUrl = presignedResponse.data?.signedUrl;
  const fileKey = presignedResponse.data?.fileKey;

  if (!signedUrl || !fileKey) {
    throw new Error("Could not prepare attachment upload");
  }

  const uploadResponse = await axios.put(signedUrl, file, {
    headers: {
      "Content-Type": file.type,
    },
  });

  if (uploadResponse.status !== 200) {
    throw new Error("Attachment upload failed");
  }

  return Storage.create({
    name: file.name,
    key: fileKey,
    size: file.size,
    mime_type: file.type,
    category: "contact_form",
    status: "private",
  });
}

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const parsed = ContactSchema.safeParse({
      fullname: formData.get("fullname"),
      email: formData.get("email"),
      subject: formData.get("subject"),
      message: formData.get("message"),
      file: getOptionalFile(formData),
    });

    if (!parsed.success) {
      return NextResponse.json(
        {
          message: "Please review the highlighted fields and try again.",
          errors: formatValidationErrors(parsed.error),
        },
        { status: 400 }
      );
    }

    await connectToDatabase();

    const fileUploadResult = parsed.data.file ? await uploadAttachment(parsed.data.file) : null;

    await ContactForm.create({
      fullname: parsed.data.fullname,
      email: parsed.data.email,
      subject: parsed.data.subject,
      file: fileUploadResult?._id,
      message: parsed.data.message,
    });

    return NextResponse.json(
      { message: "Thanks for contacting us. We will get back to you soon." },
      { status: 201 }
    );
  } catch (error) {
    console.error("Contact form submission failed", error);

    return NextResponse.json(
      { message: "We could not submit your message right now. Please try again later." },
      { status: 500 }
    );
  }
}
