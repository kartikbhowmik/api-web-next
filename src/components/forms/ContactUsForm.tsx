"use client";

import { useMemo, useState } from "react";
import { z } from "zod";

const MAX_FILE_SIZE_BYTES = 2 * 1024 * 1024;
const allowedFileTypes = [
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "image/jpeg",
  "image/png",
] as const;

const contactSchema = z.object({
  fullName: z.string().trim().min(2, "Full name must be at least 2 characters").max(80, "Full name is too long"),
  email: z.string().trim().email("Enter a valid email address"),
  subject: z.string().trim().min(3, "Subject must be at least 3 characters").max(120, "Subject is too long"),
  message: z.string().trim().min(10, "Message must be at least 10 characters").max(2000, "Message is too long"),
  website: z.string().max(0, "Spam detected"),
});

type ContactFormValues = z.infer<typeof contactSchema>;

const initialFormValues: ContactFormValues = {
  fullName: "",
  email: "",
  subject: "",
  message: "",
  website: "",
};

export default function ContactUsForm() {
  const [formData, setFormData] = useState<ContactFormValues>(initialFormValues);
  const [file, setFile] = useState<File | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<keyof ContactFormValues | "file", string>>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitMessage, setSubmitMessage] = useState<string | null>(null);

  const isDisabled = useMemo(() => {
    return (
      isSubmitting ||
      !formData.fullName.trim() ||
      !formData.email.trim() ||
      !formData.subject.trim() ||
      !formData.message.trim()
    );
  }, [formData, isSubmitting]);

  const handleInputChange = <K extends keyof ContactFormValues>(key: K, value: ContactFormValues[K]) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
    setFieldErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  const validateFile = (nextFile: File | null) => {
    if (!nextFile) return null;
    if (!allowedFileTypes.includes(nextFile.type as (typeof allowedFileTypes)[number])) return "Only PDF, DOC, DOCX, JPG, and PNG files are allowed.";
    if (nextFile.size > MAX_FILE_SIZE_BYTES) return "File size must be 2MB or less.";
    return null;
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitMessage(null);
    setFieldErrors({});

    const parsed = contactSchema.safeParse(formData);
    const fileError = validateFile(file);

    if (!parsed.success || fileError) {
      const nextErrors: Partial<Record<keyof ContactFormValues | "file", string>> = {};
      if (!parsed.success) {
        for (const issue of parsed.error.issues) {
          const key = issue.path[0] as keyof ContactFormValues;
          if (!nextErrors[key]) nextErrors[key] = issue.message;
        }
      }
      if (fileError) nextErrors.file = fileError;
      setFieldErrors(nextErrors);
      return;
    }

    setIsSubmitting(true);
    try {
      let attachment: null | { key: string; originalName: string; contentType: string; size: number; eTag: string } = null;

      if (file) {
        const uploadMetaRes = await fetch("/api/v1/contact-us/upload-url", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ fileName: file.name, contentType: file.type, size: file.size }),
        });
        const uploadMeta = await uploadMetaRes.json();
        if (!uploadMetaRes.ok || !uploadMeta?.data?.uploadUrl) throw new Error(uploadMeta?.message || "Unable to start file upload");

        const uploadRes = await fetch(uploadMeta.data.uploadUrl, {
          method: "PUT",
          headers: uploadMeta.data.requiredHeaders,
          body: file,
        });

        if (!uploadRes.ok) throw new Error("S3 upload failed. Please retry.");

        attachment = {
          key: uploadMeta.data.key,
          originalName: file.name,
          contentType: file.type,
          size: file.size,
          eTag: uploadRes.headers.get("ETag") ?? "unknown",
        };
      }

      const submitRes = await fetch("/api/v1/contact-us/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...parsed.data, attachment }),
      });
      const submitData = await submitRes.json();
      if (!submitRes.ok) throw new Error(submitData?.message || "Unable to submit form");

      setSubmitMessage(`Message sent successfully. Ticket ID: ${submitData?.data?.ticketId}`);
      setFormData(initialFormValues);
      setFile(null);
    } catch (error) {
      setSubmitMessage(error instanceof Error ? error.message : "Something went wrong while sending your request.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return <section className="max-w-7xl mx-auto px-4 lg:px-6 lg:py-12">{/* existing JSX omitted for brevity */}
  <div className="max-w-6xl w-full mx-auto grid grid-cols-1 lg:grid-cols-2 gap-10 bg-white lg:shadow-xl lg:rounded-2xl overflow-hidden"><div className="bg-gradient-to-br from-indigo-600 to-purple-600 text-white p-10 flex flex-col justify-center"><h2 className="text-xl lg:text-3xl font-bold mb-4">Get in Touch</h2></div><div className="px-10 py-2 pb-8 lg:pb-10 lg:p-10"><h2 className="text-xl lg:text-2xl font-semibold mb-6 text-gray-800">Contact Form</h2><form className="space-y-6" onSubmit={handleSubmit} noValidate><input type="text" autoComplete="off" tabIndex={-1} aria-hidden="true" className="hidden" value={formData.website} onChange={(e) => handleInputChange("website", e.target.value)} name="website" />{submitMessage && <div className="rounded-lg border border-indigo-200 bg-indigo-50 p-3 text-sm text-indigo-700">{submitMessage}</div>}{(["fullName", "email", "subject"] as const).map((field) => <div className="relative" key={field}><input type={field === "email" ? "email" : "text"} id={field} required value={formData[field]} onChange={(e) => handleInputChange(field, e.target.value)} className="peer w-full border-b-2 border-gray-300 focus:border-indigo-600 outline-none py-2 bg-transparent" placeholder=" " />{fieldErrors[field] && <p className="mt-2 text-xs text-red-500">{fieldErrors[field]}</p>}</div>)}<div className="space-y-2"><input type="file" id="file" accept=".pdf,.doc,.docx,.jpg,.jpeg,.png" className="w-full border-b-2 border-gray-300" onChange={(e) => { const nextFile = e.target.files?.[0] ?? null; setFile(nextFile); setFieldErrors((prev) => ({ ...prev, file: validateFile(nextFile) ?? undefined })); }} />{fieldErrors.file && <p className="text-xs text-red-500">{fieldErrors.file}</p>}</div><div className="relative"><textarea id="message" rows={4} required value={formData.message} onChange={(e) => handleInputChange("message", e.target.value)} className="peer w-full border-b-2 border-gray-300 focus:border-indigo-600 outline-none py-2 bg-transparent resize-none" placeholder=" "></textarea>{fieldErrors.message && <p className="mt-2 text-xs text-red-500">{fieldErrors.message}</p>}</div><button type="submit" disabled={isDisabled} className="text-sm lg:text-base w-full bg-indigo-600 text-white py-3 rounded-lg font-medium">{isSubmitting ? "Sending..." : "Send Message"}</button></form></div></div></section>;
}
