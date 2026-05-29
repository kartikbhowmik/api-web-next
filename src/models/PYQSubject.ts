import { Schema, model, models } from "mongoose";

const PYQSubjectSchema = new Schema(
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

    total_questions: {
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

export const PYQSubject = models.PYQSubject || model("PYQSubject", PYQSubjectSchema);
