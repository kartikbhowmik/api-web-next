import { ContactForm } from "@/models/ContactForm";
import {
  getAuthenticatedAdmin,
  isValidObjectId,
  jsonResponse,
  parseJsonBody,
  serializeContactMessage,
  updateContactMessageSchema,
  validationResponse,
  type ContactMessageDocumentLike,
} from "../_utils";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

type MessageRouteContext = {
  params: Promise<{ id: string }>;
};

async function getMessageId(context: MessageRouteContext) {
  const { id } = await context.params;

  if (!isValidObjectId(id)) {
    return { error: jsonResponse({ success: false, message: "Invalid message id" }, 400) };
  }

  return { id };
}

export async function GET(_request: Request, context: MessageRouteContext) {
  try {
    const auth = await getAuthenticatedAdmin();
    if (auth.error) return auth.error;

    const messageId = await getMessageId(context);
    if (messageId.error) return messageId.error;

    const message = await ContactForm.findById(messageId.id)
      .populate({ path: "file", select: "name key mime_type size" })
      .populate({ path: "replied_by", select: "full_name email" })
      .select("fullname email subject message file replied_by reply_content status createdAt updatedAt")
      .lean();

    if (!message) return jsonResponse({ success: false, message: "Message not found" }, 404);

    return jsonResponse({ success: true, message: "Message fetched successfully", data: serializeContactMessage(message as unknown as ContactMessageDocumentLike) }, 200);
  } catch (error) {
    console.error("GET /api/v1/admin/messages/[id] failed", error);
    return jsonResponse({ success: false, message: "Unable to fetch message at the moment" }, 500);
  }
}

export async function PATCH(request: Request, context: MessageRouteContext) {
  try {
    const auth = await getAuthenticatedAdmin();
    if (auth.error) return auth.error;

    const messageId = await getMessageId(context);
    if (messageId.error) return messageId.error;

    const parsedJson = await parseJsonBody(request);
    if (parsedJson.error) return parsedJson.error;

    const parsedBody = updateContactMessageSchema.safeParse(parsedJson.body);
    if (!parsedBody.success) return validationResponse(parsedBody.error.issues);

    const payload: Record<string, unknown> = { ...parsedBody.data };

    if (payload.status === "replied" && payload.reply_content) {
      payload.replied_by = (auth.admin as { _id: unknown })._id;
    }

    if (payload.status && payload.status !== "replied" && !payload.reply_content) {
      payload.reply_content = undefined;
    }

    const message = await ContactForm.findByIdAndUpdate(messageId.id, { $set: payload }, { new: true, runValidators: true })
      .populate({ path: "file", select: "name key mime_type size" })
      .populate({ path: "replied_by", select: "full_name email" })
      .select("fullname email subject message file replied_by reply_content status createdAt updatedAt")
      .lean();

    if (!message) return jsonResponse({ success: false, message: "Message not found" }, 404);

    return jsonResponse({ success: true, message: "Message updated successfully", data: serializeContactMessage(message as unknown as ContactMessageDocumentLike) }, 200);
  } catch (error) {
    console.error("PATCH /api/v1/admin/messages/[id] failed", error);
    return jsonResponse({ success: false, message: "Unable to update message at the moment" }, 500);
  }
}

export async function PUT(request: Request, context: MessageRouteContext) {
  return PATCH(request, context);
}

export async function DELETE(_request: Request, context: MessageRouteContext) {
  try {
    const auth = await getAuthenticatedAdmin();
    if (auth.error) return auth.error;

    const messageId = await getMessageId(context);
    if (messageId.error) return messageId.error;

    const message = await ContactForm.findById(messageId.id).select("_id").lean();
    if (!message) return jsonResponse({ success: false, message: "Message not found" }, 404);

    await ContactForm.deleteOne({ _id: messageId.id });

    return jsonResponse({ success: true, message: "Message deleted successfully" }, 200);
  } catch (error) {
    console.error("DELETE /api/v1/admin/messages/[id] failed", error);
    return jsonResponse({ success: false, message: "Unable to delete message at the moment" }, 500);
  }
}
