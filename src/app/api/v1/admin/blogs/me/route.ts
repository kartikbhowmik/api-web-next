import { GetObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

import { User } from "@/models/User";
import { getAuthenticatedAdmin, jsonResponse } from "../_utils";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

type AdminLike = {
  _id?: unknown;
  full_name?: string;
  email?: string;
  username?: string;
  avatar?: { key?: string } | string | null;
};

async function signedUrl(key?: string) {
  if (!key || !process.env.S3_BUCKET_NAME || !process.env.AWS_REGION || !process.env.AWS_ACCESS_KEY_ID || !process.env.AWS_SECRET_ACCESS_KEY) return undefined;
  try {
    const client = new S3Client({
      region: process.env.AWS_REGION,
      credentials: {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID,
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
      },
    });
    return await getSignedUrl(client, new GetObjectCommand({ Bucket: process.env.S3_BUCKET_NAME, Key: key }), { expiresIn: 300 });
  } catch {
    return undefined;
  }
}

export async function GET() {
  try {
    const auth = await getAuthenticatedAdmin();
    if (auth.error) return auth.error;

    const admin = auth.admin as AdminLike;
    const adminWithAvatar = (await User.findById(admin._id).populate({ path: "avatar", select: "key" }).select("avatar").lean()) as AdminLike | null;
    const avatarKey = adminWithAvatar?.avatar && typeof adminWithAvatar.avatar === "object" ? adminWithAvatar.avatar.key : undefined;

    return jsonResponse(
      {
        success: true,
        message: "Authenticated admin fetched successfully",
        data: {
          id: String(admin._id ?? ""),
          name: admin.full_name ?? admin.username ?? "Admin user",
          email: admin.email ?? "",
          username: admin.username ?? "",
          avatar_url: await signedUrl(avatarKey),
        },
      },
      200,
    );
  } catch (error) {
    console.error("GET /api/v1/admin/blogs/me failed", error);
    return jsonResponse({ success: false, message: "Unable to fetch authenticated admin" }, 500);
  }
}
