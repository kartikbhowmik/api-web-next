import mongoose from "mongoose";

const pyqSetSchema = new mongoose.schema({}, { timestamps: true })

const PYQSet = mongoose.models.PYQSet || mongoose.model("PYQSet", pyqSetSchema);

export default PYQSet;