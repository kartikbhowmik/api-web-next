import { z } from "zod";

import { BlogTag } from "@/models/BlogTag";
import {
  getAuthenticatedAdmin,
  isMongoDuplicateKeyError,
  isValidObjectId,
  jsonResponse,
  parseJsonBody,
  validationResponse,
} from "../_utils";

export { getAuthenticatedAdmin, isMongoDuplicateKeyError, isValidObjectId, jsonResponse, parseJsonBody, validationResponse };

export const tagStatuses = ["public", "private", "draft", "trash"] as const;
export type BlogTagStatus = (typeof tagStatuses)[number];

export const blogTagSchema = z.object({
  name: z.string({ required_error: "Name is required" }).trim().min(1, "Name is required").max(60, "Name must be 60 characters or less"),
  slug: z
    .string({ required_error: "Slug is required" })
    .trim()
    .toLowerCase()
    .min(1, "Slug is required")
    .max(80, "Slug must be 80 characters or less")
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug must use lowercase letters, numbers, and single hyphens"),
  status: z.enum(tagStatuses).default("draft"),
});

export const updateBlogTagSchema = blogTagSchema.partial().refine((value) => Object.keys(value).length > 0, {
  message: "At least one field is required",
});

export type BlogTagDocumentLike = {
  _id: unknown;
  name: string;
  slug: string;
  status?: BlogTagStatus;
  total_blogs?: number;
  createdAt?: Date | string;
  updatedAt?: Date | string;
};

type BlogTagDuplicate = {
  name?: string;
  slug?: string;
};

export function serializeBlogTag(tag: BlogTagDocumentLike) {
  return {
    id: String(tag._id),
    name: tag.name,
    slug: tag.slug,
    status: tag.status ?? "draft",
    total_blogs: tag.total_blogs ?? 0,
    createdAt: tag.createdAt ?? new Date(0).toISOString(),
    updatedAt: tag.updatedAt ?? new Date(0).toISOString(),
  };
}

function escapeRegex(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export async function findDuplicateTag({ name, slug, excludeId }: { name?: string; slug?: string; excludeId?: string }) {
  const duplicateChecks = [];
  if (slug) duplicateChecks.push({ slug });
  if (name) duplicateChecks.push({ name: new RegExp(`^${escapeRegex(name)}$`, "i") });

  if (!duplicateChecks.length) return null;

  const query: Record<string, unknown> = { $or: duplicateChecks };
  if (excludeId) query._id = { $ne: excludeId };

  return (await BlogTag.findOne(query).select("name slug").lean()) as BlogTagDuplicate | null;
}

export function duplicateTagResponse(duplicateTag?: BlogTagDuplicate | null, slug?: string) {
  const duplicateField = slug && duplicateTag?.slug === slug ? "slug" : "name";

  return jsonResponse(
    {
      success: false,
      message: "Blog tag already exists",
      errors: [{ field: duplicateField, message: `A tag with this ${duplicateField} already exists` }],
    },
    409,
  );
}
