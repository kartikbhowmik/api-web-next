import mongoose, {
  Schema,
  models,
  model,
} from "mongoose";

const UserSchema = new Schema(
  {
    full_name: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      index: true,
    },

    username: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      index: true,
    },

    password_hash: {
      type: String,
      required: function () {
        return this.auth_provider === "local";
      },
      select: false,
    },

    role: {
      type: String,
      enum: ["user", "admin"],
      default: "user",
    },

    status: {
      type: String,
      enum: ["active", "suspended", "banned"],
      default: "active",
      index: true,
    },

    avatar: {
      type: Schema.Types.ObjectId,
      ref: "Storage",
      default: null,
    },

    auth_provider: {
      type: String,
      enum: ["local", "google"],
      default: "local",
      index: true,
    },

    google_id: {
      type: String,
      unique: true,
      sparse: true,
      required: function () {
        return this.auth_provider === "google";
      },
    },

    refresh_token_hash: {
      type: String,
      select: false,
    },

    last_login: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

export const User = models.User || model("User", UserSchema);