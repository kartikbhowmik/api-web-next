import mongoose from "mongoose";

const pyqSetCategorySchema = new mongoose.schema({}, { timestamps: true })

const PYQSetCategory = mongoose.models.PYQSetCategory || mongoose.model("PYQSetCategory", pyqSetCategorySchema);

export default PYQSetCategory;