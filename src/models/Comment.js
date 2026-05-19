import mongoose from "mongoose";

const commentSchema = new mongoose.schema({}, { timestamps: true })

const Comment = mongoose.models.Comment || mongoose.model("Comment", commentSchema);

export default Comment;