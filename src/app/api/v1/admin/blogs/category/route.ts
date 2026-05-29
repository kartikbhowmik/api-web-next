import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { z } from "zod";

import { getEnv } from "@/lib/env";
import { verifyJwt } from "@/lib/jwt";
import { connectToDatabase } from "@/lib/mongodb";
import { BlogCategory } from "@/models/BlogCategory";
import { User } from "@/models/User";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const categoryStatuses = ["public", "private", "draft", "trash"] as const;

type BlogCategoryDuplicate = {
  name?: string;
  slug?: string;
};

const createBlogCategorySchema = z.object({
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

function jsonResponse(body: Record<string, unknown>, status: number) {
  return NextResponse.json(body, { status });
}

function validationResponse(issues: z.ZodIssue[]) {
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

async function getAuthenticatedAdmin() {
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
  const admin = await User.findOne({ _id: payload.id, role: "admin", status: "active" }).select("_id").lean();

  if (!admin) {
    return { error: jsonResponse({ success: false, message: "Admin access required" }, 403) };
  }

  return { admin };
}

export async function POST(request: Request) {
  try {
    const auth = await getAuthenticatedAdmin();
    if (auth.error) return auth.error;

    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return jsonResponse({ success: false, message: "Request body must be valid JSON" }, 400);
    }

    const parsedBody = createBlogCategorySchema.safeParse(body);

    if (!parsedBody.success) {
      return validationResponse(parsedBody.error.issues);
    }

    const { name, slug, status } = parsedBody.data;
    const duplicateCategory = (await BlogCategory.findOne({
      $or: [{ slug }, { name: new RegExp(`^${name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i") }],
    })
      .select("name slug")
      .lean()) as BlogCategoryDuplicate | null;

    if (duplicateCategory) {
      const duplicateField = duplicateCategory.slug === slug ? "slug" : "name";
      return jsonResponse(
        {
          success: false,
          message: "Blog category already exists",
          errors: [{ field: duplicateField, message: `A category with this ${duplicateField} already exists` }],
        },
        409,
      );
    }

    const category = await BlogCategory.create({ name, slug, status });

    return jsonResponse(
      {
        success: true,
        message: "Blog Category created succcessfully",
        data: {
          id: String(category._id),
          name: category.name,
          slug: category.slug,
          status: category.status,
          total_blogs: category.total_blogs,
          createdAt: category.createdAt,
          updatedAt: category.updatedAt,
        },
      },
      201,
    );
  } catch (error) {
    if (error && typeof error === "object" && "code" in error && error.code === 11000) {
      return jsonResponse(
        {
          success: false,
          message: "Blog category already exists",
        },
        409,
      );
    }

    console.error("POST /api/v1/admin/blogs/category failed", error);
    return jsonResponse({ success: false, message: "Unable to create blog category at the moment" }, 500);
  }
}
