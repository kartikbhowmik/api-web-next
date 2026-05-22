import mongoose, { Schema, models, model, Document, Types } from "mongoose";

export interface IUser extends Document {
  full_name: string;
  email: string;
  username: string;
  password_hash?: string;
  role: "user" | "admin";
  status: "active" | "suspended" | "deleted";
  avatar?: Types.ObjectId | null;
  auth_provider: "local" | "google";
  google_id?: string;
  refresh_token_hash?: string;
  last_login?: Date;
  deletedAt?: Date | null; // Tracks when soft-delete was requested
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    full_name: { type: String, required: true, trim: true },
    // Remove inline unique: true from email and username to support partial indexes
    email: { type: String, required: true, lowercase: true, index: true },
    username: { type: String, required: true, lowercase: true, index: true },
    password_hash: {
      type: String,
      required: function (this: IUser) { return this.auth_provider === "local"; },
      select: false,
    },
    role: { type: String, enum: ["user", "admin"], default: "user" },
    status: { type: String, enum: ["active", "suspended", "deleted"], default: "active", index: true },
    avatar: { type: Schema.Types.ObjectId, ref: "Storage", default: null },
    auth_provider: { type: String, enum: ["local", "google"], default: "local", index: true },
    google_id: {
      type: String,
      required: function (this: IUser) { return this.auth_provider === "google"; },
    },
    refresh_token_hash: { type: String, select: false },
    last_login: { type: Date },
    deletedAt: { type: Date, default: null, index: true }, // Indexed for query performance
  },
  { timestamps: true }
);

// 1. Unique constraint: Ignore users marked as "deleted"
UserSchema.index(
  { email: 1 },
  { unique: true, partialFilterExpression: { status: { $ne: "deleted" } } }
);
UserSchema.index(
  { username: 1 },
  { unique: true, partialFilterExpression: { status: { $ne: "deleted" } } }
);
UserSchema.index(
  { google_id: 1 },
  { unique: true, partialFilterExpression: { google_id: { $type: "string" } } }
);

// 2. Automated Permanent Purge: Automatically deletes document 90 days after 'deletedAt' is set
// 90 days in seconds = 90 * 24 * 60 * 60 = 7776000
UserSchema.index(
  { deletedAt: 1 },
  { expireAfterSeconds: 7776000 }
);

export const User = models.User || model<IUser>("User", UserSchema);
