import mongoose from "mongoose";

const mainCategorySchema = new mongoose.Schema({
    name: { type: String, required: true, unique: true },
    mainCategoryImage: {
        type: String, // Store image filename or URL (e.g., /uploads/categories/img.jpg)
        default: null
    },
    status: { type: Boolean, default: true },
    orderIndex: { type: Number, default: 0 },
},
    {
        timestamps: true
    }
);

export default mongoose.model('MainCategories', mainCategorySchema);
