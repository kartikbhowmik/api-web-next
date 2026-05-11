import mongoose from "mongoose";

const StorageSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  key: { 
    type: String, 
    required: true, 
    unique: true // S3 Object Key (the unique path)
  },
  size: {
    type: Number, // Stored in bytes
    required: true
  },
  type: {
    type: String, // e.g., 'image/jpeg'
    required: true
  },
  category: {
    type: String,
    required: true,
    enum: ['contact-form', 'thumbnail', 'user_dp', 'notes'], // Example categories
    default: 'other',
    index: true,
  }
}, { timestamps: true });

const Storage = mongoose.models.Storage || mongoose.model("Storage", StorageSchema);

export default Storage;