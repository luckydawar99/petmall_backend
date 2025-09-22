import mongoose from "mongoose";

const productSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Partner',
      required: true
    },
    vendorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Vendor",
      required: true,
    },
    storeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "AddStore",
      required: true
    },

    productName: {
      type: String,
      required: true,
      trim: true
    },
    slug: {
      type: String,
      unique: true,
      lowercase: true,
      trim: true
    },
    sku: {
      type: String,
      unique: true
    },
    description: {
      type: String,
      trim: true
    },
    mainCategory: {
      id: { type: mongoose.Schema.Types.ObjectId, ref: 'MainCategories', required: true },
      name: { type: String, required: true }
    },

    category: {
      id: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true },
      name: { type: String, required: true }
    },



    subCategory: {
      id: { type: mongoose.Schema.Types.ObjectId, 
        ref: 'SubCategory', required: true },
      name: { type: String, required: true }
    },

    brand: {
      id: { type: mongoose.Schema.Types.ObjectId, ref: 'Brand', required: true },
      name: { type: String, required: true }
    },
    unit: {
      id: { type: mongoose.Schema.Types.ObjectId, ref: 'Unit', required: true },
      name: { type: String, required: true }
    },
    breedType: { type: String, required: true },
    lifeStage: { type: String, required: true },
    material: { type: String },
    ingredients: { type: String },
    nutritionalInfo: { type: String },
    barcodeSymbology: {
      primary: {
        type: String,
        enum: ['Code 128', 'Code 39', 'UPC-A', 'UPC-E', 'EAN-8', 'EAN-13']
      },
      secondary: {
        type: String,
        enum: ['Code 128', 'Code 39', 'UPC-A', 'UPC-E', 'EAN-8', 'EAN-13']
      }
    },
    reviews: [
      {
        userId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'User',
          required: true
        },
        rating: {
          type: Number,
          required: true,
          min: 1,
          max: 5
        },
        comment: {
          type: String,
          trim: true
        },
        createdAt: {
          type: Date,
          default: Date.now
        }
      }
    ],

    location: {
      type: {
        type: String,
        enum: ["Point"],
        default: "Point"
      },
      coordinates: {
        type: [Number],
        required: true
      }
    },

    stock: {
      quantity: { type: Number, default: 0 },
      minimumStock: { type: Number, default: 0 },
      alertQuantity: { type: Number, default: 0 }
    },
    shippingInfo: {
      length: { type: String, default: '' },
      breadth: { type: String, default: '' },
      height: { type: String, default: '' },
      weight: { type: Number, default: 0 },
      isReturnable: { type: Boolean, default: false },
      isReplaceable: { type: Boolean, default: false }
    },
    pricing: {
      purchasePrice: Number,
      sellingPrice: {
        type: Number,
        required: true
      },
      taxType: {
        type: String,
      },
      tax: {
        type: String,
      },
      discountType: {
        type: String,
      },
      discountValue: Number
    },
    productType: {
      type: String,
      enum: ['single', 'variable'],
      default: 'single'
    },
    variants: [
      {
        attribute: String,
        value: String,
        variantSKU: { type: String, required: true },
        variantPurchasePrice: { type: Number, default: 0 },
        variantPrice: { type: Number, default: 0 },
        variantDiscountValue: { type: Number, default: 0 },
        variantQuantity: { type: Number, default: 0 },
        variantMinimumStock: { type: Number, default: 0 },
        variantAlertQuantity: { type: Number, default: 0 },
        variantSoldCount: { type: Number, default: 0 },
        variantBarcode: { type: String },
        images: [String]
      }
    ],

    productImages: [String],
    warranty: {
      type: String,
      enum: ['replacement', 'on_site', 'accidental_protection']
    },
    manufacturer: {
      name: String,
      date: Date
    },
    dates: {
      manufactured: Date,
      expiry: Date
    },
    isFeatured: {
      type: Boolean,
      default: false
    },
    isHotSelling: {
      type: Boolean,
      default: false
    },

    totalSold: {
      type: Number,
      default: 0,
    },

    // ⭐⭐ New fields for rating summary
    averageRating: { type: Number, default: 0 },
    numReviews: { type: Number, default: 0 },

    isUnique: {
      type: Boolean,
      default: false
    },
    status: {
      type: String,
      enum: ['active', 'inactive', 'out_of_stock'],
      default: 'active'
    }
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
  }
);

// ✅ Pre-save hook to auto-generate slug and SKU
productSchema.pre('save', function (next) {
  if (!this.slug && this.productName) {
    this.slug = this.productName
      .toLowerCase()
      .replace(/\s+/g, '-')
      .replace(/[^\w-]+/g, '');
  }

  if (!this.sku) {
    const randomPart = Math.random().toString(36).substring(2, 8).toUpperCase();
    const datePart = Date.now().toString().slice(-6);
    this.sku = `SKU-${datePart}-${randomPart}`;
  }

  next();
});

// ✅ Optional: Add index for faster search
productSchema.index({ slug: 1 });
productSchema.index({ location: "2dsphere" });
productSchema.index({ productName: 'text' });

export default mongoose.model("Product", productSchema);



// import mongoose from "mongoose";

// const productSchema = new mongoose.Schema(
//   {
//     userId: {
//       type: mongoose.Schema.Types.ObjectId,
//       ref: 'Partner',
//       required: true
//     },
//     vendorId: {
//       type: mongoose.Schema.Types.ObjectId,
//       ref: "Vendor",
//       required: true,
//     },
//     storeId: {
//       type: mongoose.Schema.Types.ObjectId,
//       ref: "AddStore",
//       required: true
//     },

//     productName: {
//       type: String,
//       required: true,
//       trim: true
//     },
//     slug: {
//       type: String,
//       unique: true,
//       lowercase: true,
//       trim: true
//     },
//     sku: {
//       type: String,
//       unique: true
//     },
//     description: {
//       type: String,
//       trim: true
//     },
//     mainCategory: {
//       id: { type: mongoose.Schema.Types.ObjectId, ref: 'MainCategories', required: true },
//       name: { type: String, required: true }
//     },

//     category: {
//       id: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true },
//       name: { type: String, required: true }
//     },

//     subCategory: {
//       id: { type: mongoose.Schema.Types.ObjectId, ref: 'SubCategory', required: true },
//       name: { type: String, required: true }
//     },

//     brand: {
//       id: { type: mongoose.Schema.Types.ObjectId, ref: 'Brand', required: true },
//       name: { type: String, required: true }
//     },
//     unit: {
//       id: { type: mongoose.Schema.Types.ObjectId, ref: 'Unit', required: true },
//       name: { type: String, required: true }
//     },
//     breedType: { type: String, required: true },
//     lifeStage: { type: String, required: true },
//     material: { type: String },
//     ingredients: { type: String },
//     nutritionalInfo: { type: String },
//     barcodeSymbology: {
//       primary: {
//         type: String,
//         enum: ['Code 128', 'Code 39', 'UPC-A', 'UPC-E', 'EAN-8', 'EAN-13']
//       },
//       secondary: {
//         type: String,
//         enum: ['Code 128', 'Code 39', 'UPC-A', 'UPC-E', 'EAN-8', 'EAN-13']
//       }
//     },
//     reviews: [
//       {
//         userId: {
//           type: mongoose.Schema.Types.ObjectId,
//           ref: 'User', // Or 'Customer', 'Partner', etc.
//           required: true
//         },
//         rating: {
//           type: Number,
//           required: true,
//           min: 1,
//           max: 5
//         },
//         comment: {
//           type: String,
//           trim: true
//         },
//         createdAt: {
//           type: Date,
//           default: Date.now
//         }
//       }
//     ],

//     location: {
//       type: {
//         type: String,
//         enum: ["Point"],
//         default: "Point"
//       },
//       coordinates: {
//         type: [Number],
//         required: true
//       }
//     },

//     stock: {
//       quantity: { type: Number, default: 0 },
//       minimumStock: { type: Number, default: 0 },
//       alertQuantity: { type: Number, default: 0 }
//     },
//     shippingInfo: {
//       length: { type: String, default: '' },
//       breadth: { type: String, default: '' },
//       height: { type: String, default: '' },
//       weight: { type: Number, default: 0 },
//       isReturnable: { type: Boolean, default: false },
//       isReplaceable: { type: Boolean, default: false }
//     },
//     pricing: {
//       purchasePrice: Number,
//       sellingPrice: {
//         type: Number,
//         required: true
//       },
//       taxType: {
//         type: String,
//         // enum: ['exclusive', 'inclusive']
//       },
//       tax: {
//         type: String,
//         // enum: ['igst_8', 'gst_5', 'sgst_4', 'cgst_16', 'gst_18']
//       },
//       discountType: {
//         type: String,
//         // enum: ['percentage', 'fixed']
//       },
//       discountValue: Number
//     },
//     productType: {
//       type: String,
//       enum: ['single', 'variable'],
//       default: 'single'
//     },
//     variants: [
//       {
//         attribute: String,
//         value: String,
//         variantSKU: { type: String, required: true },
//         variantPurchasePrice: { type: Number, default: 0 }, // Cost
//         variantPrice: { type: Number, default: 0 },         // Selling Price
//         variantDiscountValue: { type: Number, default: 0 },
//         variantQuantity: { type: Number, default: 0 },
//         variantMinimumStock: { type: Number, default: 0 },
//         variantAlertQuantity: { type: Number, default: 0 },
//         variantSoldCount: { type: Number, default: 0 },
//         variantBarcode: { type: String },
//         images: [String]
//       }
//     ],

//     productImages: [String],
//     warranty: {
//       type: String,
//       enum: ['replacement', 'on_site', 'accidental_protection']
//     },
//     manufacturer: {
//       name: String,
//       date: Date
//     },
//     dates: {
//       manufactured: Date,
//       expiry: Date
//     },
//     isFeatured: {
//       type: Boolean,
//       default: false
//     },
//     isHotSelling: {                  // ✅ NEW FIELD
//       type: Boolean,
//       default: false
//     },

//     totalSold: {
//       type: Number,
//       default: 0,
//     },
//     isUnique: {
//       type: Boolean,
//       default: false
//     },
//     status: {
//       type: String,
//       enum: ['active', 'inactive', 'out_of_stock'],
//       default: 'active'
//     }
//   },
//   {
//     timestamps: true,
//     toJSON: { virtuals: true },
//     toObject: { virtuals: true }
//   }
// );

// // ✅ Pre-save hook to auto-generate slug and SKU
// productSchema.pre('save', function (next) {
//   if (!this.slug && this.productName) {
//     this.slug = this.productName
//       .toLowerCase()
//       .replace(/\s+/g, '-')
//       .replace(/[^\w-]+/g, '');
//   }

//   if (!this.sku) {
//     const randomPart = Math.random().toString(36).substring(2, 8).toUpperCase();
//     const datePart = Date.now().toString().slice(-6);
//     this.sku = `SKU-${datePart}-${randomPart}`;
//   }

//   next();
// });

// // ✅ Optional: Add index for faster search
// productSchema.index({ slug: 1 });
// productSchema.index({ location: "2dsphere" });

// productSchema.index({ productName: 'text' });

// export default mongoose.model("Product", productSchema);;
