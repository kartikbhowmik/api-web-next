import { Blog } from "@/models/Blog";
import { BlogCategory } from "@/models/BlogCategory";
import {
  duplicateCategoryResponse,
  duplicateKeyResponse,
  findDuplicateCategory,
  getAuthenticatedAdmin,
  isMongoDuplicateKeyError,
  isValidObjectId,
  jsonResponse,
  parseJsonBody,
  serializeBlogCategory,
  updateBlogCategorySchema,
  validationResponse,
  type BlogCategoryDocumentLike,
} from "../_utils";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

type CategoryRouteContext = {
  params: Promise<{ id: string }>;
};

async function getCategoryId(context: CategoryRouteContext) {
  const { id } = await context.params;

  if (!isValidObjectId(id)) {
    return { error: jsonResponse({ success: false, message: "Invalid blog category id" }, 400) };
  }

  return { id };
}

export async function GET(_request: Request, context: CategoryRouteContext) {
  try {
    const auth = await getAuthenticatedAdmin();
    if (auth.error) return auth.error;

    const categoryId = await getCategoryId(context);
    if (categoryId.error) return categoryId.error;

    const category = await BlogCategory.findById(categoryId.id).select("name slug status total_blogs createdAt updatedAt").lean();

    if (!category) {
      return jsonResponse({ success: false, message: "Blog category not found" }, 404);
    }

    return jsonResponse(
      {
        success: true,
        message: "Blog category fetched successfully",
        data: serializeBlogCategory(category as unknown as BlogCategoryDocumentLike),
      },
      200,
    );
  } catch (error) {
    console.error("GET /api/v1/admin/blogs/category/[id] failed", error);
    return jsonResponse({ success: false, message: "Unable to fetch blog category at the moment" }, 500);
  }
}

export async function PATCH(request: Request, context: CategoryRouteContext) {
  try {
    const auth = await getAuthenticatedAdmin();
    if (auth.error) return auth.error;

    const categoryId = await getCategoryId(context);
    if (categoryId.error) return categoryId.error;

    const parsedJson = await parseJsonBody(request);
    if (parsedJson.error) return parsedJson.error;

    const parsedBody = updateBlogCategorySchema.safeParse(parsedJson.body);

    if (!parsedBody.success) {
      return validationResponse(parsedBody.error.issues);
    }

    const existingCategory = await BlogCategory.findById(categoryId.id).select("_id").lean();

    if (!existingCategory) {
      return jsonResponse({ success: false, message: "Blog category not found" }, 404);
    }

    const duplicateCategory = await findDuplicateCategory({
      name: parsedBody.data.name,
      slug: parsedBody.data.slug,
      excludeId: categoryId.id,
    });

    if (duplicateCategory) {
      return duplicateCategoryResponse(duplicateCategory, parsedBody.data.slug);
    }

    const category = await BlogCategory.findByIdAndUpdate(categoryId.id, { $set: parsedBody.data }, { new: true, runValidators: true })
      .select("name slug status total_blogs createdAt updatedAt")
      .lean();

    if (!category) {
      return jsonResponse({ success: false, message: "Blog category not found" }, 404);
    }

    return jsonResponse(
      {
        success: true,
        message: "Blog category updated successfully",
        data: serializeBlogCategory(category as unknown as BlogCategoryDocumentLike),
      },
      200,
    );
  } catch (error) {
    if (isMongoDuplicateKeyError(error)) {
      return duplicateKeyResponse();
    }

    console.error("PATCH /api/v1/admin/blogs/category/[id] failed", error);
    return jsonResponse({ success: false, message: "Unable to update blog category at the moment" }, 500);
  }
}

export async function PUT(request: Request, context: CategoryRouteContext) {
  return PATCH(request, context);
}

export async function DELETE(_request: Request, context: CategoryRouteContext) {
  try {
    const auth = await getAuthenticatedAdmin();
    if (auth.error) return auth.error;

    const categoryId = await getCategoryId(context);
    if (categoryId.error) return categoryId.error;

    const existingCategory = await BlogCategory.findById(categoryId.id).select("_id total_blogs").lean();

    if (!existingCategory) {
      return jsonResponse({ success: false, message: "Blog category not found" }, 404);
    }

    const linkedBlogCount = await Blog.countDocuments({ category: categoryId.id });

    if (linkedBlogCount > 0) {
      return jsonResponse(
        {
          success: false,
          message: "Cannot delete a category that is assigned to blogs. Move or update those blogs first.",
        },
        409,
      );
    }

    await BlogCategory.deleteOne({ _id: categoryId.id });

    return jsonResponse(
      {
        success: true,
        message: "Blog category deleted successfully",
      },
      200,
    );
  } catch (error) {
    console.error("DELETE /api/v1/admin/blogs/category/[id] failed", error);
    return jsonResponse({ success: false, message: "Unable to delete blog category at the moment" }, 500);
  }
}
