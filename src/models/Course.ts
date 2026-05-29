import { Schema, model, models } from "mongoose";

const CourseSchema = new Schema(
  {
    name: String,

    slug: {
      type: String,
      unique: true,
      index: true,
    },

    thumbnail: {
      type: Schema.Types.ObjectId,
      ref: "Storage",
    },

    category: {
      type: Schema.Types.ObjectId,
      ref: "CourseCategory",
    },

    total_classes: {
      type: Number,
      default: 0,
    },

    description: String,
    meta_description: String,

    status: {
      type: String,
      enum: ["public", "private", "draft", "trash"],
      default: "draft",
    },
  },
  {
    timestamps: true,
  },
);

export const Course = models.Course || model("Course", CourseSchema);
