import mongoose, { Schema, models, model } from "mongoose";

const StorageSchema = new Schema(
  {
    name: String,

    key: {
  type: String,
  required: function () {
    return this.category !== "youtube_video";
  },
  index: { unique: true, sparse: true }, // Fixes the duplicate error for missing keys
},

    yt_vdo_source: {
  type: String,
  required: function () {
    return this.category === "youtube_video";
  },
  trim: true,
  index: { unique: true, sparse: true }, // Prevents saving the same YouTube link twice
},


    size: Number,

    mime_type: String,

    extension: String,

    provider: {
      type: String,
      enum: ["local", "s3", "youtube"],
      default: "local",
    },

    category: {
      type: String,
      enum: [
        "contact_form",
        "thumbnail",
        "user_dp",
        "notes",
        "ad",
        "youtube_video",
      ],
    },
  },
  {
    timestamps: true,
  }
);

StorageSchema.pre("save", function (next) {
  if (this.category === "youtube_video") {
    this.provider = "youtube";
  } else if (["thumbnail", "user_dp", "notes", "ad"].includes(this.category)) {
    this.provider = "s3"; // Automatically defaults your files to S3
  }
  next();
});


export const Storage =
  models.Storage || model("Storage", StorageSchema);