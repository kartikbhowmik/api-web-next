import { Schema, model, models } from "mongoose";

const AdSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    image: {
      type: Schema.Types.ObjectId,
      ref: "Storage",
      required: true,
    },

    link: {
      type: String,
      required: true,
      trim: true,
    },

    status: {
      type: String,
      enum: ["public", "draft", "trash", "expired"],
      default: "public",
      index: true,
    },

    start_at: {
      type: Date,
      default: null,
    },

    end_at: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  },
);

export const Ad = models.Ad || model("Ad", AdSchema);
