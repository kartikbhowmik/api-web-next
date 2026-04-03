import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    full_name: { type: String, required: true, trim: true },
    username: { type: String, required: true, unique: true, trim: true, lowercase: true, index: true },
    email: { type: String, required: true, trim: true, lowercase: true, unique: true, index: true },
    password: {
      type: String,
      required: function() { return this.auth_provider === "local"; }
    },
    refresh_token: { 
      type: String // Removed unique: true to avoid index collisions on null values
    },
    avatar: { type: String },
    auth_provider: {
      type: String,
      enum: ["local", "google"],
      default: "local"
    },
    google_id: {
      type: String,
      unique: true,
      sparse: true, // Allows multiple 'null' values for local users
      required: function() { return this.auth_provider === "google"; }
    },
    last_login: { type: Date }
  },
  { timestamps: true }
);

userSchema.pre('save', function(next) {
  // If local and no avatar, set default
  if (this.auth_provider === "local" && !this.avatar) {
    this.avatar = "/assets/imgs/users/default.png";
  }
  // If google, usually you'd set this.avatar = profile_url in your controller/callback
  next();
});


const User = mongoose.models.User || mongoose.model("User", userSchema);

export default User;