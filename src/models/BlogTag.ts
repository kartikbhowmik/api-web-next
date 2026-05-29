import { Schema, model, models } from "mongoose";

const BlogTagSchema = new Schema(
  {
    name: {
      type: String,
      unique: true,
      required: true,
    },

    slug: {
      type: String,
      unique: true,
      required: true,
    },

    total_blogs: {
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

export const BlogTag = models.BlogTag || model("BlogTag", BlogTagSchema);
