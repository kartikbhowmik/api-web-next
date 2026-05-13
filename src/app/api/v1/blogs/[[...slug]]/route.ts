import { z } from "zod";
import { NextResponse } from "next/server";

import { getEnv } from "@/lib/env";
import { getRedisClient } from "@/lib/redis";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

interface RouteParams {
  params: Promise<{
    slug?: string[];
  }>;
}

export async function GET(request: Request, { params }: RouteParams) {
  const { slug } = await params;

  // ==========================================
  // CASE 1: Matches /blogs/categories
  // ==========================================
  if (slug && slug.length === 1 && slug[0] === "categories") {
    const categorySchema = z.object({
      name: z.string().min(1),
      slug: z
        .string()
        .min(1)
        .regex(/^[a-z0-9-]+$/),
    });
    const categoriesPayloadSchema = z.array(categorySchema);

    try {
      getEnv();
      const redis = await getRedisClient();
      const cachedValue = await redis.get("blogs:categories");

      if (!cachedValue) {
        return NextResponse.json(
          { success: false, message: "Blogs categories not found" },
          { status: 404 },
        );
      }
      const parsedJson = JSON.parse(cachedValue);
      const categories = categoriesPayloadSchema.parse(parsedJson);

      return NextResponse.json(
        {
          success: true,
          message: "Blogs categories fetched successfully",
          data: categories,
        },
        { status: 200 },
      );
    } catch (error) {
      console.error("GET /api/v1/blogs/categories failed", error);
      return NextResponse.json(
        {
          success: false,
          message: "Unable to fetch Blogs categories at the moment",
        },
        { status: 500 },
      );
    }
  }

  // ==========================================
  // CASE 2: Matches /blogs/[catname]/[page] (e.g., /blogs/all/1)
  // ==========================================
  if (slug && slug.length === 2) {
    const [catname, pageStr] = slug;

    if (!isNaN(Number(pageStr))) {
      const routeParamsSchema = z.object({
        catname: z
          .string()
          .min(1)
          .regex(/^[a-z0-9-]+$/),
        page: z.coerce.number().int().positive(),
      });

      const categorySchema = z.object({
        name: z.string().min(1),
        slug: z
          .string()
          .min(1)
          .regex(/^[a-z0-9-]+$/),
      });

      const blogSchema = z
        .object({
          id: z.union([z.number(), z.string()]),
          title: z.string().min(1),
          slug: z.string().min(1),
          date: z.string().min(1).optional(),
          category: z.string().min(1).optional(),
          cat_slug: z.string().min(1).optional(),
          excerpt: z.string().min(1).optional(),
          description: z.string().min(1).optional(),
        })
        .passthrough();

      const blogListSchema = z.object({
        blogs: z.array(blogSchema),
        pagination: z.object({
          totalCount: z.number().int().nonnegative(),
          totalPage: z.number().int().positive(),
          currentPage: z.number().int().positive(),
        }),
      });

      try {
        getEnv();
        const redis = await getRedisClient();

        // FIX: Construct an object out of the array segments before parsing with Zod
        const parsedParams = routeParamsSchema.safeParse({
          catname: catname,
          page: pageStr,
        });

        if (!parsedParams.success) {
          return NextResponse.json(
            { success: false, message: "Invalid category or page parameter" },
            { status: 400 },
          );
        }

        const { catname: validatedCatname, page: validatedPage } =
          parsedParams.data;

        const categoriesValue = await redis.get("blogs:categories");
        if (!categoriesValue) {
          return NextResponse.json(
            {
              success: false,
              message: "Blogs categories are currently unavailable",
            },
            { status: 503 },
          );
        }

        const categories = z
          .array(categorySchema)
          .parse(JSON.parse(categoriesValue));
        const allowedCategories = new Set(
          categories.map((category) => category.slug),
        );

        if (!allowedCategories.has(validatedCatname)) {
          return NextResponse.json(
            { success: false, message: "Invalid category" },
            { status: 400 },
          );
        }

        const cacheKey = `blogs:category:${validatedCatname}:page:${validatedPage}`;
        const cachedValue = await redis.get(cacheKey);
        if (!cachedValue) {
          return NextResponse.json(
            {
              success: false,
              message: "Blogs not found for this category and page",
            },
            { status: 404 },
          );
        }

        const parsedValue = blogListSchema.parse(JSON.parse(cachedValue));
        return NextResponse.json(
          {
            success: true,
            message: "Blogs fetched successfully",
            data: parsedValue,
          },
          { status: 200 },
        );
      } catch (error) {
        console.error("GET /api/v1/blogs/[catname]/[page] failed", error);
        return NextResponse.json(
          { success: false, message: "Unable to fetch Blogs at the moment" },
          { status: 500 },
        );
      }
    }
  }

  // ==========================================
  // CASE 3: Matches /blogs/[slug] (e.g., /blogs/my-first-post)
  // ==========================================
  // This executes safely because the "categories" check above failed and didn't return early
  if (slug && slug.length === 1) {
    const postSlug = slug[0];

    try {
      getEnv();
      const redis = await getRedisClient();
      const cacheKey = `blog:${postSlug}`;
      const cachedValue = await redis.get(cacheKey);

      if (!cachedValue) {
        return NextResponse.json(
          {
            success: false,
            message: "Blog not found in cache",
          },
          { status: 404 },
        );
      }

      const parsedValue = JSON.parse(cachedValue);

      return NextResponse.json(
        {
          success: true,
          message: "Blog data fetched successfully",
          data: parsedValue,
        },
        { status: 200 },
      );
    } catch (error) {
      console.error("GET /api/v1/blogs/[slug] failed", error);

      return NextResponse.json(
        {
          success: false,
          message: "Unable to fetch Blog data at the moment",
        },
        { status: 500 },
      );
    }
  }

  // Fallback 404
  return NextResponse.json(
    { success: false, error: "Route path not found or invalid format" },
    { status: 404 },
  );
}
