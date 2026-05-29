import { Schema, model, models } from "mongoose";

const CommentSchema = new Schema(
  {
    comment: {
      type: String,
      required: true,
      trim: true,
    },

    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    item_id: {
      type: Schema.Types.ObjectId,
      required: true,
      index: true,
    },

    item_type: {
      type: String,
      enum: ["blog", "class"],
      required: true,
    },

    parent_comment_id: {
      type: Schema.Types.ObjectId,
      ref: "Comment",
      default: null,
    },

    total_likes: {
      type: Number,
      default: 0,
    },

    total_replies: {
      type: Number,
      default: 0,
    },

    status: {
      type: String,
      enum: ["submited", "approved", "rejected", "trash"],
      default: "submited",
    },
  },
  {
    timestamps: true,
  },
);

export const Comment = models.Comment || model("Comment", CommentSchema);
