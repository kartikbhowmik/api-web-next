import mongoose from "mongoose";

const blogTagSchema = new mongoose.schema({}, { timestamps: true })

const BlogTag = mongoose.models.BlogTag || mongoose.model("BlogTag", blogTagSchema);

export default BlogTag;