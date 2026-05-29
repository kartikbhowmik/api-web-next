import { Schema, model, models } from "mongoose";

const OptionSchema = new Schema({
  text: String,

  image: {
    type: Schema.Types.ObjectId,
    ref: "Storage",
    default: null,
  },
});

const PYQSchema = new Schema(
  {
    question: {
      type: String,
      required: true,
    },

    options: [OptionSchema],

    answer: {
      type: Number,
      required: true,
    },

    video: {
      type: Schema.Types.ObjectId,
      ref: "Storage",
    },

    level: {
      type: String,
      enum: ["easy", "moderate", "hard"],
    },

    pyq_set_id: {
      type: Schema.Types.ObjectId,
      ref: "PYQSet",
    },

    subject_id: {
      type: Schema.Types.ObjectId,
      ref: "PYQSubject",
    },

    chapter_id: {
      type: Schema.Types.ObjectId,
      ref: "PYQChapter",
    },

    total_bookmarks: {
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

export const PYQ = models.PYQ || model("PYQ", PYQSchema);
