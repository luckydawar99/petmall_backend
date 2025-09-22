import mongoose from "mongoose";

const addStoreSchema = new mongoose.Schema(
  {
    storeName: { type: String, required: true },
    storeAddress: { type: String, required: true },
    storeOwner: { type: String, required: true },
    storeEmail: { type: String, unique: true, required: true },
    registrationNumber: { type: String, required: true, unique: true },

    // userId: {
    //   type: mongoose.Schema.Types.ObjectId,
    //   ref: 'Partner',
    //   required: true
    // },
  vendorId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Vendor",
          required: true,
        },
    isVerified: { type: Boolean, default: false },

    storeProfileImage: {
      type: String,
    },

    contactNumber: { type: String, required: true, unique: true },

    storeImages: {
      type: [String],
      required: true
    },

    timings: {
      start: { type: String },
      end: { type: String }
    },
 reviews: [
      {
        userId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'User', // Or 'Customer', 'Partner', etc.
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
    consultationFee: {
      type: Number
    },
 averageRating: { type: Number, default: 0 },
    numReviews: { type: Number, default: 0 },
    documents: {
      type: [String],
      default: []
    },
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
    wishlist: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
      }
    ]
  },
  { timestamps: true }
);

addStoreSchema.index({ location: "2dsphere" });

const AddStore = mongoose.model("AddStore", addStoreSchema);

export default AddStore;
