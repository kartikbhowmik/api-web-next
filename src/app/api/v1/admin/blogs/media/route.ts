import { GetObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

import { Ad } from "@/models/Ad";
import { Storage } from "@/models/Storage";
import { getAuthenticatedAdmin, jsonResponse } from "../_utils";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

type MediaType = "thumbnail" | "video" | "ad";
type StorageLike = {
  _id?: unknown;
  name?: string;
  key?: string;
  yt_vdo_source?: string;
  size?: number;
  mime_type?: string;
  extension?: string;
  provider?: string;
  category?: string;
  createdAt?: Date | string;
  updatedAt?: Date | string;
};
type AdLike = {
  _id?: unknown;
  name?: string;
  link?: string;
  status?: string;
  image?: StorageLike | string | null;
  createdAt?: Date | string;
  updatedAt?: Date | string;
};

function escapeRegex(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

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

async function serializeStorage(item: StorageLike) {
  return {
    id: String(item._id ?? ""),
    name: item.name ?? item.yt_vdo_source ?? item.key ?? "Untitled media",
    key: item.key ?? "",
    url: await signedUrl(item.key),
    yt_vdo_source: item.yt_vdo_source ?? "",
    provider: item.provider ?? "",
    category: item.category ?? "",
    mime_type: item.mime_type ?? "",
    extension: item.extension ?? "",
    createdAt: item.createdAt ?? new Date(0).toISOString(),
    updatedAt: item.updatedAt ?? new Date(0).toISOString(),
  };
}

async function serializeAd(item: AdLike) {
  const image = item.image && typeof item.image === "object" ? await serializeStorage(item.image) : null;
  return {
    id: String(item._id ?? ""),
    name: item.name ?? "Untitled ad",
    link: item.link ?? "",
    status: item.status ?? "",
    image,
    createdAt: item.createdAt ?? new Date(0).toISOString(),
    updatedAt: item.updatedAt ?? new Date(0).toISOString(),
  };
}

export async function GET(request: Request) {
  try {
    const auth = await getAuthenticatedAdmin();
    if (auth.error) return auth.error;

    const url = new URL(request.url);
    const type = (url.searchParams.get("type") ?? "thumbnail") as MediaType;
    const search = (url.searchParams.get("search") ?? "").trim();
    const page = Math.max(Number(url.searchParams.get("page") ?? 1), 1);
    const limit = Math.min(Math.max(Number(url.searchParams.get("limit") ?? 12), 1), 60);
    const skip = (page - 1) * limit;

    if (!["thumbnail", "video", "ad"].includes(type)) {
      return jsonResponse({ success: false, message: "Unsupported media type" }, 400);
    }

    const regex = search ? new RegExp(escapeRegex(search), "i") : null;

    if (type === "ad") {
      const filter = regex ? { $or: [{ name: regex }, { link: regex }, { status: regex }] } : {};
      const [total, ads] = await Promise.all([
        Ad.countDocuments(filter),
        Ad.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).populate({ path: "image", select: "name key category provider mime_type extension" }).select("name link status image createdAt updatedAt").lean(),
      ]);
      const data = await Promise.all((ads as unknown as AdLike[]).map(serializeAd));
      const totalPages = Math.max(Math.ceil(total / limit), 1);
      return jsonResponse({ success: true, message: "Ads fetched successfully", data, pagination: { page, limit, total, totalPages, hasNextPage: page < totalPages, hasPrevPage: page > 1 } }, 200);
    }

    const category = type === "video" ? "youtube_video" : "thumbnail";
    const filter: Record<string, unknown> = { category };
    if (regex) filter.$or = [{ name: regex }, { key: regex }, { yt_vdo_source: regex }, { mime_type: regex }];

    const [total, storage] = await Promise.all([
      Storage.countDocuments(filter),
      Storage.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).select("name key yt_vdo_source size mime_type extension provider category createdAt updatedAt").lean(),
    ]);
    const data = await Promise.all((storage as unknown as StorageLike[]).map(serializeStorage));
    const totalPages = Math.max(Math.ceil(total / limit), 1);

    return jsonResponse({ success: true, message: "Media fetched successfully", data, pagination: { page, limit, total, totalPages, hasNextPage: page < totalPages, hasPrevPage: page > 1 } }, 200);
  } catch (error) {
    console.error("GET /api/v1/admin/blogs/media failed", error);
    return jsonResponse({ success: false, message: "Unable to fetch media at the moment" }, 500);
  }
}
