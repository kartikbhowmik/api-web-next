import { Schema, model, models } from "mongoose";

const PageSchema = new Schema(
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
    },

    content: {
      type: String,
      required: true,
    },

    meta_title: {
      type: String,
      default: null,
    },

    meta_description: {
      type: String,
      default: null,
    },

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

export const Page = models.Page || model("Page", PageSchema);
