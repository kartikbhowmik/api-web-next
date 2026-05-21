import { Schema, model, models } from "mongoose";

const PYQSetSchema = new Schema(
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

    icon: {
      type: String,
      default: null,
    },

    thumbnail: {
      type: Schema.Types.ObjectId,
      ref: "Storage",
      default: null,
    },

    description: {
      type: String,
      default: null,
    },

    category_id: {
      type: Schema.Types.ObjectId,
      ref: "PYQSetCategory",
      required: true,
      index: true,
    },

    total_questions: {
      type: Number,
      default: 0,
    },

    total_bookmarks: {
      type: Number,
      default: 0,
    },

    is_paid: {
      type: Boolean,
      default: true,
    },

    price: {
      type: Number,
      default: 0,
    },

    validity_in_month: {
      type: Number,
      default: 1,
    },
    
    free_trialable: {
      type: Boolean,
      default: true,
    },
    
    free_trial_days: {
      type: Number,
      default: 0,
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

export const PYQSet =
  models.PYQSet ||
  model("PYQSet", PYQSetSchema);