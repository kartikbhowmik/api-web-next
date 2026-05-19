import mongoose from "mongoose";

const courseCategorySchema = new mongoose.schema({}, { timestamps: true })

const CourseCategory = mongoose.models.CourseCategory || mongoose.model("CourseCategory", courseCategorySchema);

export default CourseCategory;