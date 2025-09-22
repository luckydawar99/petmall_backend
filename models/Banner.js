import mongoose from "mongoose";

const bannerSchema = new mongoose.Schema({
  title: { type: String, trim: true },
  bannerImage: { type: String, required: true }, // image URL or path
  link: { type: String }, // optional: for redirect
  page: {
    type: String,
    enum: ['Home', 'Product', 'Category', 'Custom'],
    default: 'Home'
  },
  position: { type: String, default: 'top' }, // top, middle, footer, etc.
  isActive: { type: Boolean, default: true },
  orderIndex: { type: Number, default: 0 },
}, {
  timestamps: true,
});

export default mongoose.model("Banner", bannerSchema);

