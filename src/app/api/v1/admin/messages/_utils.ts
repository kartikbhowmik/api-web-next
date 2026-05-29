import { z } from "zod";

import {
  getAuthenticatedAdmin,
  isMongoDuplicateKeyError,
  isValidObjectId,
  jsonResponse,
  parseJsonBody,
  validationResponse,
} from "@/app/api/v1/admin/blogs/category/_utils";

export { getAuthenticatedAdmin, isMongoDuplicateKeyError, isValidObjectId, jsonResponse, parseJsonBody, validationResponse };

export const messageStatuses = ["submitted", "replied", "spam", "trash"] as const;
export type ContactMessageStatus = (typeof messageStatuses)[number];

export const updateContactMessageSchema = z
  .object({
    fullname: z.string().trim().min(2, "Full name must be at least 2 characters").max(120, "Full name must be 120 characters or less").optional(),
    email: z.string().trim().email("Enter a valid email address").max(254, "Email must be 254 characters or less").optional(),
    subject: z.string().trim().min(2, "Subject must be at least 2 characters").max(180, "Subject must be 180 characters or less").optional(),
    message: z.string().trim().min(1, "Message is required").max(5000, "Message must be 5000 characters or less").optional(),
    status: z.enum(messageStatuses).optional(),
    reply_content: z.string().trim().max(5000, "Reply content must be 5000 characters or less").optional().or(z.literal("")),
  })
  .refine((value) => Object.keys(value).length > 0, {
    message: "At least one field is required",
  });

export type ContactMessageDocumentLike = {
  _id: unknown;
  fullname: string;
  email: string;
  subject: string;
  message: string;
  file?: { _id?: unknown; name?: string; key?: string; mime_type?: string; size?: number } | string | null;
  replied_by?: { _id?: unknown; full_name?: string; email?: string } | string | null;
  reply_content?: string;
  status: ContactMessageStatus;
  createdAt?: Date | string;
  updatedAt?: Date | string;
};

function serializeFile(file: ContactMessageDocumentLike["file"]) {
  if (!file) return null;
  if (typeof file === "string") return { id: file, name: "", key: "", mime_type: "", size: 0 };

  return {
    id: String(file._id ?? ""),
    name: file.name ?? "",
    key: file.key ?? "",
    mime_type: file.mime_type ?? "",
    size: file.size ?? 0,
  };
}

function serializeAdmin(admin: ContactMessageDocumentLike["replied_by"]) {
  if (!admin) return null;
  if (typeof admin === "string") return { id: admin, full_name: "", email: "" };

  return {
    id: String(admin._id ?? ""),
    full_name: admin.full_name ?? "",
    email: admin.email ?? "",
  };
}

export function serializeContactMessage(message: ContactMessageDocumentLike) {
  return {
    id: String(message._id),
    fullname: message.fullname,
    email: message.email,
    subject: message.subject,
    message: message.message,
    file: serializeFile(message.file),
    replied_by: serializeAdmin(message.replied_by),
    reply_content: message.reply_content ?? "",
    status: message.status,
    createdAt: message.createdAt ?? new Date(0).toISOString(),
    updatedAt: message.updatedAt ?? new Date(0).toISOString(),
  };
}
