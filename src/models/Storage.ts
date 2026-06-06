import mongoose, { Schema, models, model, Document } from "mongoose";

// 1. Define an explicit interface for the document type safety
export interface IStorage extends Document {
  name: string;
  key?: string;
  yt_vdo_source?: string;
  size: number;
  mime_type?: string;
  extension?: string;
  provider: "local" | "s3" | "youtube";
  category: "contact_form" | "thumbnail" | "user_dp" | "notes" | "ad" | "youtube_video";
  ytVdoType?: "blog"  | "class" | "pyqs";
  status: "public"  | "private" | "draft" | "trash";
  createdAt: Date;
  updatedAt: Date;
}

// 2. Pass the interface into the Schema structure definition
const StorageSchema = new Schema<IStorage>(
  {
    name: { type: String, trim: true },

    key: {
      type: String,
      required: function (this: IStorage) { // Added explicit type to "this"
        return this.category !== "youtube_video";
      },
    },

    yt_vdo_source: {
      type: String,
      required: function (this: IStorage) { // Added explicit type to "this"
        return this.category === "youtube_video";
      },
      trim: true,
    },

    size: { type: Number, default: 0 },

    mime_type: String,

    extension: String,

    provider: {
      type: String,
      enum: ["local", "s3", "youtube"],
      default: function (this: IStorage) { // Added explicit type to "this"
        if (this.category === "youtube_video") return "youtube";
        if (["contact_form", "thumbnail", "user_dp", "notes", "ad"].includes(this.category)) return "s3";
        return "local";
      },
      index: true,
    },

    category: {
      type: String,
      required: true, 
      enum: [
        "contact_form",
        "thumbnail",
        "user_dp",
        "notes",
        "ad",
        "youtube_video",
      ],
      index: true,
    },

    // Youtube video types : Blog, Class, PYQs
    ytVdoType: {
      type: String,
      required: function (this: IStorage) { // Added explicit type to "this"
        return this.category === "youtube_video";
      },
      enum: [
        "blog",
        "class",
        "pyqs"
      ],
      index: true,
    },

    status: {
      type: String,
      required: true,
      enum: [
        "public",
        "private",
        "draft",
        "trash"
      ],
      index: true,
    }
  },
  {
    timestamps: true,
  },
);

// True conditional uniqueness for partial index logic
StorageSchema.index(
  { key: 1 },
  { unique: true, partialFilterExpression: { key: { $type: "string" } } }
);

StorageSchema.index(
  { yt_vdo_source: 1 },
  { unique: true, partialFilterExpression: { yt_vdo_source: { $type: "string" } } }
);

// 3. Pass the interface into the Model wrapper explicitly
export const Storage = models.Storage || model<IStorage>("Storage", StorageSchema);