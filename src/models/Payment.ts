import { Schema, model, models } from "mongoose";

const PaymentSchema = new Schema(
  {
    payment_id: {
      type: String,
      required: true,
      unique: true,
    },

    gateway_order_id: String,

    gateway_payment_id: String,

    gateway_signature: String,

    gateway: {
      type: String,
      enum: ["razorpay", "stripe"],
      default: "razorpay",
    },

    currency: {
      type: String,
      default: "INR",
    },

    amount: {
      type: Number,
      required: true,
    },

    status: {
      type: String,
      enum: ["pending", "success", "failed"],
      default: "pending",
    },

    failure_reason: String,

    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    pyq_set_id: {
      type: Schema.Types.ObjectId,
      ref: "PYQSet",
    },

    pyq_set_validity_in_month: Number,
  },
  {
    timestamps: true,
  }
);

export const Payment =
  models.Payment ||
  model("Payment", PaymentSchema);