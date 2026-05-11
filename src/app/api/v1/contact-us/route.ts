import { NextResponse } from "next/server";
import { z } from "zod";
import axios from "axios";
import { connectToDatabase } from "@/lib/mongodb";
import { getEnv } from "@/lib/env";
import Storage from "@/models/Storage";
import ContactForm from "@/models/ContactForm";

// 1. Define the Schema
const MAX_FILE_SIZE = 2 * 1024 * 1024; // 2MB
const ACCEPTED_TYPES = ["image/jpg", "image/jpeg", "image/png", "application/pdf"];

const ContactSchema = z.object({
  fullname: z.string().min(2, "Full name is required"),
  email: z.string().email("Invalid email address"),
  subject: z.string().min(5, "Subject must be at least 5 characters"),
  message: z.string().min(10, "Message must be at least 10 characters"),
  file: z
    .instanceof(File)
    .refine((file) => file.size <= MAX_FILE_SIZE, "Max file size is 2MB")
    .refine((file) => ACCEPTED_TYPES.includes(file.type), "Unsupported file type")
    .optional()
    .nullable(),
});

// 2. The POST Handler
export async function POST(req: Request) {
  try {
    const formData = await req.formData();

    // Extract values
    const data = {
      fullname: formData.get("fullname"),
      email: formData.get("email"),
      subject: formData.get("subject"),
      message: formData.get("message"),
      file: formData.get("file"),
    };

    // Handle empty file case (Next.js FormData returns an empty File object if no file is uploaded)
    if (data.file instanceof File && data.file.size === 0) {
      data.file = null;
    }

    // Validate
    const validatedData = ContactSchema.parse(data);

    // Upload the file in s3 (if available)
    let fileUploadResult;
    if(validatedData.file){
      const res = await axios.post(`${process.env.BASE_URL}/api/v1/s3/upload-file`, {
        fileName: validatedData.file.name,
        folder: "private/imgs/contact-us",
        contentType: validatedData.file.type
      })

      if(res.data.signedUrl){
        const signedUrl = res.data.signedUrl;
        const fileKey = res.data.fileKey;

        const upload_res = await axios.put(signedUrl, validatedData.file, {
          headers: {
            // Must match the Content-Type used to generate the presigned URL
            'Content-Type': validatedData.file.type, 
          },
        });

        // save file metadata in db :
        if(upload_res.status === 200){
          getEnv()
          await connectToDatabase()
          fileUploadResult = await Storage.create({
            name: validatedData.file.name,
            key: fileKey,
            size: validatedData.file.size,
            type: validatedData.file.type,
            category: "contact-form"
          })
        }
      }
    }

    // Save the form data in db (with file id or without file id)
    const uploadedFileId = fileUploadResult?._id;
    
    await ContactForm.create({
      fullname: validatedData.fullname,
      email: validatedData.email,
      subject: validatedData.subject,
      file: uploadedFileId,
      message: validatedData.message
    })

    return NextResponse.json(
      { message: "Form submitted successfully" },
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { message: "Validation failed", errors: error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { message: "Internal Server Error", error },
      { status: 500 }
    );
  }
}
