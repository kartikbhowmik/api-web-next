import { Schema, model, models } from "mongoose";

const CourseCategorySchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },

    icon: {
      type: String,
      required: true,
      trim: true,
    },

    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },

    total_courses: {
      type: Number,
      default: 0,
    },

    total_classes: {
      type: Number,
      default: 0,
    },

    status: {
      type: String,
      enum: ["public", "private", "draft", "trash"],
      default: "draft",
      index: true,
    },
  },
  {
    timestamps: true,
  },
);

export const CourseCategory = models.CourseCategory || model("CourseCategory", CourseCategorySchema);