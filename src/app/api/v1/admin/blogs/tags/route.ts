import { BlogTag } from "@/models/BlogTag";
import {
  blogTagSchema,
  duplicateTagResponse,
  findDuplicateTag,
  getAuthenticatedAdmin,
  isMongoDuplicateKeyError,
  jsonResponse,
  parseJsonBody,
  serializeBlogTag,
  validationResponse,
  type BlogTagDocumentLike,
} from "./_utils";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET() {
  try {
    const auth = await getAuthenticatedAdmin();
    if (auth.error) return auth.error;

    const tags = await BlogTag.find({}).sort({ createdAt: -1 }).select("name slug status total_blogs createdAt updatedAt").lean();

    return jsonResponse({ success: true, message: "Blog tags fetched successfully", data: tags.map((tag) => serializeBlogTag(tag as unknown as BlogTagDocumentLike)) }, 200);
  } catch (error) {
    console.error("GET /api/v1/admin/blogs/tags failed", error);
    return jsonResponse({ success: false, message: "Unable to fetch blog tags at the moment" }, 500);
  }
}

export async function POST(request: Request) {
  try {
    const auth = await getAuthenticatedAdmin();
    if (auth.error) return auth.error;

    const parsedJson = await parseJsonBody(request);
    if (parsedJson.error) return parsedJson.error;

    const parsedBody = blogTagSchema.safeParse(parsedJson.body);
    if (!parsedBody.success) return validationResponse(parsedBody.error.issues);

    const duplicateTag = await findDuplicateTag({ name: parsedBody.data.name, slug: parsedBody.data.slug });
    if (duplicateTag) return duplicateTagResponse(duplicateTag, parsedBody.data.slug);

    const tag = await BlogTag.create(parsedBody.data);

    return jsonResponse({ success: true, message: "Blog tag created successfully", data: serializeBlogTag(tag) }, 201);
  } catch (error) {
    if (isMongoDuplicateKeyError(error)) return duplicateTagResponse();

    console.error("POST /api/v1/admin/blogs/tags failed", error);
    return jsonResponse({ success: false, message: "Unable to create blog tag at the moment" }, 500);
  }
}
