import { Schema, model, models } from "mongoose";

const ContactFormSchema = new Schema(
  {
    full_name: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      index: true,
    },

    subject: {
      type: String,
      required: true,
      trim: true,
    },

    message: {
      type: String,
      required: true,
      trim: true,
    },

    file: {
      type: Schema.Types.ObjectId,
      ref: "Storage",
      default: null,
    },

    replied_by: {
      type: Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    reply_content: {
      type: String,
      default: null,
    },

    status: {
      type: String,
      enum: ["submitted", "replied"],
      default: "submitted",
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

export const ContactForm =
  models.ContactForm ||
  model("ContactForm", ContactFormSchema);