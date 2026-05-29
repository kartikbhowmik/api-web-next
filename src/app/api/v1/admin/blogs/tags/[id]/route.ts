import { Blog } from "@/models/Blog";
import { BlogTag } from "@/models/BlogTag";
import {
  duplicateTagResponse,
  findDuplicateTag,
  getAuthenticatedAdmin,
  isMongoDuplicateKeyError,
  isValidObjectId,
  jsonResponse,
  parseJsonBody,
  serializeBlogTag,
  updateBlogTagSchema,
  validationResponse,
  type BlogTagDocumentLike,
} from "../_utils";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

type TagRouteContext = {
  params: Promise<{ id: string }>;
};

async function getTagId(context: TagRouteContext) {
  const { id } = await context.params;

  if (!isValidObjectId(id)) return { error: jsonResponse({ success: false, message: "Invalid blog tag id" }, 400) };

  return { id };
}

export async function GET(_request: Request, context: TagRouteContext) {
  try {
    const auth = await getAuthenticatedAdmin();
    if (auth.error) return auth.error;

    const tagId = await getTagId(context);
    if (tagId.error) return tagId.error;

    const tag = await BlogTag.findById(tagId.id).select("name slug status total_blogs createdAt updatedAt").lean();
    if (!tag) return jsonResponse({ success: false, message: "Blog tag not found" }, 404);

    return jsonResponse({ success: true, message: "Blog tag fetched successfully", data: serializeBlogTag(tag as unknown as BlogTagDocumentLike) }, 200);
  } catch (error) {
    console.error("GET /api/v1/admin/blogs/tags/[id] failed", error);
    return jsonResponse({ success: false, message: "Unable to fetch blog tag at the moment" }, 500);
  }
}

export async function PATCH(request: Request, context: TagRouteContext) {
  try {
    const auth = await getAuthenticatedAdmin();
    if (auth.error) return auth.error;

    const tagId = await getTagId(context);
    if (tagId.error) return tagId.error;

    const parsedJson = await parseJsonBody(request);
    if (parsedJson.error) return parsedJson.error;

    const parsedBody = updateBlogTagSchema.safeParse(parsedJson.body);
    if (!parsedBody.success) return validationResponse(parsedBody.error.issues);

    const existingTag = await BlogTag.findById(tagId.id).select("_id").lean();
    if (!existingTag) return jsonResponse({ success: false, message: "Blog tag not found" }, 404);

    const duplicateTag = await findDuplicateTag({ name: parsedBody.data.name, slug: parsedBody.data.slug, excludeId: tagId.id });
    if (duplicateTag) return duplicateTagResponse(duplicateTag, parsedBody.data.slug);

    const tag = await BlogTag.findByIdAndUpdate(tagId.id, { $set: parsedBody.data }, { new: true, runValidators: true })
      .select("name slug status total_blogs createdAt updatedAt")
      .lean();

    if (!tag) return jsonResponse({ success: false, message: "Blog tag not found" }, 404);

    return jsonResponse({ success: true, message: "Blog tag updated successfully", data: serializeBlogTag(tag as unknown as BlogTagDocumentLike) }, 200);
  } catch (error) {
    if (isMongoDuplicateKeyError(error)) return duplicateTagResponse();

    console.error("PATCH /api/v1/admin/blogs/tags/[id] failed", error);
    return jsonResponse({ success: false, message: "Unable to update blog tag at the moment" }, 500);
  }
}

export async function PUT(request: Request, context: TagRouteContext) {
  return PATCH(request, context);
}

export async function DELETE(_request: Request, context: TagRouteContext) {
  try {
    const auth = await getAuthenticatedAdmin();
    if (auth.error) return auth.error;

    const tagId = await getTagId(context);
    if (tagId.error) return tagId.error;

    const existingTag = await BlogTag.findById(tagId.id).select("_id").lean();
    if (!existingTag) return jsonResponse({ success: false, message: "Blog tag not found" }, 404);

    const linkedBlogCount = await Blog.countDocuments({ tags: tagId.id });
    if (linkedBlogCount > 0) {
      return jsonResponse({ success: false, message: "Cannot delete a tag that is assigned to blogs. Move or update those blogs first." }, 409);
    }

    await BlogTag.deleteOne({ _id: tagId.id });

    return jsonResponse({ success: true, message: "Blog tag deleted successfully" }, 200);
  } catch (error) {
    console.error("DELETE /api/v1/admin/blogs/tags/[id] failed", error);
    return jsonResponse({ success: false, message: "Unable to delete blog tag at the moment" }, 500);
  }
}
