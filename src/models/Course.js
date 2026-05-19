import mongoose from "mongoose";

const courseSchema = new mongoose.schema({}, { timestamps: true })

const Course = mongoose.models.Course || mongoose.model("Course", courseSchema);

export default Course;