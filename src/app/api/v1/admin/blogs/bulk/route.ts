import { z } from "zod";

import { getRedisClient } from "@/lib/redis";
import { Blog } from "@/models/Blog";
import {
  getAuthenticatedAdmin,
  isValidObjectId,
  jsonResponse,
  parseJsonBody,
  syncTaxonomyCounts,
  validationResponse,
} from "../_utils";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const bulkBlogSchema = z.object({
  ids: z.array(z.string().trim().refine(isValidObjectId, "Invalid blog id")).min(1, "Select at least one blog").max(1000, "Bulk actions are limited to 1000 blogs at a time"),
  action: z.enum(["status", "delete"]),
  status: z.enum(["public", "private", "draft", "trash"]).optional(),
}).refine((value) => value.action !== "status" || Boolean(value.status), {
  path: ["status"],
  message: "Status is required",
});

async function invalidateBlogCache(slugs: string[]) {
  if (!slugs.length) return;

  try {
    const redis = await getRedisClient();
    await redis.del(slugs.map((slug) => `blog:${slug}`));
  } catch (error) {
    console.warn("Unable to invalidate blog cache after bulk mutation", error);
  }
}

export async function POST(request: Request) {
  try {
    const auth = await getAuthenticatedAdmin();
    if (auth.error) return auth.error;

    const parsedJson = await parseJsonBody(request);
    if (parsedJson.error) return parsedJson.error;

    const parsedBody = bulkBlogSchema.safeParse(parsedJson.body);
    if (!parsedBody.success) return validationResponse(parsedBody.error.issues);

    const ids = [...new Set(parsedBody.data.ids)];
    const existingBlogs = (await Blog.find({ _id: { $in: ids } }).select("_id slug category tags").lean()) as Array<{ _id: unknown; slug?: string; category?: unknown; tags?: unknown[] }>;

    if (!existingBlogs.length) {
      return jsonResponse({ success: false, message: "No matching blogs were found" }, 404);
    }

    await invalidateBlogCache(existingBlogs.map((blog) => blog.slug || "").filter(Boolean));

    if (parsedBody.data.action === "delete") {
      const result = await Blog.deleteMany({ _id: { $in: ids } });
      await Promise.all(existingBlogs.map((blog) => syncTaxonomyCounts({ oldCategory: blog.category, oldTags: blog.tags })));

      return jsonResponse({ success: true, message: `${result.deletedCount ?? 0} blog(s) deleted permanently`, modifiedCount: result.deletedCount ?? 0, ids }, 200);
    }

    const result = await Blog.updateMany({ _id: { $in: ids } }, { $set: { status: parsedBody.data.status } }, { runValidators: true });

    return jsonResponse({ success: true, message: `${result.modifiedCount ?? 0} blog(s) changed to ${parsedBody.data.status}`, modifiedCount: result.modifiedCount ?? 0, ids, status: parsedBody.data.status }, 200);
  } catch (error) {
    console.error("POST /api/v1/admin/blogs/bulk failed", error);
    return jsonResponse({ success: false, message: "Unable to complete bulk blog action at the moment" }, 500);
  }
}
