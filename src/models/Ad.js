import mongoose from "mongoose";

const adSchema = new mongoose.schema({}, { timestamps: true })

const Ad = mongoose.models.Ad || mongoose.model("Ad", adSchema);

export default Ad;