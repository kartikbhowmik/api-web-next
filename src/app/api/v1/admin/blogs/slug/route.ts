import { findDuplicateBlog, getAuthenticatedAdmin, isValidObjectId, jsonResponse } from "../_utils";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export async function GET(request: Request) {
  try {
    const auth = await getAuthenticatedAdmin();
    if (auth.error) return auth.error;

    const url = new URL(request.url);
    const slug = (url.searchParams.get("slug") ?? "").trim().toLowerCase();
    const excludeId = (url.searchParams.get("excludeId") ?? "").trim();

    if (!slug || !slugPattern.test(slug)) {
      return jsonResponse({ success: false, available: false, message: "Enter a valid lowercase slug before checking" }, 400);
    }

    if (excludeId && !isValidObjectId(excludeId)) {
      return jsonResponse({ success: false, available: false, message: "Invalid blog id for slug check" }, 400);
    }

    const duplicate = await findDuplicateBlog({ slug, excludeId: excludeId || undefined });

    return jsonResponse(
      {
        success: true,
        available: !duplicate,
        message: duplicate ? "This slug is already in use." : "Great! This slug is available.",
      },
      200,
    );
  } catch (error) {
    console.error("GET /api/v1/admin/blogs/slug failed", error);
    return jsonResponse({ success: false, available: false, message: "Unable to check slug right now" }, 500);
  }
}
