import { Schema, model, models } from "mongoose";

const BookmarkSchema = new Schema(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    item_id: {
      type: Schema.Types.ObjectId,
      required: true,
    },

    item_type: {
      type: String,
      enum: ["blog", "class", "pyq"],
      required: true,
    },

    status: {
      type: String,
      enum: ["active", "inactive"],
      default: "active",
    },
  },
  {
    timestamps: true,
  }
);

BookmarkSchema.index(
  {
    user: 1,
    item_id: 1,
    item_type: 1,
  },
  {
    unique: true,
  }
);

export const Bookmark =
  models.Bookmark ||
  model("Bookmark", BookmarkSchema);