import mongoose from "mongoose";

const blogCategorySchema = new mongoose.schema({}, { timestamps: true })

const BlogCategory = mongoose.models.BlogCategory || mongoose.model("BlogCategory", blogCategorySchema);

export default BlogCategory;