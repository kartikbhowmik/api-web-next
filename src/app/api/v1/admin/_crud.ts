import mongoose from "mongoose";
import { DeleteObjectCommand } from "@aws-sdk/client-s3";
import { z } from "zod";

import { getAuthenticatedAdmin, isMongoDuplicateKeyError, jsonResponse, parseJsonBody, validationResponse } from "./blogs/category/_utils";
import { Class } from "@/models/Class";
import { Comment } from "@/models/Comment";
import { Course } from "@/models/Course";
import { CourseCategory } from "@/models/CourseCategory";
import { Page } from "@/models/Page";
import { Payment } from "@/models/Payment";
import { PYQ } from "@/models/PYQ";
import { PYQChapter } from "@/models/PYQChapter";
import { PYQSet } from "@/models/PYQSet";
import { PYQSetCategory } from "@/models/PYQSetCategory";
import { PYQSubject } from "@/models/PYQSubject";
import { Storage } from "@/models/Storage";
import { Ad } from "@/models/Ad";

const slug = z.string().trim().toLowerCase().min(2).max(180).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers, and single hyphens");
const objectId = z.string().trim().refine((value) => mongoose.Types.ObjectId.isValid(value), "Invalid ObjectId");
const optionalObjectId = z.string().trim().optional().or(z.literal("")).transform((value) => (value ? value : undefined)).refine((value) => !value || mongoose.Types.ObjectId.isValid(value), "Invalid ObjectId");
export const publishStatusValues = ["public", "private", "draft", "trash"] as const;
const publishStatuses = z.enum(publishStatusValues).default("draft");
const adStatuses = z.enum(["public", "draft", "trash", "expired"]).default("draft");
const querySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  search: z.string().trim().default(""),
  status: z.string().trim().optional(),
  provider: z.enum(["local", "s3", "youtube"]).optional(),
  category: z.string().trim().optional(),
  ytVdoType: z.enum(["blog", "class", "pyqs"]).optional(),
});

const bulkActionSchema = z.object({
  ids: z.array(objectId).min(1, "Select at least one item").max(1000, "Bulk actions are limited to 1000 items at a time"),
  action: z.enum(["status", "delete"]),
  status: z.enum(["public", "private", "draft", "trash", "expired"]).optional(),
}).refine((value) => value.action !== "status" || Boolean(value.status), {
  path: ["status"],
  message: "Status is required",
});


const schemas = {
  courses: z.object({ name: z.string().trim().min(2).max(140), slug, thumbnail: optionalObjectId, category: optionalObjectId, total_classes: z.coerce.number().min(0).default(0), description: z.string().trim().default(""), meta_description: z.string().trim().default(""), status: publishStatuses }),
  classes: z.object({ title: z.string().trim().min(2).max(180), slug, video: optionalObjectId, content: z.string().trim().min(1), notes: z.array(objectId).default([]).or(z.string().trim().transform((value) => value ? value.split(",").map((item) => item.trim()).filter(Boolean) : [])), course_id: objectId, ad: optionalObjectId, total_bookmarks: z.coerce.number().min(0).default(0), total_comments: z.coerce.number().min(0).default(0), allow_comments: z.coerce.boolean().default(true), show_comments: z.coerce.boolean().default(true), status: publishStatuses }),
  "course-categories": z.object({ name: z.string().trim().min(2).max(100), slug, icon: z.string().trim().min(1, "Icon is required").max(300), total_courses: z.coerce.number().min(0).default(0), total_classes: z.coerce.number().min(0).default(0), status: publishStatuses }),
  comments: z.object({ comment: z.string().trim().min(1).max(2000), user: objectId, item_id: objectId, item_type: z.enum(["blog", "class"]), parent_comment_id: optionalObjectId.nullable().default(null), total_likes: z.coerce.number().min(0).default(0), total_replies: z.coerce.number().min(0).default(0), status: z.enum(["submited", "approved", "rejected", "trash"]).default("submited") }),
  pages: z.object({ name: z.string().trim().min(2).max(140), slug, content: z.string().trim().min(1), meta_title: z.string().trim().optional().nullable(), meta_description: z.string().trim().optional().nullable(), status: publishStatuses }),
  payments: z.object({ payment_id: z.string().trim().min(1), gateway_order_id: z.string().trim().optional(), gateway_payment_id: z.string().trim().optional(), gateway_signature: z.string().trim().optional(), gateway: z.enum(["razorpay", "stripe"]).default("razorpay"), currency: z.string().trim().default("INR"), amount: z.coerce.number().min(0), status: z.enum(["pending", "success", "failed"]).default("pending"), failure_reason: z.string().trim().optional(), user: objectId, pyq_set_id: optionalObjectId, pyq_set_validity_in_month: z.coerce.number().min(0).optional() }),
  storage: z.object({ name: z.string().trim().min(2).max(180).optional(), key: z.string().trim().optional(), yt_vdo_source: z.string().trim().optional(), size: z.coerce.number().min(0).default(0), mime_type: z.string().trim().optional(), extension: z.string().trim().optional(), provider: z.enum(["local", "s3", "youtube"]).optional(), category: z.enum(["contact_form", "thumbnail", "user_dp", "notes", "ad", "youtube_video"]), ytVdoType: z.enum(["blog", "class", "pyqs"]).optional(), status: publishStatuses }),
  ads: z.object({ name: z.string().trim().min(2).max(180), link: z.string().trim().url(), image: objectId, status: adStatuses, start_at: z.coerce.date().optional().nullable(), end_at: z.coerce.date().optional().nullable() }),
  "pyq-sets": z.object({ name: z.string().trim().min(2).max(140), slug, icon: z.string().trim().optional().nullable(), thumbnail: optionalObjectId.nullable(), description: z.string().trim().optional().nullable(), category_id: objectId, total_questions: z.coerce.number().min(0).default(0), total_bookmarks: z.coerce.number().min(0).default(0), is_paid: z.coerce.boolean().default(true), price: z.coerce.number().min(0).default(0), validity_in_month: z.coerce.number().min(0).default(1), free_trialable: z.coerce.boolean().default(true), free_trial_days: z.coerce.number().min(0).default(0), status: publishStatuses }),
  pyqs: z.object({ question: z.string().trim().min(1), options: z.array(z.object({ text: z.string().trim().default(""), image: optionalObjectId.nullable() })).default([]), answer: z.coerce.number().int().min(0), video: optionalObjectId, level: z.enum(["easy", "moderate", "hard"]).optional(), pyq_set_id: optionalObjectId, subject_id: optionalObjectId, chapter_id: optionalObjectId, total_bookmarks: z.coerce.number().min(0).default(0), status: publishStatuses }),
  "pyq-categories": z.object({ name: z.string().trim().min(2).max(100), slug, total_sets: z.coerce.number().min(0).default(0), description: z.string().trim().optional().nullable(), status: publishStatuses }),
  "pyq-subjects": z.object({ name: z.string().trim().min(2).max(100), slug, total_questions: z.coerce.number().min(0).default(0), status: publishStatuses }),
  "pyq-chapters": z.object({ name: z.string().trim().min(2).max(100), slug, total_questions: z.coerce.number().min(0).default(0), status: publishStatuses }),
} as const;

type ResourceConfig = { model: mongoose.Model<unknown>; search: string[]; populate?: Array<{ path: string; select: string }> };

const configs: Record<keyof typeof schemas, ResourceConfig> = {
  courses: { model: Course, search: ["name", "slug", "description"], populate: [{ path: "category", select: "name slug" }, { path: "thumbnail", select: "name key yt_vdo_source" }] },
  classes: { model: Class, search: ["title", "slug", "content"], populate: [{ path: "course_id", select: "name slug" }, { path: "video", select: "name key yt_vdo_source" }, { path: "notes", select: "name key" }] },
  "course-categories": { model: CourseCategory, search: ["name", "slug", "icon"] },
  comments: { model: Comment, search: ["comment", "status"], populate: [{ path: "user", select: "full_name email username" }] },
  pages: { model: Page, search: ["name", "slug", "content", "meta_title", "meta_description"] },
  payments: { model: Payment, search: ["payment_id", "gateway_order_id", "gateway_payment_id", "status"], populate: [{ path: "user", select: "full_name email username" }, { path: "pyq_set_id", select: "name slug" }] },
  storage: { model: Storage, search: ["name", "key", "yt_vdo_source", "mime_type", "category"] },
  ads: { model: Ad, search: ["name", "link", "status"], populate: [{ path: "image", select: "name key category provider mime_type extension" }] },
  "pyq-sets": { model: PYQSet, search: ["name", "slug", "description"], populate: [{ path: "category_id", select: "name slug" }, { path: "thumbnail", select: "name key yt_vdo_source" }] },
  pyqs: { model: PYQ, search: ["question", "level", "status"], populate: [{ path: "pyq_set_id", select: "name slug" }, { path: "subject_id", select: "name slug" }, { path: "chapter_id", select: "name slug" }] },
  "pyq-categories": { model: PYQSetCategory, search: ["name", "slug", "description"] },
  "pyq-subjects": { model: PYQSubject, search: ["name", "slug"] },
  "pyq-chapters": { model: PYQChapter, search: ["name", "slug"] },
};

export type ResourceKey = keyof typeof schemas;
const aliases: Record<string, ResourceKey> = {
  course: "courses", courses: "courses", class: "classes", classes: "classes", categories: "course-categories", "course-categories": "course-categories", comments: "comments", pages: "pages", payments: "payments", storage: "storage", ad: "ads", ads: "ads", set: "pyq-sets", sets: "pyq-sets", "pyq-sets": "pyq-sets", pyq: "pyqs", pyqs: "pyqs", "pyq-categories": "pyq-categories", subjects: "pyq-subjects", "pyq-subjects": "pyq-subjects", chapters: "pyq-chapters", "pyq-chapters": "pyq-chapters",
};

export function resolveResource(value: string) {
  return aliases[value];
}

function cleanPayload(payload: Record<string, unknown>) {
  return Object.fromEntries(Object.entries(payload).filter(([, value]) => value !== undefined && value !== ""));
}

function serialize(doc: unknown) {
  const raw = doc && typeof doc === "object" && "toObject" in doc ? (doc as { toObject: () => Record<string, unknown> }).toObject() : (doc as Record<string, unknown>);
  return { ...raw, id: String(raw._id), _id: String(raw._id) };
}

function buildFilter(resource: ResourceKey, url: URL) {
  const parsed = querySchema.safeParse(Object.fromEntries(url.searchParams));
  if (!parsed.success) return { error: validationResponse(parsed.error.issues) };
  const filter: Record<string, unknown> = {};
  if (parsed.data.status && parsed.data.status !== "all") filter.status = parsed.data.status;
  if (parsed.data.provider) filter.provider = parsed.data.provider;
  if (parsed.data.category) filter.category = parsed.data.category;
  if (parsed.data.ytVdoType) filter.ytVdoType = parsed.data.ytVdoType;
  if (parsed.data.search) {
    const regex = new RegExp(parsed.data.search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
    filter.$or = configs[resource].search.map((field) => ({ [field]: regex }));
  }
  return { data: parsed.data, filter };
}

function applyPopulate<T>(query: mongoose.Query<T, unknown>, resource: ResourceKey) {
  return (configs[resource].populate ?? []).reduce((next: mongoose.Query<T, unknown>, populate: { path: string; select: string }) => next.populate(populate), query);
}

export async function listResource(resource: ResourceKey, request: Request) {
  const auth = await getAuthenticatedAdmin();
  if (auth.error) return auth.error;
  const built = buildFilter(resource, new URL(request.url));
  if (built.error) return built.error;
  const { data, filter } = built;
  const skip = (data.page - 1) * data.limit;
  const model = configs[resource].model;
  const query = applyPopulate(model.find(filter).sort({ createdAt: -1 }).skip(skip).limit(data.limit), resource);
  const [items, total] = await Promise.all([query.lean(), model.countDocuments(filter)]);
  return jsonResponse({ success: true, data: (items as unknown[]).map(serialize), pagination: { page: data.page, limit: data.limit, total, pages: Math.ceil(total / data.limit) } }, 200);
}

export async function createResource(resource: ResourceKey, request: Request) {
  const auth = await getAuthenticatedAdmin();
  if (auth.error) return auth.error;
  const parsedBody = await parseJsonBody(request);
  if (parsedBody.error) return parsedBody.error;
  const parsed = schemas[resource].safeParse(parsedBody.body);
  if (!parsed.success) return validationResponse(parsed.error.issues);
  try {
    const doc = await configs[resource].model.create(cleanPayload(parsed.data as Record<string, unknown>));
    return jsonResponse({ success: true, message: "Created successfully", data: serialize(doc) }, 201);
  } catch (error) {
    if (isMongoDuplicateKeyError(error)) return jsonResponse({ success: false, message: "Duplicate value already exists" }, 409);
    throw error;
  }
}

export async function getResource(resource: ResourceKey, id: string) {
  const auth = await getAuthenticatedAdmin();
  if (auth.error) return auth.error;
  if (!mongoose.Types.ObjectId.isValid(id)) return jsonResponse({ success: false, message: "Invalid id" }, 400);
  const doc = await applyPopulate(configs[resource].model.findById(id), resource).lean();
  if (!doc) return jsonResponse({ success: false, message: "Not found" }, 404);
  return jsonResponse({ success: true, data: serialize(doc) }, 200);
}

export async function updateResource(resource: ResourceKey, id: string, request: Request) {
  const auth = await getAuthenticatedAdmin();
  if (auth.error) return auth.error;
  if (!mongoose.Types.ObjectId.isValid(id)) return jsonResponse({ success: false, message: "Invalid id" }, 400);
  const parsedBody = await parseJsonBody(request);
  if (parsedBody.error) return parsedBody.error;
  const parsed = (schemas[resource] as z.AnyZodObject).partial().refine((value: Record<string, unknown>) => Object.keys(value).length > 0, "At least one field is required").safeParse(parsedBody.body);
  if (!parsed.success) return validationResponse(parsed.error.issues);
  try {
    const doc = await configs[resource].model.findByIdAndUpdate(id, { $set: cleanPayload(parsed.data as Record<string, unknown>) }, { new: true, runValidators: true });
    if (!doc) return jsonResponse({ success: false, message: "Not found" }, 404);
    return jsonResponse({ success: true, message: "Updated successfully", data: serialize(doc) }, 200);
  } catch (error) {
    if (isMongoDuplicateKeyError(error)) return jsonResponse({ success: false, message: "Duplicate value already exists" }, 409);
    throw error;
  }
}

async function deleteStorageObjectIfNeeded(doc: unknown) {
  const item = doc as { provider?: string; key?: string };
  if (item?.provider !== "s3" || !item.key) return;
  const { s3Client } = await import("@/lib/s3");
  await s3Client.send(new DeleteObjectCommand({ Bucket: process.env.S3_BUCKET_NAME, Key: item.key }));
}

export async function deleteResource(resource: ResourceKey, id: string) {
  const auth = await getAuthenticatedAdmin();
  if (auth.error) return auth.error;
  if (!mongoose.Types.ObjectId.isValid(id)) return jsonResponse({ success: false, message: "Invalid id" }, 400);
  const doc = await configs[resource].model.findById(id);
  if (!doc) return jsonResponse({ success: false, message: "Not found" }, 404);
  if (resource === "storage") await deleteStorageObjectIfNeeded(doc);
  await configs[resource].model.deleteOne({ _id: id });
  return jsonResponse({ success: true, message: resource === "storage" ? "Deleted from S3 and database successfully" : "Deleted successfully" }, 200);
}

export async function bulkResource(resource: ResourceKey, request: Request) {
  const auth = await getAuthenticatedAdmin();
  if (auth.error) return auth.error;

  const parsedBody = await parseJsonBody(request);
  if (parsedBody.error) return parsedBody.error;

  const parsed = bulkActionSchema.safeParse(parsedBody.body);
  if (!parsed.success) return validationResponse(parsed.error.issues);

  const ids = [...new Set(parsed.data.ids)];
  const model = configs[resource].model;
  const filter = { _id: { $in: ids } };

  if (parsed.data.action === "delete") {
    if (resource === "storage") {
      const docs = await model.find(filter).lean();
      await Promise.all((docs as unknown[]).map(deleteStorageObjectIfNeeded));
    }
    const result = await model.deleteMany(filter);
    return jsonResponse({ success: true, message: `${result.deletedCount ?? 0} item(s) deleted successfully`, modifiedCount: result.deletedCount ?? 0 }, 200);
  }

  const result = await model.updateMany(filter, { $set: { status: parsed.data.status } }, { runValidators: true });
  return jsonResponse({ success: true, message: `${result.modifiedCount ?? 0} item(s) updated successfully`, modifiedCount: result.modifiedCount ?? 0, status: parsed.data.status }, 200);
}
