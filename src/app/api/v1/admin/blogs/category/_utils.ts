import mongoose from "mongoose";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { z } from "zod";

import { getEnv } from "@/lib/env";
import { verifyJwt } from "@/lib/jwt";
import { connectToDatabase } from "@/lib/mongodb";
import { BlogCategory } from "@/models/BlogCategory";
import { User } from "@/models/User";

export const categoryStatuses = ["public", "private", "draft", "trash"] as const;
export type BlogCategoryStatus = (typeof categoryStatuses)[number];

export type SerializedBlogCategory = {
  id: string;
  name: string;
  slug: string;
  status: BlogCategoryStatus;
  total_blogs: number;
  createdAt: Date | string;
  updatedAt: Date | string;
};

export type BlogCategoryDocumentLike = {
  _id: unknown;
  name: string;
  slug: string;
  status: BlogCategoryStatus;
  total_blogs?: number;
  createdAt?: Date | string;
  updatedAt?: Date | string;
};

type BlogCategoryDuplicate = {
  name?: string;
  slug?: string;
};

export const blogCategorySchema = z.object({
  name: z
    .string({ required_error: "Name is required" })
    .trim()
    .min(2, "Name must be at least 2 characters")
    .max(60, "Name must be 60 characters or less"),
  slug: z
    .string({ required_error: "Slug is required" })
    .trim()
    .toLowerCase()
    .min(2, "Slug must be at least 2 characters")
    .max(80, "Slug must be 80 characters or less")
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug must use lowercase letters, numbers, and single hyphens"),
  status: z.enum(categoryStatuses).default("draft"),
});

export const updateBlogCategorySchema = blogCategorySchema.partial().refine((value) => Object.keys(value).length > 0, {
  message: "At least one field is required",
});

export function jsonResponse(body: Record<string, unknown>, status: number) {
  return NextResponse.json(body, { status });
}

export function validationResponse(issues: z.ZodIssue[]) {
  return jsonResponse(
    {
      success: false,
      message: "Validation failed",
      errors: issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message,
      })),
    },
    400,
  );
}

export async function parseJsonBody(request: Request) {
  try {
    return { body: await request.json() };
  } catch {
    return { error: jsonResponse({ success: false, message: "Request body must be valid JSON" }, 400) };
  }
}

export async function getAuthenticatedAdmin() {
  const cookieStore = await cookies();
  const accessToken = cookieStore.get("accessToken")?.value;

  if (!accessToken) {
    return { error: jsonResponse({ success: false, message: "Authentication required" }, 401) };
  }

  let payload: { id?: string; role?: string };

  try {
    payload = verifyJwt({ token: accessToken, secret: getEnv().JWT_ACCESS_SECRET });
  } catch {
    return { error: jsonResponse({ success: false, message: "Invalid or expired authentication" }, 401) };
  }

  if (!payload.id || payload.role !== "admin") {
    return { error: jsonResponse({ success: false, message: "Admin access required" }, 403) };
  }

  await connectToDatabase();
  const admin = await User.findOne({ _id: payload.id, role: "admin", status: "active" }).select("_id full_name email username role status").lean();

  if (!admin) {
    return { error: jsonResponse({ success: false, message: "Admin access required" }, 403) };
  }

  return { admin };
}

export function isValidObjectId(id: string) {
  return mongoose.Types.ObjectId.isValid(id);
}

export function serializeBlogCategory(category: BlogCategoryDocumentLike): SerializedBlogCategory {
  return {
    id: String(category._id),
    name: category.name,
    slug: category.slug,
    status: category.status,
    total_blogs: category.total_blogs ?? 0,
    createdAt: category.createdAt ?? new Date(0).toISOString(),
    updatedAt: category.updatedAt ?? new Date(0).toISOString(),
  };
}

function escapeRegex(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export async function findDuplicateCategory({ name, slug, excludeId }: { name?: string; slug?: string; excludeId?: string }) {
  const duplicateChecks = [];

  if (slug) duplicateChecks.push({ slug });
  if (name) duplicateChecks.push({ name: new RegExp(`^${escapeRegex(name)}$`, "i") });

  if (!duplicateChecks.length) return null;

  const query: Record<string, unknown> = { $or: duplicateChecks };

  if (excludeId) {
    query._id = { $ne: excludeId };
  }

  return (await BlogCategory.findOne(query).select("name slug").lean()) as BlogCategoryDuplicate | null;
}

export function duplicateCategoryResponse(duplicateCategory: BlogCategoryDuplicate, slug?: string) {
  const duplicateField = slug && duplicateCategory.slug === slug ? "slug" : "name";

  return jsonResponse(
    {
      success: false,
      message: "Blog category already exists",
      errors: [{ field: duplicateField, message: `A category with this ${duplicateField} already exists` }],
    },
    409,
  );
}

export function duplicateKeyResponse() {
  return jsonResponse({ success: false, message: "Blog category already exists" }, 409);
}

export function isMongoDuplicateKeyError(error: unknown) {
  return Boolean(error && typeof error === "object" && "code" in error && error.code === 11000);
}
