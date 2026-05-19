import mongoose from "mongoose";

const pyqChapterSchema = new mongoose.schema({}, { timestamps: true })

const PYQChapter = mongoose.models.PYQChapter || mongoose.model("PYQChapter", pyqChapterSchema);

export default PYQChapter;