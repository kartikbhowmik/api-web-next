import mongoose from "mongoose";

const pyqSubjectSchema = new mongoose.schema({}, { timestamps: true })

const PYQSubject = mongoose.models.PYQSubject || mongoose.model("PYQSubject", pyqSubjectSchema);

export default PYQSubject;