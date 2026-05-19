import mongoose from "mongoose";

const bookmarkSchema = new mongoose.schema({}, { timestamps: true })

const Bookmark = mongoose.models.Bookmark|| mongoose.model("Bookmark", bookmarkSchema);

export default Bookmark;