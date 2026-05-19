import mongoose from "mongoose";

const pyqSchema = new mongoose.schema({}, { timestamps: true })

const PYQ = mongoose.models.PYQ || mongoose.model("PYQ", pyqSchema);

export default PYQ;