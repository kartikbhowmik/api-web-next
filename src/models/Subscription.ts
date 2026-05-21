import { Schema, model, models } from "mongoose";

const SubscriptionSchema = new Schema(
  {
    user_id: {
      type: Schema.Types.ObjectId,
      ref: "User",
    },

    pyq_set_id: {
      type: Schema.Types.ObjectId,
      ref: "PYQSet",
    },

    valid_upto: {
      type: Date,
      required: true,
    },

    status: {
      type: String,
      enum: ["active", "expired", "cancelled"],
      default: "active",
    },
  },
  {
    timestamps: true,
  }
);

export const Subscription =
  models.Subscription ||
  model("Subscription", SubscriptionSchema);