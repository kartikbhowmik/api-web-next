import { z } from "zod";

import { Blog } from "@/models/Blog";
import { BlogTag } from "@/models/BlogTag";
import { getAuthenticatedAdmin, isValidObjectId, jsonResponse, parseJsonBody, validationResponse } from "../_utils";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const bulkTagSchema = z.object({
  ids: z.array(z.string().trim().refine(isValidObjectId, "Invalid tag id")).min(1, "Select at least one tag").max(1000, "Bulk actions are limited to 1000 tags at a time"),
  action: z.enum(["status", "delete"]),
  status: z.enum(["public", "private", "draft", "trash"]).optional(),
}).refine((value) => value.action !== "status" || Boolean(value.status), {
  path: ["status"],
  message: "Status is required",
});

export async function POST(request: Request) {
  try {
    const auth = await getAuthenticatedAdmin();
    if (auth.error) return auth.error;

    const parsedJson = await parseJsonBody(request);
    if (parsedJson.error) return parsedJson.error;

    const parsedBody = bulkTagSchema.safeParse(parsedJson.body);
    if (!parsedBody.success) return validationResponse(parsedBody.error.issues);

    const ids = [...new Set(parsedBody.data.ids)];

    if (parsedBody.data.action === "delete") {
      const linkedBlogCount = await Blog.countDocuments({ tags: { $in: ids } });
      if (linkedBlogCount > 0) {
        return jsonResponse({ success: false, message: "Cannot delete selected tags because one or more are assigned to blogs. Move or update those blogs first." }, 409);
      }

      const result = await BlogTag.deleteMany({ _id: { $in: ids } });
      return jsonResponse({ success: true, message: `${result.deletedCount ?? 0} blog tag(s) deleted permanently`, modifiedCount: result.deletedCount ?? 0, ids }, 200);
    }

    const result = await BlogTag.updateMany({ _id: { $in: ids } }, { $set: { status: parsedBody.data.status } }, { runValidators: true });
    return jsonResponse({ success: true, message: `${result.modifiedCount ?? 0} blog tag(s) changed to ${parsedBody.data.status}`, modifiedCount: result.modifiedCount ?? 0, ids, status: parsedBody.data.status }, 200);
  } catch (error) {
    console.error("POST /api/v1/admin/blogs/tags/bulk failed", error);
    return jsonResponse({ success: false, message: "Unable to complete bulk tag action at the moment" }, 500);
  }
}
