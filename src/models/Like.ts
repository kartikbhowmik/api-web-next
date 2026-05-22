import { Schema, model, models } from "mongoose";

const LikeSchema = new Schema(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    item_id: {
      type: Schema.Types.ObjectId,
      required: true,
    },

    item_type: {
      type: String,
      enum: ["blog", "comment"],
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
  },
);

LikeSchema.index(
  {
    user: 1,
    item_id: 1,
    item_type: 1,
  },
  {
    unique: true,
  },
);

export const Like = models.Like || model("Like", LikeSchema);
