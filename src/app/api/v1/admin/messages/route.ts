import { ContactForm } from "@/models/ContactForm";
import {
  getAuthenticatedAdmin,
  jsonResponse,
  serializeContactMessage,
  type ContactMessageDocumentLike,
} from "./_utils";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET() {
  try {
    const auth = await getAuthenticatedAdmin();
    if (auth.error) return auth.error;

    const messages = await ContactForm.find({})
      .sort({ createdAt: -1 })
      .populate({ path: "file", select: "name key mime_type size" })
      .populate({ path: "replied_by", select: "full_name email" })
      .select("fullname email subject message file replied_by reply_content status createdAt updatedAt")
      .lean();

    return jsonResponse(
      {
        success: true,
        message: "Messages fetched successfully",
        data: messages.map((message) => serializeContactMessage(message as unknown as ContactMessageDocumentLike)),
      },
      200,
    );
  } catch (error) {
    console.error("GET /api/v1/admin/messages failed", error);
    return jsonResponse({ success: false, message: "Unable to fetch messages at the moment" }, 500);
  }
}
