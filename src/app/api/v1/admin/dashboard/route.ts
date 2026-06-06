import { Blog } from "@/models/Blog";
import { Class } from "@/models/Class";
import { Comment } from "@/models/Comment";
import { ContactForm } from "@/models/ContactForm";
import { Payment } from "@/models/Payment";
import { PYQ } from "@/models/PYQ";
import { Storage } from "@/models/Storage";
import { User } from "@/models/User";
import { getAuthenticatedAdmin, jsonResponse } from "../blogs/category/_utils";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET() {
  try {
    const auth = await getAuthenticatedAdmin();
    if (auth.error) return auth.error;

    const [blogs, classes, pyqs, users, comments, messages, storageAggregate, youtubeStorageAggregate, revenueAggregate] = await Promise.all([
      Blog.countDocuments({}),
      Class.countDocuments({}),
      PYQ.countDocuments({}),
      User.countDocuments({ status: { $ne: "deleted" } }),
      Comment.countDocuments({}),
      ContactForm.countDocuments({}),
      Storage.aggregate<{ totalBytes: number }>([{ $match: { provider: { $ne: "youtube" }, category: { $ne: "youtube_video" } } }, { $group: { _id: null, totalBytes: { $sum: "$size" } } }]),
      Storage.aggregate<{ totalBytes: number }>([{ $match: { $or: [{ provider: "youtube" }, { category: "youtube_video" }] } }, { $group: { _id: null, totalBytes: { $sum: "$size" } } }]),
      Payment.aggregate<{ totalRevenue: number }>([{ $match: { status: "success" } }, { $group: { _id: null, totalRevenue: { $sum: "$amount" } } }]),
    ]);

    return jsonResponse(
      {
        success: true,
        message: "Dashboard stats fetched successfully",
        data: {
          blogs,
          classes,
          pyqs,
          users,
          comments,
          messages,
          storageBytes: storageAggregate[0]?.totalBytes ?? 0,
          youtubeStorageBytes: youtubeStorageAggregate[0]?.totalBytes ?? 0,
          revenue: revenueAggregate[0]?.totalRevenue ?? 0,
        },
      },
      200,
    );
  } catch (error) {
    console.error("GET /api/v1/admin/dashboard failed", error);
    return jsonResponse({ success: false, message: "Unable to fetch dashboard stats at the moment" }, 500);
  }
}
