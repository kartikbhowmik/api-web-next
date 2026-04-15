import mongoose from "mongoose";
import { attachHomeCacheInvalidation } from "@/models/homeCacheInvalidation";

const homeBlogSchema = new mongoose.Schema(
  {
    date: { type: String, required: true, trim: true },
    category: { type: String, required: true, trim: true },
    cat_slug: { type: String, required: true, trim: true, lowercase: true, index: true },
    title: { type: String, required: true, trim: true },
    excerpt: { type: String, required: true, trim: true },
    slug: { type: String, required: true, trim: true, unique: true, index: true },
    order: { type: Number, default: 0, index: true },
    is_active: { type: Boolean, default: true, index: true },
  },
  { timestamps: true },
);

attachHomeCacheInvalidation(homeBlogSchema);

const HomeBlog = mongoose.models.HomeBlog || mongoose.model("HomeBlog", homeBlogSchema);

export default HomeBlog;
