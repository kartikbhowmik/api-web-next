import { User } from "@/models/User";
import {
  buildCreatePayload,
  createUserSchema,
  duplicateUserResponse,
  findDuplicateUser,
  getAuthenticatedAdmin,
  getPaidUserIds,
  isMongoDuplicateKeyError,
  jsonResponse,
  parseJsonBody,
  serializeUser,
  validationResponse,
  type UserDocumentLike,
} from "./_utils";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET(request: Request) {
  try {
    const auth = await getAuthenticatedAdmin();
    if (auth.error) return auth.error;

    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search")?.trim();
    const limit = Math.min(Math.max(Number(searchParams.get("limit") ?? 100), 1), 500);

    const query: Record<string, unknown> = {};
    if (search) {
      const regex = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
      query.$or = [{ full_name: regex }, { email: regex }, { username: regex }, { status: regex }, { auth_provider: regex }];
    }

    const users = (await User.find(query)
      .select("full_name email username role status auth_provider google_id +password_hash last_login deletedAt createdAt updatedAt")
      .sort({ createdAt: -1 })
      .limit(limit)
      .lean()) as unknown as UserDocumentLike[];

    const paidUserIds = await getPaidUserIds(users.map((user) => String(user._id)));
    const data = users.map((user) => serializeUser(user, paidUserIds));

    const counts = {
      Total: data.length,
      Active: data.filter((user) => user.statusLabel === "Active").length,
      Suspended: data.filter((user) => user.statusLabel === "Suspended").length,
      Deleting: data.filter((user) => user.statusLabel === "Deleting").length,
      Local: data.filter((user) => user.authProviderLabel === "Local").length,
      Google: data.filter((user) => user.authProviderLabel === "Google").length,
      Both: data.filter((user) => user.authProviderLabel === "Local + Google").length,
      Free: data.filter((user) => user.type === "Free").length,
      Paid: data.filter((user) => user.type === "Paid").length,
      "Today Login": data.filter((user) => user.last_login && new Date(user.last_login).toDateString() === new Date().toDateString()).length,
    };

    return jsonResponse({ success: true, message: "Users fetched successfully", data, counts }, 200);
  } catch (error) {
    console.error("GET /api/v1/admin/users failed", error);
    return jsonResponse({ success: false, message: "Unable to fetch users at the moment" }, 500);
  }
}

export async function POST(request: Request) {
  try {
    const auth = await getAuthenticatedAdmin();
    if (auth.error) return auth.error;

    const parsedJson = await parseJsonBody(request);
    if (parsedJson.error) return parsedJson.error;

    const parsedBody = createUserSchema.safeParse(parsedJson.body);
    if (!parsedBody.success) return validationResponse(parsedBody.error.issues);

    const payload = await buildCreatePayload(parsedBody.data);
    const duplicateUser = await findDuplicateUser(payload);
    if (duplicateUser) return duplicateUserResponse(duplicateUser, payload);

    const user = await User.create(payload);
    const savedUser = (await User.findById(user._id)
      .select("full_name email username role status auth_provider google_id +password_hash last_login deletedAt createdAt updatedAt")
      .lean()) as unknown as UserDocumentLike | null;

    return jsonResponse({ success: true, message: "User created successfully", data: serializeUser(savedUser ?? (user as unknown as UserDocumentLike)) }, 201);
  } catch (error) {
    if (isMongoDuplicateKeyError(error)) return duplicateUserResponse();

    console.error("POST /api/v1/admin/users failed", error);
    return jsonResponse({ success: false, message: "Unable to create user at the moment" }, 500);
  }
}
