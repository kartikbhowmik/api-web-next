import mongoose from "mongoose";

const contactFormSchema = mongoose.Schema(
  {
    fullname: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      index: true
    },
    subject: { type: String, trim: true },
    file: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Storage",
    },
    message: { type: String, required: true },
  },
  { timestamps: true },
);

const ContactForm =
  mongoose.models.ContactForm ||
  mongoose.model("ContactForm", contactFormSchema);

export default ContactForm;
