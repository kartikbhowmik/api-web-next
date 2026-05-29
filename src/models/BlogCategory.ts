import { Schema, model, models } from "mongoose";

const BlogCategorySchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      unique: true,
    },

    slug: {
      type: String,
      required: true,
      unique: true,
    },

    total_blogs: {
      type: Number,
      default: 0,
    },
    
    status : {
      type: String,
      enum: ["public", "private", "draft", "trash"],
      default: "draft",
      index: true,
    }
  },
  {
    timestamps: true,
  },
);

export const BlogCategory = models.BlogCategory || model("BlogCategory", BlogCategorySchema);
