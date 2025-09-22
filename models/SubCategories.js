import mongoose from "mongoose";

const subCategorySchema = new mongoose.Schema({
  name: {
    type: String,
    required: true, // ✅ no unique constraint
  },
  mainCategory: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'MainCategories',
      required: true,
    }
  ],
  category: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Category',
    required: true,
  },
  subCategory: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'SubCategories',
  },

  status: {
    type: Boolean,
    default: true,
  },
  orderIndex: {
    type: Number,
    default: 0,
  },
}, {
  timestamps: true,
});

// ✅ Create composite index: unique subcategory name per mainCategory
subCategorySchema.index({ name: 1, mainCategory: 1 }, { unique: true });

export default mongoose.model("SubCategory", subCategorySchema);
