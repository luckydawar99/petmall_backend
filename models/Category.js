import mongoose from "mongoose";

const CategorySchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  mainCategoryMeta: [
    {
      mainCategory: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'MainCategories',
        required: true,
      },
      categoryImageVariant: {
        type: String,
        required: true,
      }
    }
  ],
  subcategories: [{ type: mongoose.Schema.Types.ObjectId, ref: 'SubCategories' }],
  status: { type: Boolean, default: true },
  orderIndex: { type: Number, default: 0 },
}, { timestamps: true });

// ✅ Add compound index
CategorySchema.index(
  { name: 1, "mainCategoryMeta.mainCategory": 1 },
  { unique: true }
);

const Category = mongoose.model('Category', CategorySchema);
export default Category;
