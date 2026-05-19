import mongoose from "mongoose";

const classSchema = new mongoose.schema({}, { timestamps: true })

const Class = mongoose.models.Class || mongoose.model("Class", classSchema);

export default Class;