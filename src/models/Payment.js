import mongoose from "mongoose";

const paymentSchema = new mongoose.schema({}, { timestamps: true })

const Payment = mongoose.models.Payment || mongoose.model("Payment", paymentSchema);

export default Payment;