import mongoose from "mongoose";

const couponSchema = new mongoose.Schema({
  code: {
    type: String,
    unique: true,
    required: true, 
  },
  title: {
    type: String,
    required: true, 
  },
  description: {
    type: String,
  },
  discountType: {
    type: String,
    enum: ["percentage", "fixed"],
    required: true,
  },
  discountValue: {
    type: Number,
    required: true, 
  },
  maxUsage: {
    type: Number,
    default: 1,
  },
  usedCount: {
    type: Number,
    default: 0, 
  },
  usersUsed: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User", 
    }
  ],
  isActive: {
    type: Boolean,
    default: true,
  },
  startDate: {
    type: Date,
    default: Date.now,
  },
  expiresAt: {
    type: Date,
    required: true,
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Admin", 
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

export const Coupon = mongoose.model("Coupon", couponSchema);
