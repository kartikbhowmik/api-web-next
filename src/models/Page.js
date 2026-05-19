import mongoose from "mongoose";

const pageSchema = new mongoose.schema({}, { timestamps: true })

const Page = mongoose.models.Page || mongoose.model("Page", pageSchema);

export default Page;