import { Schema, model, models } from "mongoose";

const BlogSchema = new Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },

    slug: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },

    description: String,
    meta_description: String,

    thumbnail: {
      type: Schema.Types.ObjectId,
      ref: "Storage",
    },

    video: {
      type: Schema.Types.ObjectId,
      ref: "Storage",
    },

    content: {
      type: String,
      required: true,
    },

    content_navigator: String,
    
    ad: {
      type: Schema.Types.ObjectId,
      ref: "Ad"
    },

    author: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    category: {
      type: Schema.Types.ObjectId,
      ref: "BlogCategory",
      index: true,
    },

    tags: [
      {
        type: Schema.Types.ObjectId,
        ref: "BlogTag",
      },
    ],

    total_bookmarks: {
      type: Number,
      default: 0,
    },

    total_likes: {
      type: Number,
      default: 0,
    },

    total_comments: {
      type: Number,
      default: 0,
    },
    
    allow_comments: {
      type: Boolean,
      default: true,
    }
    
    show_comments: {
      type: Boolean,
      default: true,
    }
    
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

export const Blog =
  models.Blog || model("Blog", BlogSchema);