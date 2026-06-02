import { Blog } from "@/models/Blog";
import {
  assertBlogRelations,
  blogSchema,
  duplicateBlogResponse,
  findDuplicateBlog,
  getAuthenticatedAdmin,
  isMongoDuplicateKeyError,
  jsonResponse,
  normalizeBlogPayload,
  parseJsonBody,
  serializeBlog,
  syncTaxonomyCounts,
  validationResponse,
  type BlogDocumentLike,
} from "./_utils";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET() {
  try {
    const auth = await getAuthenticatedAdmin();
    if (auth.error) return auth.error;

    const blogs = await Blog.find({})
      .sort({ createdAt: -1 })
      .populate({ path: "category", select: "name slug" })
      .populate({ path: "tags", select: "name slug" })
      .select("title slug description meta_description category tags total_bookmarks total_likes total_comments allow_comments show_comments status createdAt updatedAt")
      .lean();

    return jsonResponse(
      {
        success: true,
        message: "Blogs fetched successfully",
        data: await Promise.all(blogs.map((blog) => serializeBlog(blog as unknown as BlogDocumentLike))),
      },
      200,
    );
  } catch (error) {
    console.error("GET /api/v1/admin/blogs failed", error);
    return jsonResponse({ success: false, message: "Unable to fetch blogs at the moment" }, 500);
  }
}

export async function POST(request: Request) {
  try {
    const auth = await getAuthenticatedAdmin();
    if (auth.error) return auth.error;

    const parsedJson = await parseJsonBody(request);
    if (parsedJson.error) return parsedJson.error;

    const adminId = String((auth.admin as { _id?: unknown })._id ?? "");
    const parsedBody = blogSchema.safeParse({ ...parsedJson.body, author: adminId });
    if (!parsedBody.success) return validationResponse(parsedBody.error.issues);

    const payload = normalizeBlogPayload(parsedBody.data);
    const duplicateBlog = await findDuplicateBlog({ slug: payload.slug });
    if (duplicateBlog) return duplicateBlogResponse();

    const relations = await assertBlogRelations(payload);
    if (relations.error) return relations.error;

    const blog = await Blog.create(payload);
    await syncTaxonomyCounts({ newCategory: blog.category, newTags: blog.tags });

    const savedBlog = await Blog.findById(blog._id)
      .populate({ path: "category", select: "name slug" })
      .populate({ path: "tags", select: "name slug" })
      .select("title slug description meta_description category tags total_bookmarks total_likes total_comments allow_comments show_comments status createdAt updatedAt")
      .lean();

    return jsonResponse(
      {
        success: true,
        message: "Blog created successfully",
        data: savedBlog ? await serializeBlog(savedBlog as unknown as BlogDocumentLike) : await serializeBlog(blog as unknown as BlogDocumentLike),
      },
      201,
    );
  } catch (error) {
    if (isMongoDuplicateKeyError(error)) return duplicateBlogResponse();

    console.error("POST /api/v1/admin/blogs failed", error);
    return jsonResponse({ success: false, message: "Unable to create blog at the moment" }, 500);
  }
}
