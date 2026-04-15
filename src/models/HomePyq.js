import mongoose from "mongoose";
import { attachHomeCacheInvalidation } from "@/models/homeCacheInvalidation";

const homePyqSchema = new mongoose.Schema(
  {
    icon: { type: String, required: true, trim: true },
    name: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    slug: { type: String, required: true, trim: true, unique: true, index: true },
    order: { type: Number, default: 0, index: true },
    is_active: { type: Boolean, default: true, index: true },
  },
  { timestamps: true },
);

attachHomeCacheInvalidation(homePyqSchema);

const HomePyq = mongoose.models.HomePyq || mongoose.model("HomePyq", homePyqSchema);

export default HomePyq;
