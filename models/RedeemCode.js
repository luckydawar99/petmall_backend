import mongoose from "mongoose";

const redeemCodeSchema = new mongoose.Schema({
  code: { type: String, unique: true, required: true },
  discount: { type: Number, default: 0 },
  isUsed: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
  expiresAt: { type: Date }
});

export const RedeemCode = mongoose.model("RedeemCode", redeemCodeSchema);
