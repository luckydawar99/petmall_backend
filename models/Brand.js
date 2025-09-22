import mongoose from "mongoose";

const brandSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true },
  brandImage: { type: String },
  status: { type: Boolean, default: true },
   orderIndex: { type: Number, default: 0 },
}, { timestamps: true });

export default mongoose.model("Brand", brandSchema);
