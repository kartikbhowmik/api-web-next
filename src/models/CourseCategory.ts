import { Schema, model, models } from "mongoose";

const CourseCategorySchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      unique: true,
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
  },
  {
    timestamps: true,
  }
);

export const CourseCategory =
  models.CourseCategory ||
  model("CourseCategory", CourseCategorySchema);