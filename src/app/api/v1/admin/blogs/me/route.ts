import { getAuthenticatedAdmin, jsonResponse } from "../_utils";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

type AdminLike = {
  _id?: unknown;
  full_name?: string;
  email?: string;
  username?: string;
};

export async function GET() {
  try {
    const auth = await getAuthenticatedAdmin();
    if (auth.error) return auth.error;

    const admin = auth.admin as AdminLike;

    return jsonResponse(
      {
        success: true,
        message: "Authenticated admin fetched successfully",
        data: {
          id: String(admin._id ?? ""),
          name: admin.full_name ?? admin.username ?? "Admin user",
          email: admin.email ?? "",
          username: admin.username ?? "",
        },
      },
      200,
    );
  } catch (error) {
    console.error("GET /api/v1/admin/blogs/me failed", error);
    return jsonResponse({ success: false, message: "Unable to fetch authenticated admin" }, 500);
  }
}
