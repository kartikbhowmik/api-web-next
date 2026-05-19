import mongoose from "mongoose";

const blogSchema = new mongoose.schema({}, { timestamps: true })

const Blog = mongoose.models.Blog || mongoose.model("Blog", blogSchema);

export default Blog;