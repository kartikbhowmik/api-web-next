import { Schema, model, models } from "mongoose";

const ContactFormSchema = new Schema(
  {
    fullname: {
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
    },

    replied_by: {
      type: Schema.Types.ObjectId,
      ref: "User",
    },

    reply_content: {
      type: String,
    },

    status: {
      type: String,
      enum: ["submitted", "replied", "spam", "trash"],
      default: "submitted",
      index: true,
    },
  },
  {
    timestamps: true,
  },
);

export const ContactForm = models.ContactForm || model("ContactForm", ContactFormSchema);