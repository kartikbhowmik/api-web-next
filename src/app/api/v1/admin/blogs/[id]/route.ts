import { getRedisClient } from "@/lib/redis";
import { Blog } from "@/models/Blog";
import {
  assertBlogRelations,
  duplicateBlogResponse,
  findDuplicateBlog,
  getAuthenticatedAdmin,
  getBlogById,
  isMongoDuplicateKeyError,
  isValidObjectId,
  jsonResponse,
  normalizeBlogPayload,
  parseJsonBody,
  serializeBlog,
  syncTaxonomyCounts,
  updateBlogSchema,
  validationResponse,
  type BlogDocumentLike,
} from "../_utils";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

type BlogRouteContext = {
  params: Promise<{ id: string }>;
};


async function invalidateBlogCache(slug?: string) {
  if (!slug) return;
  try {
    const redis = await getRedisClient();
    await redis.del(`blog:${slug}`);
  } catch (error) {
    console.warn("Unable to invalidate blog cache", error);
  }
}

async function getBlogId(context: BlogRouteContext) {
  const { id } = await context.params;

  if (!isValidObjectId(id)) return { error: jsonResponse({ success: false, message: "Invalid blog id" }, 400) };

  return { id };
}

export async function GET(_request: Request, context: BlogRouteContext) {
  try {
    const auth = await getAuthenticatedAdmin();
    if (auth.error) return auth.error;

    const blogId = await getBlogId(context);
    if (blogId.error) return blogId.error;

    const blog = await getBlogById(blogId.id);
    if (!blog) return jsonResponse({ success: false, message: "Blog not found" }, 404);

    return jsonResponse({ success: true, message: "Blog fetched successfully", data: await serializeBlog(blog as unknown as BlogDocumentLike) }, 200);
  } catch (error) {
    console.error("GET /api/v1/admin/blogs/[id] failed", error);
    return jsonResponse({ success: false, message: "Unable to fetch blog at the moment" }, 500);
  }
}

export async function PATCH(request: Request, context: BlogRouteContext) {
  try {
    const auth = await getAuthenticatedAdmin();
    if (auth.error) return auth.error;

    const blogId = await getBlogId(context);
    if (blogId.error) return blogId.error;

    const parsedJson = await parseJsonBody(request);
    if (parsedJson.error) return parsedJson.error;

    const parsedBody = updateBlogSchema.safeParse(parsedJson.body);
    if (!parsedBody.success) return validationResponse(parsedBody.error.issues);

    const existingBlog = (await Blog.findById(blogId.id).select("_id slug category tags").lean()) as { slug?: string; category?: unknown; tags?: unknown[] } | null;
    if (!existingBlog) return jsonResponse({ success: false, message: "Blog not found" }, 404);

    const payload = normalizeBlogPayload(parsedBody.data);

    if (payload.slug) {
      const duplicateBlog = await findDuplicateBlog({ slug: payload.slug, excludeId: blogId.id });
      if (duplicateBlog) return duplicateBlogResponse();
    }

    const relations = await assertBlogRelations(payload);
    if (relations.error) return relations.error;

    const updatedBlog = (await Blog.findByIdAndUpdate(blogId.id, { $set: payload }, { new: true, runValidators: true }).select("_id category tags").lean()) as { category?: unknown; tags?: unknown[] } | null;
    if (!updatedBlog) return jsonResponse({ success: false, message: "Blog not found" }, 404);

    await syncTaxonomyCounts({ oldCategory: existingBlog.category, oldTags: existingBlog.tags, newCategory: updatedBlog.category, newTags: updatedBlog.tags });
    await invalidateBlogCache(existingBlog.slug);

    const blog = await getBlogById(blogId.id);

    return jsonResponse({ success: true, message: "Blog updated successfully", data: await serializeBlog(blog as unknown as BlogDocumentLike) }, 200);
  } catch (error) {
    if (isMongoDuplicateKeyError(error)) return duplicateBlogResponse();

    console.error("PATCH /api/v1/admin/blogs/[id] failed", error);
    return jsonResponse({ success: false, message: "Unable to update blog at the moment" }, 500);
  }
}

export async function PUT(request: Request, context: BlogRouteContext) {
  return PATCH(request, context);
}

export async function DELETE(_request: Request, context: BlogRouteContext) {
  try {
    const auth = await getAuthenticatedAdmin();
    if (auth.error) return auth.error;

    const blogId = await getBlogId(context);
    if (blogId.error) return blogId.error;

    const existingBlog = (await Blog.findById(blogId.id).select("_id slug category tags").lean()) as { slug?: string; category?: unknown; tags?: unknown[] } | null;
    if (!existingBlog) return jsonResponse({ success: false, message: "Blog not found" }, 404);

    await Blog.deleteOne({ _id: blogId.id });
    await syncTaxonomyCounts({ oldCategory: existingBlog.category, oldTags: existingBlog.tags });
    await invalidateBlogCache(existingBlog.slug);

    return jsonResponse({ success: true, message: "Blog deleted successfully" }, 200);
  } catch (error) {
    console.error("DELETE /api/v1/admin/blogs/[id] failed", error);
    return jsonResponse({ success: false, message: "Unable to delete blog at the moment" }, 500);
  }
}
