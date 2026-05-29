import { User } from "@/models/User";
import {
  buildUpdatePayload,
  duplicateUserResponse,
  findDuplicateUser,
  getAuthenticatedAdmin,
  getPaidUserIds,
  isMongoDuplicateKeyError,
  isValidObjectId,
  jsonResponse,
  parseJsonBody,
  serializeUser,
  updateUserSchema,
  validationResponse,
  type UserDocumentLike,
} from "../_utils";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

type UserRouteContext = {
  params: Promise<{ id: string }>;
};

async function getUserId(context: UserRouteContext) {
  const { id } = await context.params;

  if (!isValidObjectId(id)) return { error: jsonResponse({ success: false, message: "Invalid user id" }, 400) };

  return { id };
}

export async function GET(_request: Request, context: UserRouteContext) {
  try {
    const auth = await getAuthenticatedAdmin();
    if (auth.error) return auth.error;

    const userId = await getUserId(context);
    if (userId.error) return userId.error;

    const user = (await User.findById(userId.id)
      .select("full_name email username role status auth_provider google_id +password_hash last_login deletedAt createdAt updatedAt")
      .lean()) as unknown as UserDocumentLike | null;
    if (!user) return jsonResponse({ success: false, message: "User not found" }, 404);

    const paidUserIds = await getPaidUserIds([String(user._id)]);

    return jsonResponse({ success: true, message: "User fetched successfully", data: serializeUser(user, paidUserIds) }, 200);
  } catch (error) {
    console.error("GET /api/v1/admin/users/[id] failed", error);
    return jsonResponse({ success: false, message: "Unable to fetch user at the moment" }, 500);
  }
}

export async function PATCH(request: Request, context: UserRouteContext) {
  try {
    const auth = await getAuthenticatedAdmin();
    if (auth.error) return auth.error;

    const userId = await getUserId(context);
    if (userId.error) return userId.error;

    const parsedJson = await parseJsonBody(request);
    if (parsedJson.error) return parsedJson.error;

    const parsedBody = updateUserSchema.safeParse(parsedJson.body);
    if (!parsedBody.success) return validationResponse(parsedBody.error.issues);

    const existingUser = await User.findById(userId.id).select("_id").lean();
    if (!existingUser) return jsonResponse({ success: false, message: "User not found" }, 404);

    const duplicateUser = await findDuplicateUser({ ...parsedBody.data, excludeId: userId.id });
    if (duplicateUser) return duplicateUserResponse(duplicateUser, parsedBody.data);

    const payload = await buildUpdatePayload(parsedBody.data);
    const updatedUser = (await User.findByIdAndUpdate(userId.id, { $set: payload }, { new: true, runValidators: true })
      .select("full_name email username role status auth_provider google_id +password_hash last_login deletedAt createdAt updatedAt")
      .lean()) as unknown as UserDocumentLike | null;
    if (!updatedUser) return jsonResponse({ success: false, message: "User not found" }, 404);

    const paidUserIds = await getPaidUserIds([String(updatedUser._id)]);

    return jsonResponse({ success: true, message: "User updated successfully", data: serializeUser(updatedUser, paidUserIds) }, 200);
  } catch (error) {
    if (isMongoDuplicateKeyError(error)) return duplicateUserResponse();

    console.error("PATCH /api/v1/admin/users/[id] failed", error);
    return jsonResponse({ success: false, message: "Unable to update user at the moment" }, 500);
  }
}

export async function PUT(request: Request, context: UserRouteContext) {
  return PATCH(request, context);
}

export async function DELETE(_request: Request, context: UserRouteContext) {
  try {
    const auth = await getAuthenticatedAdmin();
    if (auth.error) return auth.error;

    const userId = await getUserId(context);
    if (userId.error) return userId.error;

    const deletedUser = await User.findByIdAndUpdate(userId.id, { $set: { status: "deleted", deletedAt: new Date() } }, { new: true }).select("_id").lean();
    if (!deletedUser) return jsonResponse({ success: false, message: "User not found" }, 404);

    return jsonResponse({ success: true, message: "User moved to deleting status successfully" }, 200);
  } catch (error) {
    console.error("DELETE /api/v1/admin/users/[id] failed", error);
    return jsonResponse({ success: false, message: "Unable to delete user at the moment" }, 500);
  }
}
