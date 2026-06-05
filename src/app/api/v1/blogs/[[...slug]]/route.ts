import { z } from "zod";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

import { getEnv } from "@/lib/env";
import { getRedisClient } from "@/lib/redis";
import { verifyJwt } from "@/lib/jwt";
import { connectToDatabase } from "@/lib/mongodb";
import { Blog } from "@/models/Blog";
import { User } from "@/models/User";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

type PublicBlogLike = {
  title?: string; slug?: string; description?: string; content?: string; content_navigator?: string; status?: string;
  thumbnail?: { key?: string; url?: string } | null; video?: { yt_vdo_source?: string; key?: string } | null;
  author?: { full_name?: string; username?: string; avatar?: { key?: string } | null } | null;
  category?: { name?: string; slug?: string } | null; tags?: Array<{ name?: string; slug?: string } | null>;
  ad?: { link?: string; image?: { key?: string } | null } | null; total_likes?: number; total_comments?: number;
  allow_comments?: boolean; show_comments?: boolean; createdAt?: Date | string;
};

function publicFileUrl(key?: string) {
  if (!key) return undefined;
  const bucket = process.env.S3_BUCKET_NAME;
  const region = process.env.AWS_REGION;
  return bucket && region ? `https://${bucket}.s3.${region}.amazonaws.com/${key}` : undefined;
}

function serializePublicBlog(blog: PublicBlogLike) {
  const authorName = blog.author?.full_name || blog.author?.username || "Solved PYQs";
  return {
    content: {
      title: blog.title || "Untitled blog",
      author: { name: authorName, dp: publicFileUrl(blog.author?.avatar?.key) },
      published_date: blog.createdAt ? new Date(blog.createdAt).toISOString() : new Date().toISOString(),
      category: { name: blog.category?.name || "Uncategorized", slug: blog.category?.slug || "uncategorized" },
      totalLikes: blog.total_likes ?? 0,
      totalComments: blog.total_comments ?? 0,
      thumbnail: publicFileUrl(blog.thumbnail?.key),
      video: blog.video?.yt_vdo_source || blog.video?.key || "",
      body: blog.content || blog.description || "",
      tags: (blog.tags ?? []).filter(Boolean).map((tag) => ({ name: tag?.name || "", slug: tag?.slug || "" })).filter((tag) => tag.name && tag.slug),
    },
    sidebar: {
      contentNavigator: blog.content_navigator || "",
      ad: blog.ad?.link && blog.ad.image?.key ? { link: blog.ad.link, img: publicFileUrl(blog.ad.image.key) } : undefined,
    },
    comments: {
      allowComments: blog.allow_comments ?? true,
      showComments: blog.show_comments ?? true,
      totalComments: blog.total_comments ?? 0,
      data: [],
    },
  };
}

async function getOptionalAdmin() {
  const accessToken = (await cookies()).get("accessToken")?.value;
  if (!accessToken) return null;
  try {
    const payload = verifyJwt({ token: accessToken, secret: getEnv().JWT_ACCESS_SECRET }) as { id?: string; role?: string };
    if (!payload.id || payload.role !== "admin") return null;
    await connectToDatabase();
    return User.findOne({ _id: payload.id, role: "admin", status: "active" }).select("_id").lean();
  } catch {
    return null;
  }
}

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
  if (slug && slug.length === 1) {
    const postSlug = slug[0];

    try {
      getEnv();
      const redis = await getRedisClient();
      const cacheKey = `blog:${postSlug}`;
      const cachedValue = await redis.get(cacheKey);

      if (cachedValue) {
        return NextResponse.json(
          { success: true, message: "Blog data fetched successfully", data: JSON.parse(cachedValue) },
          { status: 200 },
        );
      }

      await connectToDatabase();
      const blog = await Blog.findOne({ slug: postSlug })
        .populate({ path: "thumbnail", select: "key" })
        .populate({ path: "video", select: "key yt_vdo_source" })
        .populate({ path: "author", select: "full_name username avatar", populate: { path: "avatar", select: "key" } })
        .populate({ path: "category", select: "name slug" })
        .populate({ path: "tags", select: "name slug" })
        .populate({ path: "ad", select: "link image", populate: { path: "image", select: "key" } })
        .select("title slug description content content_navigator thumbnail video author category tags ad total_likes total_comments allow_comments show_comments status createdAt")
        .lean();

      if (!blog) {
        return NextResponse.json({ success: false, message: "Blog post not found" }, { status: 404 });
      }

      if ((blog as PublicBlogLike).status !== "public") {
        const admin = await getOptionalAdmin();
        if (!admin) {
          return NextResponse.json({ success: false, message: "Unauthorized to view this blog post" }, { status: 403 });
        }
      }

      const payload = serializePublicBlog(blog as unknown as PublicBlogLike);
      if ((blog as PublicBlogLike).status === "public") {
        await redis.set(cacheKey, JSON.stringify(payload), { EX: 60 * 60 });
      }

      return NextResponse.json({ success: true, message: "Blog data fetched successfully", data: payload }, { status: 200 });
    } catch (error) {
      console.error("GET /api/v1/blogs/[slug] failed", error);

      return NextResponse.json(
        { success: false, message: "Unable to fetch Blog data at the moment" },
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
