import mongoose from "mongoose";
import { z } from "zod";

import { hashPassword } from "@/lib/security";
import { User } from "@/models/User";
import { Subscription } from "@/models/Subscription";
import {
  getAuthenticatedAdmin,
  isMongoDuplicateKeyError,
  jsonResponse,
  parseJsonBody,
  validationResponse,
} from "../blogs/category/_utils";

export { getAuthenticatedAdmin, isMongoDuplicateKeyError, jsonResponse, parseJsonBody, validationResponse };

const userStatuses = ["active", "suspended", "deleted"] as const;
const userRoles = ["user", "admin"] as const;
const userAuthProviders = ["local", "google"] as const;

export type UserStatus = (typeof userStatuses)[number];
export type UserRole = (typeof userRoles)[number];
export type UserAuthProvider = (typeof userAuthProviders)[number];

export const createUserSchema = z
  .object({
    full_name: z.string({ required_error: "Full name is required" }).trim().min(2, "Full name must be at least 2 characters").max(120, "Full name must be 120 characters or less"),
    email: z.string({ required_error: "Email is required" }).trim().email("Email must be valid").toLowerCase().max(320, "Email must be 320 characters or less"),
    username: z.string().trim().toLowerCase().min(3, "Username must be at least 3 characters").max(80, "Username must be 80 characters or less").regex(/^[a-z0-9._-]+$/, "Username can use lowercase letters, numbers, dots, underscores, and hyphens").optional(),
    password: z.string().min(8, "Password must be at least 8 characters").max(128, "Password must be 128 characters or less").optional(),
    role: z.enum(userRoles).default("user"),
    status: z.enum(userStatuses).default("active"),
    auth_provider: z.enum(userAuthProviders).default("local"),
    google_id: z.string().trim().min(1, "Google ID is required for Google users").optional(),
  })
  .refine((value) => value.auth_provider !== "local" || Boolean(value.password), {
    path: ["password"],
    message: "Password is required for local users",
  })
  .refine((value) => value.auth_provider !== "google" || Boolean(value.google_id), {
    path: ["google_id"],
    message: "Google ID is required for Google users",
  });

export const updateUserSchema = z
  .object({
    full_name: z.string().trim().min(2, "Full name must be at least 2 characters").max(120, "Full name must be 120 characters or less").optional(),
    email: z.string().trim().email("Email must be valid").toLowerCase().max(320, "Email must be 320 characters or less").optional(),
    username: z.string().trim().toLowerCase().min(3, "Username must be at least 3 characters").max(80, "Username must be 80 characters or less").regex(/^[a-z0-9._-]+$/, "Username can use lowercase letters, numbers, dots, underscores, and hyphens").optional(),
    password: z.string().min(8, "Password must be at least 8 characters").max(128, "Password must be 128 characters or less").optional(),
    role: z.enum(userRoles).optional(),
    status: z.enum(userStatuses).optional(),
    auth_provider: z.enum(userAuthProviders).optional(),
    google_id: z.string().trim().min(1, "Google ID is required for Google users").nullable().optional(),
  })
  .refine((value) => Object.keys(value).length > 0, { message: "At least one field is required" });

export type UserDocumentLike = {
  _id: unknown;
  full_name: string;
  email: string;
  username: string;
  role?: UserRole;
  status: UserStatus;
  auth_provider: UserAuthProvider;
  google_id?: string | null;
  password_hash?: string;
  last_login?: Date | string | null;
  deletedAt?: Date | string | null;
  createdAt?: Date | string;
  updatedAt?: Date | string;
};

function humanizeStatus(status: UserStatus) {
  if (status === "suspended") return "Suspended";
  if (status === "deleted") return "Deleting";
  return "Active";
}

function humanizeAuthProvider(user: UserDocumentLike) {
  if (user.auth_provider === "google" && user.password_hash) return "Local + Google";
  if (user.auth_provider === "google") return "Google";
  return "Local";
}

function escapeRegex(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function isValidObjectId(id: string) {
  return mongoose.Types.ObjectId.isValid(id);
}

export function serializeUser(user: UserDocumentLike, paidUserIds: Set<string> = new Set()) {
  const id = String(user._id);

  return {
    id,
    full_name: user.full_name,
    name: user.full_name,
    email: user.email,
    username: user.username,
    role: user.role ?? "user",
    status: user.status,
    statusLabel: humanizeStatus(user.status),
    auth_provider: user.auth_provider,
    authProviderLabel: humanizeAuthProvider(user),
    type: paidUserIds.has(id) ? "Paid" : "Free",
    last_login: user.last_login ?? null,
    joinedOn: user.createdAt ?? new Date(0).toISOString(),
    deletedAt: user.deletedAt ?? null,
    createdAt: user.createdAt ?? new Date(0).toISOString(),
    updatedAt: user.updatedAt ?? new Date(0).toISOString(),
  };
}

export async function getPaidUserIds(userIds: string[]) {
  if (!userIds.length) return new Set<string>();

  const subscriptions = (await Subscription.find({
    user_id: { $in: userIds },
    status: "active",
    valid_upto: { $gte: new Date() },
  })
    .select("user_id")
    .lean()) as Array<{ user_id?: unknown }>;

  return new Set(subscriptions.map((subscription) => String(subscription.user_id)));
}

export async function findDuplicateUser({ email, username, google_id, excludeId }: { email?: string; username?: string; google_id?: string | null; excludeId?: string }) {
  const duplicateChecks = [];

  if (email) duplicateChecks.push({ email });
  if (username) duplicateChecks.push({ username: new RegExp(`^${escapeRegex(username)}$`, "i") });
  if (google_id) duplicateChecks.push({ google_id });

  if (!duplicateChecks.length) return null;

  const query: Record<string, unknown> = { status: { $ne: "deleted" }, $or: duplicateChecks };
  if (excludeId) query._id = { $ne: excludeId };

  return (await User.findOne(query).select("email username google_id").lean()) as { email?: string; username?: string; google_id?: string } | null;
}

export function duplicateUserResponse(duplicateUser?: { email?: string; username?: string; google_id?: string }, data?: { email?: string; username?: string; google_id?: string | null }) {
  let duplicateField = "user";

  if (duplicateUser && data?.email && duplicateUser.email === data.email) duplicateField = "email";
  else if (duplicateUser && data?.username && duplicateUser.username === data.username) duplicateField = "username";
  else if (duplicateUser && data?.google_id && duplicateUser.google_id === data.google_id) duplicateField = "google_id";

  return jsonResponse(
    {
      success: false,
      message: "User already exists",
      errors: [{ field: duplicateField, message: `A user with this ${duplicateField} already exists` }],
    },
    409,
  );
}

export async function buildCreatePayload(data: z.infer<typeof createUserSchema>) {
  return {
    full_name: data.full_name,
    email: data.email,
    username: data.username ?? data.email.split("@")[0].replace(/[^a-z0-9._-]/g, ""),
    password_hash: data.password ? await hashPassword(data.password) : undefined,
    role: data.role,
    status: data.status,
    auth_provider: data.auth_provider,
    google_id: data.auth_provider === "google" ? data.google_id : undefined,
    deletedAt: data.status === "deleted" ? new Date() : null,
  };
}

export async function buildUpdatePayload(data: z.infer<typeof updateUserSchema>) {
  const payload: Record<string, unknown> = { ...data };

  if (data.password) {
    payload.password_hash = await hashPassword(data.password);
    delete payload.password;
  }

  if (data.auth_provider === "local") payload.google_id = undefined;
  if (data.status) payload.deletedAt = data.status === "deleted" ? new Date() : null;

  return payload;
}
