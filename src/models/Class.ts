import { Schema, model, models } from "mongoose";

const ClassSchema = new Schema(
  {
    title: String,

    slug: {
      type: String,
      unique: true,
    },

    video: {
      type: Schema.Types.ObjectId,
      ref: "Storage",
    },

    content: String,

    notes: [
      {
        type: Schema.Types.ObjectId,
        ref: "Storage",
      },
    ],

    course_id: {
      type: Schema.Types.ObjectId,
      ref: "Course",
    },

    ad: {
      type: Schema.Types.ObjectId,
      ref: "Ad",
    },

    total_bookmarks: {
      type: Number,
      default: 0,
    },

    total_comments: {
      type: Number,
      default: 0,
    },

    allow_comments: {
      type: Boolean,
      default: true,
    },

    show_comments: {
      type: Boolean,
      default: true,
    },

    status: {
      type: String,
      enum: ["public", "private", "draft"],
      default: "draft",
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

export const Class =
  models.Class || model("Class", ClassSchema);