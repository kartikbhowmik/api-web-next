import { Schema, model, models } from "mongoose";

const PYQSetCategorySchema = new Schema(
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

    total_sets: {
      type: Number,
      default: 0,
    },

    description: {
      type: String,
      default: null,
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

export const PYQSetCategory = models.PYQSetCategory || model("PYQSetCategory", PYQSetCategorySchema);
