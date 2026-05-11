"use client";

import { useMemo, useRef, useState } from "react";
import axios from "axios";
import {
  FaClock,
  FaEnvelope,
  FaLocationDot,
  FaPaperclip,
  FaPhone,
  FaShieldHalved,
} from "react-icons/fa6";
import { extractApiError } from "@/lib/api-client";

const CONTACT_API_ENDPOINT = "/api/v1/contact-us";
const MAX_FILE_SIZE = 2 * 1024 * 1024;
const ACCEPTED_FILE_TYPES = ["image/jpeg", "image/jpg", "image/png", "application/pdf"];

const initialFormData = {
  fullname: "",
  email: "",
  subject: "",
  message: "",
};

type ContactFormData = typeof initialFormData;
type ContactField = keyof ContactFormData | "file";

type ContactApiError = {
  field?: string;
  message: string;
};

const fieldLabels: Record<ContactField, string> = {
  fullname: "Full name",
  email: "Email address",
  subject: "Subject",
  message: "Message",
  file: "Attachment",
};

function normalizeFieldErrors(errors: unknown): Record<string, string> {
  if (Array.isArray(errors)) {
    return errors.reduce<Record<string, string>>((acc, item: ContactApiError) => {
      if (item.field && item.message) {
        acc[item.field] = item.message;
      }
      return acc;
    }, {});
  }

  if (errors && typeof errors === "object") {
    return Object.entries(errors).reduce<Record<string, string>>((acc, [field, messages]) => {
      if (Array.isArray(messages) && typeof messages[0] === "string") {
        acc[field] = messages[0];
      } else if (typeof messages === "string") {
        acc[field] = messages;
      }
      return acc;
    }, {});
  }

  return {};
}

export default function ContactUsForm() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [formData, setFormData] = useState<ContactFormData>(initialFormData);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const isFormIncomplete = useMemo(
    () =>
      !formData.fullname.trim() ||
      !formData.email.trim() ||
      !formData.subject.trim() ||
      !formData.message.trim(),
    [formData]
  );

  const updateField = (field: keyof ContactFormData, value: string) => {
    setFormData((current) => ({ ...current, [field]: value }));
    setSuccessMessage(null);
    setErrorMessage(null);
    setFieldErrors((current) => {
      const nextErrors = { ...current };
      delete nextErrors[field];
      return nextErrors;
    });
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] ?? null;
    setSuccessMessage(null);
    setErrorMessage(null);

    if (!file) {
      setSelectedFile(null);
      setFieldErrors((current) => {
        const nextErrors = { ...current };
        delete nextErrors.file;
        return nextErrors;
      });
      return;
    }

    if (!ACCEPTED_FILE_TYPES.includes(file.type)) {
      setSelectedFile(null);
      event.target.value = "";
      setFieldErrors((current) => ({
        ...current,
        file: "Please upload a PDF, JPG, or PNG file.",
      }));
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      setSelectedFile(null);
      event.target.value = "";
      setFieldErrors((current) => ({
        ...current,
        file: "Attachment must be 2MB or smaller.",
      }));
      return;
    }

    setSelectedFile(file);
    setFieldErrors((current) => {
      const nextErrors = { ...current };
      delete nextErrors.file;
      return nextErrors;
    });
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSuccessMessage(null);
    setErrorMessage(null);
    setFieldErrors({});

    if (isFormIncomplete) {
      setErrorMessage("Please complete all required fields before sending your message.");
      return;
    }

    setIsSubmitting(true);

    const payload = new FormData();
    payload.append("fullname", formData.fullname.trim());
    payload.append("email", formData.email.trim());
    payload.append("subject", formData.subject.trim());
    payload.append("message", formData.message.trim());

    if (selectedFile) {
      payload.append("file", selectedFile);
    }

    try {
      const response = await axios.post<{ message?: string }>(CONTACT_API_ENDPOINT, payload);
      setSuccessMessage(
        response.data.message || "Thanks for reaching out. Our support team will reply soon."
      );
      setFormData(initialFormData);
      setSelectedFile(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    } catch (error) {
      const parsedError = extractApiError(error);
      setErrorMessage(parsedError.message || "We could not send your message. Please try again.");

      if (axios.isAxiosError(error)) {
        const apiErrors = (error.response?.data as { errors?: unknown } | undefined)?.errors;
        setFieldErrors(normalizeFieldErrors(apiErrors));
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const inputBaseClass =
    "peer w-full border-b-2 border-gray-300 bg-transparent py-3 text-gray-900 outline-none transition focus:border-indigo-600 disabled:cursor-not-allowed disabled:opacity-70";
  const labelBaseClass =
    "absolute left-0 top-3 text-sm text-gray-500 transition-all pointer-events-none peer-placeholder-shown:top-3 peer-placeholder-shown:text-sm peer-placeholder-shown:text-gray-400 peer-focus:-top-4 peer-focus:text-xs peer-focus:text-indigo-600 peer-[:not(:placeholder-shown)]:-top-4 peer-[:not(:placeholder-shown)]:text-xs peer-[:not(:placeholder-shown)]:text-indigo-600";

  return (
    <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:py-12">
      <div className="mx-auto max-w-6xl overflow-hidden rounded-3xl bg-white shadow-xl shadow-indigo-100/70 ring-1 ring-gray-100">
        <div className="grid grid-cols-1 lg:grid-cols-[0.9fr_1.1fr]">
          <aside className="relative overflow-hidden bg-gradient-to-br from-indigo-600 via-violet-600 to-purple-700 p-8 text-white sm:p-10 lg:p-12">
            <div className="absolute -right-24 -top-24 h-56 w-56 rounded-full bg-white/10 blur-2xl" />
            <div className="absolute -bottom-24 -left-16 h-64 w-64 rounded-full bg-orange-300/20 blur-3xl" />

            <div className="relative z-10 flex h-full flex-col justify-between gap-10">
              <div>
                <p className="mb-4 inline-flex items-center rounded-full bg-white/15 px-4 py-2 text-xs font-semibold uppercase tracking-[0.25em] text-indigo-50 ring-1 ring-white/20">
                  Contact support
                </p>
                <h1 className="text-3xl font-bold leading-tight sm:text-4xl">Get in Touch</h1>
                <p className="mt-4 max-w-md text-sm leading-6 text-indigo-50 sm:text-base">
                  Have questions, suggestions, or need help with Solved PYQs? Send us a message and we will get back to you as soon as possible.
                </p>
              </div>

              <div className="space-y-4 text-sm">
                <div className="flex items-start gap-3 rounded-2xl bg-white/10 p-4 ring-1 ring-white/15">
                  <FaEnvelope className="mt-1 shrink-0" />
                  <div>
                    <p className="font-semibold">Email us</p>
                    <p className="text-indigo-50">support@solvepyqs.com</p>
                  </div>
                </div>
                <div className="flex items-start gap-3 rounded-2xl bg-white/10 p-4 ring-1 ring-white/15">
                  <FaLocationDot className="mt-1 shrink-0" />
                  <div>
                    <p className="font-semibold">Office</p>
                    <p className="text-indigo-50">Bongaigaon, Assam, India</p>
                  </div>
                </div>
                <div className="flex items-start gap-3 rounded-2xl bg-white/10 p-4 ring-1 ring-white/15">
                  <FaPhone className="mt-1 shrink-0" />
                  <div>
                    <p className="font-semibold">Phone</p>
                    <p className="text-indigo-50">+91 6000****11</p>
                  </div>
                </div>
                <div className="flex items-start gap-3 rounded-2xl bg-white/10 p-4 ring-1 ring-white/15">
                  <FaClock className="mt-1 shrink-0" />
                  <div>
                    <p className="font-semibold">Support hours</p>
                    <p className="text-indigo-50">Mon - Sat, 9AM - 6PM</p>
                  </div>
                </div>
              </div>

              <div className="relative rounded-2xl bg-white/10 p-4 text-sm text-indigo-50 ring-1 ring-white/15">
                <FaShieldHalved className="mb-2" />
                Your information is used only to respond to this enquiry. Attachments are optional and limited to 2MB.
              </div>
            </div>
          </aside>

          <div className="p-6 sm:p-10 lg:p-12">
            <div className="mb-8">
              <p className="text-sm font-semibold uppercase tracking-[0.25em] text-indigo-600">Contact Form</p>
              <h2 className="mt-2 text-2xl font-bold text-gray-900 sm:text-3xl">How can we help?</h2>
              <p className="mt-2 text-sm text-gray-500">
                Share a few details below. Required fields are marked with an asterisk.
              </p>
            </div>

            {successMessage && (
              <div className="mb-6 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800" role="status">
                {successMessage}
              </div>
            )}

            {errorMessage && (
              <div className="mb-6 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700" role="alert">
                {errorMessage}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-7" noValidate>
              <div className="relative pt-2">
                <input
                  id="fullname"
                  name="fullname"
                  type="text"
                  autoComplete="name"
                  value={formData.fullname}
                  onChange={(event) => updateField("fullname", event.target.value)}
                  disabled={isSubmitting}
                  className={inputBaseClass}
                  placeholder=" "
                  aria-invalid={Boolean(fieldErrors.fullname)}
                  aria-describedby={fieldErrors.fullname ? "fullname-error" : undefined}
                  required
                />
                <label htmlFor="fullname" className={labelBaseClass}>
                  {fieldLabels.fullname} *
                </label>
                {fieldErrors.fullname && (
                  <p id="fullname-error" className="mt-2 text-xs font-medium text-red-600">
                    {fieldErrors.fullname}
                  </p>
                )}
              </div>

              <div className="relative pt-2">
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  value={formData.email}
                  onChange={(event) => updateField("email", event.target.value)}
                  disabled={isSubmitting}
                  className={inputBaseClass}
                  placeholder=" "
                  aria-invalid={Boolean(fieldErrors.email)}
                  aria-describedby={fieldErrors.email ? "email-error" : undefined}
                  required
                />
                <label htmlFor="email" className={labelBaseClass}>
                  {fieldLabels.email} *
                </label>
                {fieldErrors.email && (
                  <p id="email-error" className="mt-2 text-xs font-medium text-red-600">
                    {fieldErrors.email}
                  </p>
                )}
              </div>

              <div className="relative pt-2">
                <input
                  id="subject"
                  name="subject"
                  type="text"
                  value={formData.subject}
                  onChange={(event) => updateField("subject", event.target.value)}
                  disabled={isSubmitting}
                  className={inputBaseClass}
                  placeholder=" "
                  aria-invalid={Boolean(fieldErrors.subject)}
                  aria-describedby={fieldErrors.subject ? "subject-error" : undefined}
                  required
                />
                <label htmlFor="subject" className={labelBaseClass}>
                  {fieldLabels.subject} *
                </label>
                {fieldErrors.subject && (
                  <p id="subject-error" className="mt-2 text-xs font-medium text-red-600">
                    {fieldErrors.subject}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="file" className="mb-2 flex items-center gap-2 text-sm font-semibold text-gray-700">
                  <FaPaperclip className="text-indigo-600" />
                  Attachment <span className="font-normal text-gray-400">(optional)</span>
                </label>
                <input
                  ref={fileInputRef}
                  id="file"
                  name="file"
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
                  onChange={handleFileChange}
                  disabled={isSubmitting}
                  className="w-full cursor-pointer rounded-2xl border border-dashed border-gray-300 bg-gray-50 p-3 text-sm text-gray-600 transition file:mr-4 file:cursor-pointer file:rounded-xl file:border-0 file:bg-indigo-600 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-white hover:border-indigo-300 hover:bg-indigo-50/50 disabled:cursor-not-allowed disabled:opacity-70"
                  aria-invalid={Boolean(fieldErrors.file)}
                  aria-describedby="file-help file-error"
                />
                <p id="file-help" className="mt-2 text-xs text-gray-500">
                  Allowed: PDF, JPG, PNG. Maximum file size: 2MB.
                  {selectedFile ? ` Selected: ${selectedFile.name}` : ""}
                </p>
                {fieldErrors.file && (
                  <p id="file-error" className="mt-2 text-xs font-medium text-red-600">
                    {fieldErrors.file}
                  </p>
                )}
              </div>

              <div className="relative pt-2">
                <textarea
                  id="message"
                  name="message"
                  rows={5}
                  value={formData.message}
                  onChange={(event) => updateField("message", event.target.value)}
                  disabled={isSubmitting}
                  className={`${inputBaseClass} resize-none`}
                  placeholder=" "
                  aria-invalid={Boolean(fieldErrors.message)}
                  aria-describedby={fieldErrors.message ? "message-error" : undefined}
                  required
                />
                <label htmlFor="message" className={labelBaseClass}>
                  {fieldLabels.message} *
                </label>
                {fieldErrors.message && (
                  <p id="message-error" className="mt-2 text-xs font-medium text-red-600">
                    {fieldErrors.message}
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={isSubmitting || Boolean(fieldErrors.file)}
                className="cursor-pointer w-full rounded-2xl bg-indigo-600 px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-indigo-200 transition hover:bg-indigo-700 hover:shadow-xl active:scale-[0.99] disabled:cursor-not-allowed disabled:bg-indigo-300 disabled:shadow-none sm:text-base"
              >
                {isSubmitting ? "Sending message..." : "Send Message"}
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
