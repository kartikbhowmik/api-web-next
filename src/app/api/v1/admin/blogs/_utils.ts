import { GetObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import mongoose from "mongoose";
import { z } from "zod";

import {
  getAuthenticatedAdmin,
  isMongoDuplicateKeyError,
  jsonResponse,
  parseJsonBody,
  validationResponse,
} from "./category/_utils";
import { Blog } from "@/models/Blog";
import { BlogCategory } from "@/models/BlogCategory";
import { BlogTag } from "@/models/BlogTag";
import { User } from "@/models/User";
import { Storage } from "@/models/Storage";
import { Ad } from "@/models/Ad";

export { getAuthenticatedAdmin, isMongoDuplicateKeyError, jsonResponse, parseJsonBody, validationResponse };

export const blogStatuses = ["public", "private", "draft", "trash"] as const;
export type BlogStatus = (typeof blogStatuses)[number];

const optionalObjectId = z
  .string()
  .trim()
  .optional()
  .or(z.literal(""))
  .transform((value) => (value ? value : undefined))
  .refine((value) => !value || mongoose.Types.ObjectId.isValid(value), "Invalid ObjectId");

const objectId = z.string().trim().refine((value) => mongoose.Types.ObjectId.isValid(value), "Invalid ObjectId");

export const blogSchema = z.object({
  title: z.string({ required_error: "Title is required" }).trim().min(2, "Title must be at least 2 characters").max(140, "Title must be 140 characters or less"),
  slug: z
    .string({ required_error: "Slug is required" })
    .trim()
    .toLowerCase()
    .min(2, "Slug must be at least 2 characters")
    .max(160, "Slug must be 160 characters or less")
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug must use lowercase letters, numbers, and single hyphens"),
  description: z.string({ required_error: "Description is required" }).trim().min(10, "Description must be at least 10 characters").max(500, "Description must be 500 characters or less"),
  meta_description: z.string({ required_error: "Meta description is required" }).trim().min(10, "Meta description must be at least 10 characters").max(320, "Meta description must be 320 characters or less"),
  thumbnail: optionalObjectId,
  video: optionalObjectId,
  content: z.string({ required_error: "Content is required" }).trim().min(1, "Content is required"),
  content_navigator: z.string().trim().max(1000, "Content navigator must be 1000 characters or less").optional().or(z.literal("")),
  ad: optionalObjectId,
  author: objectId,
  category: optionalObjectId,
  tags: z.array(objectId).max(25, "A blog can have at most 25 tags").default([]),
  allow_comments: z.boolean().default(true),
  show_comments: z.boolean().default(true),
  status: z.enum(blogStatuses).default("draft"),
});

export const updateBlogSchema = blogSchema.partial().refine((value) => Object.keys(value).length > 0, {
  message: "At least one field is required",
});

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

type UserLike = {
  _id?: unknown;
  full_name?: string;
  username?: string;
  email?: string;
  avatar?: StorageLike | string | null;
};

export type BlogDocumentLike = {
  _id: unknown;
  title: string;
  slug: string;
  description?: string;
  meta_description?: string;
  thumbnail?: StorageLike | string | null;
  video?: StorageLike | string | null;
  content?: string;
  content_navigator?: string;
  ad?: AdLike | string | null;
  author?: UserLike | string | null;
  category?: { _id?: unknown; name?: string; slug?: string } | string | null;
  tags?: Array<{ _id?: unknown; name?: string; slug?: string } | string>;
  total_bookmarks?: number;
  total_likes?: number;
  total_comments?: number;
  allow_comments?: boolean;
  show_comments?: boolean;
  status: BlogStatus;
  createdAt?: Date | string;
  updatedAt?: Date | string;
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

async function serializeStorage(value: StorageLike | string | null | undefined) {
  if (!value) return null;
  if (typeof value === "string") return { id: value, name: "", key: "", url: undefined, yt_vdo_source: "" };

  return {
    id: String(value._id ?? ""),
    name: value.name ?? value.yt_vdo_source ?? value.key ?? "Untitled media",
    key: value.key ?? "",
    url: await signedUrl(value.key),
    yt_vdo_source: value.yt_vdo_source ?? "",
    provider: value.provider ?? "",
    category: value.category ?? "",
    mime_type: value.mime_type ?? "",
    extension: value.extension ?? "",
  };
}

async function serializeAd(value: AdLike | string | null | undefined) {
  if (!value) return null;
  if (typeof value === "string") return { id: value, name: "", link: "", status: "", image: null };

  return {
    id: String(value._id ?? ""),
    name: value.name ?? "Untitled ad",
    link: value.link ?? "",
    status: value.status ?? "",
    image: value.image && typeof value.image === "object" ? await serializeStorage(value.image) : null,
  };
}

async function serializeAuthor(value: UserLike | string | null | undefined) {
  if (!value) return null;
  if (typeof value === "string") return { id: value, name: "", email: "", username: "", avatar_url: undefined };

  const avatar = value.avatar && typeof value.avatar === "object" ? await serializeStorage(value.avatar) : null;
  return {
    id: String(value._id ?? ""),
    name: value.full_name ?? value.username ?? "Admin user",
    email: value.email ?? "",
    username: value.username ?? "",
    avatar_url: avatar?.url,
  };
}

function serializeRelation(value: { _id?: unknown; name?: string; slug?: string } | string | null | undefined) {
  if (!value) return null;
  if (typeof value === "string") return { id: value, name: "", slug: "" };
  return { id: String(value._id ?? ""), name: value.name ?? "", slug: value.slug ?? "" };
}

export async function serializeBlog(blog: BlogDocumentLike) {
  return {
    id: String(blog._id),
    title: blog.title,
    slug: blog.slug,
    description: blog.description ?? "",
    meta_description: blog.meta_description ?? "",
    thumbnail: await serializeStorage(blog.thumbnail),
    video: await serializeStorage(blog.video),
    content: blog.content ?? "",
    content_navigator: blog.content_navigator ?? "",
    ad: await serializeAd(blog.ad),
    author: await serializeAuthor(blog.author),
    category: serializeRelation(blog.category),
    tags: (blog.tags ?? []).map((tag) => serializeRelation(tag)).filter(Boolean),
    total_bookmarks: blog.total_bookmarks ?? 0,
    total_likes: blog.total_likes ?? 0,
    total_comments: blog.total_comments ?? 0,
    allow_comments: blog.allow_comments ?? true,
    show_comments: blog.show_comments ?? true,
    status: blog.status,
    createdAt: blog.createdAt ?? new Date(0).toISOString(),
    updatedAt: blog.updatedAt ?? new Date(0).toISOString(),
  };
}

export function isValidObjectId(id: string) {
  return mongoose.Types.ObjectId.isValid(id);
}


export async function findDuplicateBlog({ slug, excludeId }: { slug: string; excludeId?: string }) {
  const query: Record<string, unknown> = { slug };
  if (excludeId) query._id = { $ne: excludeId };
  return Blog.findOne(query).select("slug").lean();
}

export function duplicateBlogResponse() {
  return jsonResponse(
    { success: false, message: "Blog already exists", errors: [{ field: "slug", message: "A blog with this slug already exists" }] },
    409,
  );
}

export async function assertBlogRelations(data: { author?: string; category?: string; tags?: string[]; thumbnail?: string; video?: string; ad?: string }) {
  if (data.author) {
    const author = await User.findById(data.author).select("_id status").lean();
    if (!author) return { error: jsonResponse({ success: false, message: "Selected author was not found", errors: [{ field: "author", message: "Selected author was not found" }] }, 400) };
  }

  if (data.category) {
    const category = await BlogCategory.findById(data.category).select("_id status").lean();
    if (!category) return { error: jsonResponse({ success: false, message: "Selected category was not found", errors: [{ field: "category", message: "Selected category was not found" }] }, 400) };
  }

  if (data.tags?.length) {
    const uniqueTags = [...new Set(data.tags)];
    const count = await BlogTag.countDocuments({ _id: { $in: uniqueTags } });
    if (count !== uniqueTags.length) return { error: jsonResponse({ success: false, message: "One or more selected tags were not found", errors: [{ field: "tags", message: "One or more selected tags were not found" }] }, 400) };
  }

  if (data.thumbnail) {
    const thumbnail = await Storage.findOne({ _id: data.thumbnail, category: "thumbnail" }).select("_id").lean();
    if (!thumbnail) return { error: jsonResponse({ success: false, message: "Selected thumbnail was not found", errors: [{ field: "thumbnail", message: "Selected thumbnail was not found" }] }, 400) };
  }

  if (data.video) {
    const video = await Storage.findOne({ _id: data.video, category: "youtube_video" }).select("_id").lean();
    if (!video) return { error: jsonResponse({ success: false, message: "Selected YouTube video was not found", errors: [{ field: "video", message: "Selected YouTube video was not found" }] }, 400) };
  }

  if (data.ad) {
    const ad = await Ad.findById(data.ad).select("_id").lean();
    if (!ad) return { error: jsonResponse({ success: false, message: "Selected ad was not found", errors: [{ field: "ad", message: "Selected ad was not found" }] }, 400) };
  }

  return {};
}

export function normalizeBlogPayload<T extends { tags?: string[]; content_navigator?: string; thumbnail?: string; video?: string; ad?: string; category?: string }>(data: T) {
  return {
    ...data,
    tags: data.tags ? [...new Set(data.tags)] : data.tags,
    content_navigator: data.content_navigator || undefined,
    thumbnail: data.thumbnail || undefined,
    video: data.video || undefined,
    ad: data.ad || undefined,
    category: data.category || undefined,
  };
}

export async function syncTaxonomyCounts({ oldCategory, oldTags, newCategory, newTags }: { oldCategory?: unknown; oldTags?: unknown[]; newCategory?: unknown; newTags?: unknown[] }) {
  const oldCategoryId = oldCategory ? String(oldCategory) : undefined;
  const newCategoryId = newCategory ? String(newCategory) : undefined;

  if (oldCategoryId && oldCategoryId !== newCategoryId) await BlogCategory.updateOne({ _id: oldCategoryId }, { $inc: { total_blogs: -1 } });
  if (newCategoryId && oldCategoryId !== newCategoryId) await BlogCategory.updateOne({ _id: newCategoryId }, { $inc: { total_blogs: 1 } });

  const oldTagSet = new Set((oldTags ?? []).map(String));
  const newTagSet = new Set((newTags ?? []).map(String));
  const removedTags = [...oldTagSet].filter((id) => !newTagSet.has(id));
  const addedTags = [...newTagSet].filter((id) => !oldTagSet.has(id));

  if (removedTags.length) await BlogTag.updateMany({ _id: { $in: removedTags } }, { $inc: { total_blogs: -1 } });
  if (addedTags.length) await BlogTag.updateMany({ _id: { $in: addedTags } }, { $inc: { total_blogs: 1 } });
}

export async function getBlogById(id: string) {
  return Blog.findById(id)
    .populate({ path: "thumbnail", select: "name key yt_vdo_source size mime_type extension provider category createdAt updatedAt" })
    .populate({ path: "video", select: "name key yt_vdo_source size mime_type extension provider category createdAt updatedAt" })
    .populate({ path: "ad", select: "name link status image createdAt updatedAt", populate: { path: "image", select: "name key category provider mime_type extension" } })
    .populate({ path: "author", select: "full_name username email avatar", populate: { path: "avatar", select: "name key category provider mime_type extension" } })
    .populate({ path: "category", select: "name slug" })
    .populate({ path: "tags", select: "name slug" })
    .select("title slug description meta_description thumbnail video content content_navigator ad author category tags total_bookmarks total_likes total_comments allow_comments show_comments status createdAt updatedAt")
    .lean();
}
