import mongoose from "mongoose";

const subscriptionSchema = new mongoose.schema({}, { timestamps: true })

const Subscription = mongoose.models.Subscription || mongoose.model("Subscription", subscriptionSchema);

export default Subscription;