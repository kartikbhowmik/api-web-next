import { z } from "zod";

import { Blog } from "@/models/Blog";
import { BlogCategory } from "@/models/BlogCategory";
import { getAuthenticatedAdmin, isValidObjectId, jsonResponse, parseJsonBody, validationResponse } from "../_utils";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const bulkCategorySchema = z.object({
  ids: z.array(z.string().trim().refine(isValidObjectId, "Invalid category id")).min(1, "Select at least one category").max(1000, "Bulk actions are limited to 1000 categories at a time"),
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

    const parsedBody = bulkCategorySchema.safeParse(parsedJson.body);
    if (!parsedBody.success) return validationResponse(parsedBody.error.issues);

    const ids = [...new Set(parsedBody.data.ids)];

    if (parsedBody.data.action === "delete") {
      const linkedBlogCount = await Blog.countDocuments({ category: { $in: ids } });
      if (linkedBlogCount > 0) {
        return jsonResponse({ success: false, message: "Cannot delete selected categories because one or more are assigned to blogs. Move or update those blogs first." }, 409);
      }

      const result = await BlogCategory.deleteMany({ _id: { $in: ids } });
      return jsonResponse({ success: true, message: `${result.deletedCount ?? 0} blog categor${(result.deletedCount ?? 0) === 1 ? "y" : "ies"} deleted permanently`, modifiedCount: result.deletedCount ?? 0, ids }, 200);
    }

    const result = await BlogCategory.updateMany({ _id: { $in: ids } }, { $set: { status: parsedBody.data.status } }, { runValidators: true });
    return jsonResponse({ success: true, message: `${result.modifiedCount ?? 0} blog categor${(result.modifiedCount ?? 0) === 1 ? "y" : "ies"} changed to ${parsedBody.data.status}`, modifiedCount: result.modifiedCount ?? 0, ids, status: parsedBody.data.status }, 200);
  } catch (error) {
    console.error("POST /api/v1/admin/blogs/category/bulk failed", error);
    return jsonResponse({ success: false, message: "Unable to complete bulk category action at the moment" }, 500);
  }
}
