import { BlogCategory } from "@/models/BlogCategory";
import {
  blogCategorySchema,
  duplicateCategoryResponse,
  duplicateKeyResponse,
  findDuplicateCategory,
  getAuthenticatedAdmin,
  isMongoDuplicateKeyError,
  jsonResponse,
  parseJsonBody,
  serializeBlogCategory,
  validationResponse,
  type BlogCategoryDocumentLike,
} from "./_utils";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET() {
  try {
    const auth = await getAuthenticatedAdmin();
    if (auth.error) return auth.error;

    const categories = await BlogCategory.find({})
      .sort({ createdAt: -1 })
      .select("name slug status total_blogs createdAt updatedAt")
      .lean();

    return jsonResponse(
      {
        success: true,
        message: "Blog categories fetched successfully",
        data: categories.map((category) => serializeBlogCategory(category as unknown as BlogCategoryDocumentLike)),
      },
      200,
    );
  } catch (error) {
    console.error("GET /api/v1/admin/blogs/category failed", error);
    return jsonResponse({ success: false, message: "Unable to fetch blog categories at the moment" }, 500);
  }
}

export async function POST(request: Request) {
  try {
    const auth = await getAuthenticatedAdmin();
    if (auth.error) return auth.error;

    const parsedJson = await parseJsonBody(request);
    if (parsedJson.error) return parsedJson.error;

    const parsedBody = blogCategorySchema.safeParse(parsedJson.body);

    if (!parsedBody.success) {
      return validationResponse(parsedBody.error.issues);
    }

    const { name, slug, status } = parsedBody.data;
    const duplicateCategory = await findDuplicateCategory({ name, slug });

    if (duplicateCategory) {
      return duplicateCategoryResponse(duplicateCategory, slug);
    }

    const category = await BlogCategory.create({ name, slug, status });

    return jsonResponse(
      {
        success: true,
        message: "Blog Category created succcessfully",
        data: serializeBlogCategory(category),
      },
      201,
    );
  } catch (error) {
    if (isMongoDuplicateKeyError(error)) {
      return duplicateKeyResponse();
    }

    console.error("POST /api/v1/admin/blogs/category failed", error);
    return jsonResponse({ success: false, message: "Unable to create blog category at the moment" }, 500);
  }
}
