import mongoose from "mongoose";
import { attachHomeCacheInvalidation } from "@/models/homeCacheInvalidation";

const homeCourseSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    category: { type: String, required: true, trim: true },
    cat_slug: { type: String, required: true, trim: true, lowercase: true, index: true },
    thumbnail: { type: String, required: true, trim: true },
    classesCount: { type: Number, required: true, min: 0 },
    description: { type: String, required: true, trim: true },
    slug: { type: String, required: true, trim: true, unique: true, index: true },
    order: { type: Number, default: 0, index: true },
    is_active: { type: Boolean, default: true, index: true },
  },
  { timestamps: true },
);

attachHomeCacheInvalidation(homeCourseSchema);

const HomeCourse = mongoose.models.HomeCourse || mongoose.model("HomeCourse", homeCourseSchema);

export default HomeCourse;
