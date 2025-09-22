import Product from "../models/Product.js";
import AddStore from "../models/AddStore.js";
import Category from "../models/Category.js";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import bcrypt from "bcryptjs";
import Vendor from "../models/vendor.js";
import jwt from "jsonwebtoken";
import Order from "../models/Order.js";
import generateToken from "../utils/generateToken.js";
import Partner from "../models/Partner.js";
import SubCategories from "../models/SubCategories.js";
import Brand from "../models/Brand.js";
import Unit from "../models/Unit.js";
import Variant from "../models/VariantSchema.js";
import { generateUniqueSKU } from "../utils/generateSKU.js";
import MainCategories from "../models/MainCategories.js";
import mongoose from "mongoose";
// Get __dirname in ES module context (if using type: "module")
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const JWT_SECRET = process.env.JWT_SECRET || "your_jwt_secret";

export const registerVendor = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // Required fields check
    if (!name || !email || !password) {
      return res.status(400).json({
        message: "All fields (name, email, password) are required",
      });
    }

    // Check existing vendor
    const existingVendor = await Vendor.findOne({ email });
    if (existingVendor) {
      return res.status(400).json({ message: "Vendor already exists" });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create new vendor
    const newVendor = new Vendor({
      name,
      email,
      password: hashedPassword,
      isApproved: false, // 🔑 default rakho (admin approve karega)
    });

    await newVendor.save();

    return res.status(201).json({
      message: "Vendor registered successfully, waiting for admin approval",
      vendor: newVendor,
    });
  } catch (error) {
    console.error("Register Vendor Error:", error);
    return res
      .status(500)
      .json({ message: "Server Error", error: error.message });
  }
};

export const vendorLogin = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Input validation
    if (!email || !password) {
      return res
        .status(400)
        .json({ message: "email and password are required" });
    }

    // Find vendor
    const vendor = await Vendor.findOne({ email });
    if (!vendor) {
      return res.status(404).json({ message: "Vendor not found" });
    }

    // ✅ Check if blocked
    if (vendor.isBlocked) {
      return res.status(403).json({
        message:
          "Your account has been blocked by admin. Please contact support.",
      });
    }

    // ✅ Check approval
    if (!vendor.isApproved) {
      return res.status(403).json({
        message: "Account not approved by admin yet",
      });
    }

    // ✅ Password check
    const isMatch = await bcrypt.compare(password, vendor.password);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    // ✅ Generate JWT token
    const token = jwt.sign(
      { id: vendor._id, email: vendor.email },
      process.env.JWT_SECRET,
      { expiresIn: "1y" }
    );

    // ✅ Success response
    return res.status(200).json({
      message: "Login successful",
      token,
      vendor: {
        id: vendor._id,
        name: vendor.name,
        email: vendor.email,
        isApproved: vendor.isApproved,
        isBlocked: vendor.isBlocked,
      },
    });
  } catch (error) {
    console.error("Vendor Login Error:", error);
    return res
      .status(500)
      .json({ message: "Server Error", error: error.message });
  }
};

export const getVendors = async (req, res) => {
  try {
    const { status, isApproved, search, page = 1, limit = 10 } = req.query;

    // Query object
    let query = {};

    if (status) {
      query.status = status;
    }
    if (typeof isApproved !== "undefined") {
      query.isApproved = isApproved === "true"; // string to boolean
    }
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
      ];
    }

    // Pagination values
    const pageNumber = parseInt(page, 10) || 1;
    const pageSize = parseInt(limit, 10) || 10;
    const skip = (pageNumber - 1) * pageSize;

    // Total count for pagination
    const totalVendors = await Vendor.countDocuments(query);

    // Fetch vendors with pagination
    const vendors = await Vendor.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(pageSize);

    return res.status(200).json({
      message: "Vendors fetched successfully",
      currentPage: pageNumber,
      totalPages: Math.ceil(totalVendors / pageSize),
      totalVendors,
      vendors,
    });
  } catch (error) {
    console.error("Get Vendors Error:", error);
    return res
      .status(500)
      .json({ message: "Server Error", error: error.message });
  }
};

export const updateVendorApproval = async (req, res) => {
  try {
    const { id } = req.params;
    const { isApproved } = req.body; // true/false

    if (typeof isApproved !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "isApproved must be true or false",
      });
    }

    const vendor = await Vendor.findByIdAndUpdate(
      id,
      { isApproved },
      { new: true, runValidators: true }
    ).select("-password");

    if (!vendor) {
      return res.status(404).json({
        success: false,
        message: "Vendor not found",
      });
    }

    res.status(200).json({
      success: true,
      message: `Vendor approval updated to ${isApproved}`,
      vendor,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
};

export const toggleBlockVendor = async (req, res) => {
  try {
    const { id } = req.params; // ✅ route se id le rahe hain
    const { isBlocked } = req.body; // true = block, false = unblock

    const vendor = await Vendor.findByIdAndUpdate(
      id,
      { isBlocked },
      { new: true }
    );

    if (!vendor) {
      return res
        .status(404)
        .json({ success: false, message: "Vendor not found" });
    }

    res.status(200).json({
      success: true,
      message: `Vendor has been ${
        isBlocked ? "blocked" : "unblocked"
      } successfully`,
      vendor,
    });
  } catch (error) {
    res
      .status(500)
      .json({ success: false, message: "Server Error", error: error.message });
  }
};

// add product
export const addProduct = async (req, res) => {
  try {
    const userId = req.user?.id || req.user?._id;
    const vendorId = req.body.vendorId || req.user?.vendorId;
    const storeId = req.body.storeId; // 👈 naya field frontend se bhejna hoga

    if (!vendorId) {
      return res.status(400).json({ error: "vendorId is required" });
    }
    if (!storeId) {
      return res.status(400).json({ error: "storeId is required" });
    }
    if (!req.body.latitude || !req.body.longitude) {
      return res.status(400).json({ error: "Latitude & Longitude required" });
    }

    // ✅ Check store exists
    const storeExists = await AddStore.findById(storeId);
    if (!storeExists) {
      return res.status(404).json({ error: "Store not found" });
    }

    // ✅ Parse variants
    const parsedVariants =
      typeof req.body.productVariants === "string"
        ? JSON.parse(req.body.productVariants)
        : req.body.productVariants;

    // ✅ Handle product images
    const productImages = (req.files?.productImages || []).map((file) =>
      file.path.replace(/\\/g, "/")
    );

    // ✅ Check slug / SKU duplicates
    if (req.body.slug && (await Product.findOne({ slug: req.body.slug }))) {
      return res.status(400).json({ error: "Slug already exists" });
    }
    if (req.body.sku && (await Product.findOne({ sku: req.body.sku }))) {
      return res.status(400).json({ error: "SKU already exists" });
    }

    // ✅ Variants
    let variants = [];
    if (req.body.productType === "variable" && Array.isArray(parsedVariants)) {
      for (const variant of parsedVariants) {
        if (variant.variantSKU) {
          const exists = await Product.findOne({
            "variants.variantSKU": variant.variantSKU,
          });
          if (exists) {
            return res
              .status(400)
              .json({
                error: `Variant SKU '${variant.variantSKU}' already exists`,
              });
          }
        }
      }

      variants = parsedVariants.map((variant) => ({
        attribute: variant.attribute,
        value: variant.value,
        variantSKU: variant.variantSKU,
        variantPurchasePrice: Number(variant.variantPurchasePrice || 0),
        variantPrice: Number(variant.variantPrice || 0),
        variantDiscountValue: Number(variant.variantDiscountValue || 0),
        variantQuantity: Number(variant.variantQuantity || 0),
        variantMinimumStock: Number(variant.variantMinimumStock || 0),
        variantAlertQuantity: Number(variant.variantAlertQuantity || 0),
        variantBarcode: variant.variantBarcode || "",
        images: (variant.images || []).map((path) => path.replace(/\\/g, "/")),
      }));
    }

    // ✅ Create Product
    const newProduct = new Product({
      userId,
      vendorId,
      storeId, // 👈 ab product store se link hoga
      productName: req.body.productName,
      slug: req.body.slug,
      sku: req.body.sku,
      description: req.body.description,
      mainCategory: {
        id: req.body.mainCategory?.id,
        name: req.body.mainCategory?.name,
      },
      category: { id: req.body.category?.id, name: req.body.category?.name },
      subCategory: {
        id: req.body.subCategory?.id,
        name: req.body.subCategory?.name,
      },
      brand: { id: req.body.brand?.id, name: req.body.brand?.name },
      unit: { id: req.body.unit?.id, name: req.body.unit?.name },
      breedType: req.body.breedType,
      lifeStage: req.body.lifeStage,
      material: req.body.material,
      ingredients: req.body.ingredients,
      nutritionalInfo: req.body.nutritionalInfo,
      barcodeSymbology: {
        primary: req.body.barcodeSymbology1,
        secondary: req.body.barcodeSymbology2,
      },
      stock: {
        quantity:
          req.body.productType === "single"
            ? Number(req.body.quantity || 0)
            : 0,
        minimumStock: Number(req.body.minimumStock || 0),
        alertQuantity: Number(req.body.alertQuantity || 0),
      },
      pricing: {
        purchasePrice: Number(req.body.purchasePrice || 0),
        sellingPrice: Number(req.body.sellingPrice || 0),
        taxType: req.body.taxType || "",
        tax: req.body.tax || "",
        discountType: req.body.discountType || "",
        discountValue: Number(req.body.discountValue || 0),
      },
      productType: req.body.productType,
      variants,
      productImages,
      warranty: req.body.warranty,
      manufacturer: {
        name: req.body.manufacturer || "",
        date: req.body.manufacturedDate || null,
      },
      dates: {
        manufactured: req.body.manufacturedDate || null,
        expiry: req.body.expiryDate || null,
      },
      shippingInfo: {
        length: req.body.length || "",
        breadth: req.body.breadth || "",
        height: req.body.height || "",
        weight: req.body.weight || 0,
        isReturnable:
          req.body.isReturnable === "true" || req.body.isReturnable === true,
        isReplaceable:
          req.body.isReplaceable === "true" || req.body.isReplaceable === true,
      },
      isFeatured:
        req.body.isFeatured === "true" || req.body.isFeatured === true,
      isUnique: req.body.isUnique === "true" || req.body.isUnique === true,
      status: req.body.status || "active",
      location: {
        type: "Point",
        coordinates: [
          parseFloat(req.body.longitude),
          parseFloat(req.body.latitude),
        ],
      },
    });

    await newProduct.save();

    res.status(201).json({
      success: true,
      message: "Product added successfully to store",
      product: newProduct,
    });
  } catch (error) {
    console.error("Error adding product:", error);
    if (error.code === 11000) {
      return res.status(400).json({ error: "Duplicate SKU or slug" });
    }
    res.status(500).json({ error: "Failed to add product" });
  }
};



// SKU generator
export const getSKU = async (req, res) => {
  try {
    const sku = await generateUniqueSKU();
    res.status(200).json({ sku });
  } catch (error) {
    console.error("Failed to generate SKU:", error);
    res.status(500).json({ error: "Could not generate SKU" });
  }
};

// update product
export const updateProduct = async (req, res) => {
  try {
    const userId = req.user?.id || req.user?._id;
    const productId = req.params.id;
    const vendorId = req.body.vendorId || req.user?.vendorId;
    const storeId = req.body.storeId; // 👈 new

    const {
      productName,
      slug,
      sku,
      category,
      subCategory,
      brand,
      unit,
      barcodeSymbology1,
      barcodeSymbology2,
      minimumStock,
      alertQuantity,
      quantity,
      purchasePrice,
      sellingPrice,
      productType,
      taxType,
      tax,
      discountType,
      discountValue,
      warranty,
      manufacturer,
      manufacturedDate,
      expiryDate,
      description,
      productVariants,
      existingImages,
      latitude,
      longitude,
    } = req.body;

    // ✅ Basic validation
    if (!productName || !sellingPrice || !category) {
      return res.status(400).json({ error: "Required fields missing" });
    }
    if (!vendorId) {
      return res.status(400).json({ error: "vendorId is required" });
    }
    if (!storeId) {
      return res.status(400).json({ error: "storeId is required" });
    }

    // ✅ Check if store exists
    const storeExists = await AddStore.findById(storeId);
    if (!storeExists) {
      return res.status(404).json({ error: "Store not found" });
    }

    // ✅ Handle images
    const newImages = (req.files?.productImages || []).map((file) =>
      file.path.replace(/\\/g, "/")
    );

    let updatedImages = [];
    if (existingImages) {
      if (typeof existingImages === "string") {
        updatedImages = [existingImages];
      } else if (Array.isArray(existingImages)) {
        updatedImages = existingImages;
      }
    }
    updatedImages = [...updatedImages, ...newImages];

    // ✅ Slug & SKU validation
    const finalSlug =
      slug ||
      productName
        .trim()
        .toLowerCase()
        .replace(/\s+/g, "-")
        .replace(/[^\w-]/g, "");
    const finalSku = sku;

    const slugExists = await Product.findOne({
      slug: finalSlug,
      _id: { $ne: productId },
    });
    if (slugExists) {
      return res.status(400).json({ error: "Slug already exists" });
    }

    const skuExists = await Product.findOne({
      sku: finalSku,
      _id: { $ne: productId },
    });
    if (skuExists) {
      return res.status(400).json({ error: "SKU already exists" });
    }

    // ✅ Variants
    let variants = [];
    if (productType === "variable" && Array.isArray(productVariants)) {
      for (let variant of productVariants) {
        if (variant.sku) {
          const duplicateVariant = await Product.findOne({
            _id: { $ne: productId },
            "variants.sku": variant.sku,
          });
          if (duplicateVariant) {
            return res
              .status(400)
              .json({ error: `Variant SKU '${variant.sku}' already exists` });
          }
        }
      }

      variants = productVariants.map((variant) => ({
        attribute: variant.attribute,
        value: variant.value,
        sku: variant.sku,
        quantity: Number(variant.quantity || 0),
        price: Number(variant.price || 0),
        images: variant.images || [],
      }));
    }

    // ✅ Update query
    const updatedProduct = await Product.findOneAndUpdate(
      { _id: productId, userId, vendorId, storeId }, // 👈 storeId included
      {
        userId,
        vendorId,
        storeId,
        productName,
        slug: finalSlug,
        sku: finalSku,
        category,
        subCategory,
        brand,
        unit,
        barcodeSymbology: {
          primary: barcodeSymbology1,
          secondary: barcodeSymbology2,
        },
        stock: {
          quantity: productType === "single" ? Number(quantity || 0) : 0,
          minimumStock: Number(minimumStock || 0),
          alertQuantity: Number(alertQuantity || 0),
        },
        pricing: {
          purchasePrice: Number(purchasePrice || 0),
          sellingPrice: Number(sellingPrice || 0),
          taxType,
          tax,
          discountType,
          discountValue: Number(discountValue || 0),
        },
        productType,
        variants,
        productImages: updatedImages,
        warranty,
        manufacturer: {
          name: manufacturer?.name || "",
          date: manufacturer?.date || null,
        },
        dates: {
          manufactured: manufacturedDate || null,
          expiry: expiryDate || null,
        },
        description: description || "",
        location:
          latitude && longitude
            ? {
                type: "Point",
                coordinates: [parseFloat(longitude), parseFloat(latitude)],
              }
            : undefined,
      },
      { new: true }
    );

    if (!updatedProduct) {
      return res
        .status(404)
        .json({ error: "Product not found or unauthorized" });
    }
    res.status(200).json({
      success: true,
      message: "Product updated successfully",
      product: updatedProduct,
    });
  } catch (error) {
    console.error("Error updating product:", error);
    res.status(500).json({ error: "Failed to update product" });
  }
};


export const updateProductStatus = async (req, res) => {
  try {
    const productId = req.params.id;
    const { status } = req.body;

    // Optional: Validate status value
    if (!["active", "inactive"].includes(status)) {
      return res.status(400).json({ message: "Invalid status value" });
    }

    const updatedProduct = await Product.findByIdAndUpdate(
      productId,
      { status },
      { new: true }
    );

    if (!updatedProduct) {
      return res.status(404).json({ message: "Product not found" });
    }

    res.status(200).json({
      message: `Product status updated to ${status}`,
      product: updatedProduct,
    });
  } catch (error) {
    console.error("Error updating product status:", error);
    res.status(500).json({ message: "Failed to update product status" });
  }
};

export const getCategories = async (req, res) => {
  try {
    const categories = await Category.find()
      .populate("mainCategory", "name -_id") // include only 'name', exclude '_id'
      .sort({ orderIndex: 1 }) // sort by orderIndex, not name
      .lean();

    res.status(200).json({ categories });
  } catch (err) {
    console.error("Error fetching categories:", err);
    res.status(500).json({ error: "Server error" });
  }
};

export const getSubCategoriesByCategory = async (req, res) => {
  try {
    const { categoryId } = req.params;

    if (!categoryId.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({ error: "Invalid category ID" });
    }

    const subCategories = await SubCategories.find({
      category: categoryId,
      status: "true",
    });

    res.status(200).json(subCategories);
  } catch (error) {
    console.error("Error fetching subcategories:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

export const getAllMainCategories = async (req, res) => {
  try {
    const mainCategories = await MainCategories.find()
      .sort({ orderIndex: 1 })
      .lean();

    const enrichedCategories = await Promise.all(
      mainCategories.map(async (mainCat) => {
        // 🔁 Find categories where any mainCategoryMeta.mainCategory matches current mainCat._id
        const categories = await Category.find({
          "mainCategoryMeta.mainCategory": mainCat._id,
        })
          .sort({ orderIndex: 1 })
          .lean();

        // 🔁 Get subcategories for each category
        const categoriesWithSub = await Promise.all(
          categories.map(async (cat) => {
            const subcategories = await SubCategories.find({
              category: cat._id,
            })
              .sort({ orderIndex: 1 })
              .lean();
            return { ...cat, subcategories };
          })
        );

        return { ...mainCat, categories: categoriesWithSub };
      })
    );

    res.status(200).json(enrichedCategories);
  } catch (error) {
    console.error("Error fetching main categories:", error);
    res.status(500).json({ message: error.message });
  }
};

export const getAllBrands = async (req, res) => {
  try {
    const brands = await Brand.find()
      .sort({ orderIndex: 1, createdAt: -1 }) // Prefer `orderIndex` if available
      .lean();

    res.status(200).json({
      success: true,
      count: brands.length,
      brands,
    });
  } catch (err) {
    console.error("Error fetching brands:", err);
    res.status(500).json({ success: false, error: "Failed to fetch brands" });
  }
};

export const getUnits = async (req, res) => {
  try {
    const units = await Unit.find()
      .sort({ orderIndex: 1, createdAt: -1 }) // Prioritize orderIndex if used
      .lean();

    res.status(200).json({
      success: true,
      count: units.length,
      units,
    });
  } catch (err) {
    console.error("Error fetching units:", err);
    res.status(500).json({
      success: false,
      message: "Failed to fetch units",
      error: err.message,
    });
  }
};

export const getVariant = async (req, res) => {
  try {
    const { search, status } = req.query;
    const query = {};

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: "i" } },
        { values: { $regex: search, $options: "i" } },
      ];
    }

    if (status && status !== "all") {
      query.status = status;
    }

    const variants = await Variant.find(query).sort({ createdAt: -1 });
    res.json(variants);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const getVendorProducts = async (req, res) => {
  try {
    const userId = req.user?.id || req.user?._id;

    console.log("userId in getVendorProducts:", userId);

    if (!userId) {
      return res.status(401).json({ error: "Unauthorized: user ID not found" });
    }

    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const search = req.query.search || "";

    const query = {
      userId,
      ...(search && {
        productName: { $regex: search, $options: "i" },
      }),
    };

    const totalCount = await Product.countDocuments(query);
    const totalPages = Math.ceil(totalCount / limit);

    const products = await Product.find(query)
      .sort({ createdAt: -1 }) // ✅ Latest first
      .skip((page - 1) * limit)
      .limit(limit);

    res.status(200).json({
      products,
      totalPages,
      currentPage: page,
      totalCount,
    });
  } catch (error) {
    console.error("Error fetching vendor products:", error);
    res.status(500).json({ error: "Failed to fetch vendor products" });
  }
};

export const deleteVendorProduct = async (req, res) => {
  try {
    const productId = req.params.id;
    const userId = req.user?.id || req.user?._id;

    const product = await Product.findOne({ _id: productId, userId });

    if (!product) {
      return res
        .status(404)
        .json({ message: "Product not found or unauthorized" });
    }

    await Product.findByIdAndDelete(productId);
    res.status(200).json({ message: "Product deleted successfully" });
  } catch (error) {
    console.error("Error deleting product:", error);
    res.status(500).json({ message: "Failed to delete product" });
  }
};

export const bulkDeleteVendorProducts = async (req, res) => {
  try {
    const userId = req.user?.id || req.user?._id;
    const { productIds } = req.body;

    if (!Array.isArray(productIds) || productIds.length === 0) {
      return res.status(400).json({ message: "No product IDs provided" });
    }

    const result = await Product.deleteMany({
      _id: { $in: productIds },
      userId,
    });

    res.status(200).json({
      message: `${result.deletedCount} product(s) deleted successfully`,
    });
  } catch (error) {
    console.error("Error bulk deleting products:", error);
    res.status(500).json({ message: "Failed to delete products" });
  }
};

// GET /api/products/:id
export const getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id)
      .populate({
        path: "category",
        populate: {
          path: "mainCategory",
          model: "MainCategories",
        },
      })
      .populate("subCategory")
      .populate("brand")
      .populate("unit");

    if (!product) {
      return res.status(404).json({ error: "Product not found" });
    }

    // Format product images
    const formattedImages = (product.productImages || []).map((img) =>
      img.replace(/\\/g, "/")
    );

    // Format variant images
    const formattedVariants = (product.variants || []).map((variant) => ({
      attribute: variant.attribute,
      value: variant.value,
      sku: variant.sku,
      quantity: variant.quantity,
      price: variant.price,
      images: (variant.images || []).map((img) => img.replace(/\\/g, "/")),
    }));

    res.status(200).json({
      product: {
        _id: product._id,
        productName: product.productName,
        slug: product.slug,
        sku: product.sku,
        productType: product.productType,

        // Populated references
        category: product.category, // full category document
        subCategory: product.subCategory, // full subcategory document
        brand: product.brand, // full brand document
        unit: product.unit, // full unit document

        barcodeSymbology: {
          primary: product.barcodeSymbology?.primary || "",
          secondary: product.barcodeSymbology?.secondary || "",
        },
        stock: {
          quantity: product.stock?.quantity || 0,
          minimumStock: product.stock?.minimumStock || 0,
          alertQuantity: product.stock?.alertQuantity || 0,
        },
        pricing: {
          purchasePrice: product.pricing?.purchasePrice || 0,
          sellingPrice: product.pricing?.sellingPrice || 0,
          taxType: product.pricing?.taxType || "",
          tax: product.pricing?.tax || "",
          discountType: product.pricing?.discountType || "",
          discountValue: product.pricing?.discountValue || 0,
        },
        description: product.description || "",
        warranty: product.warranty || "",
        manufacturer: {
          name: product.manufacturer?.name || "",
          date: product.manufacturer?.date || null,
        },
        dates: {
          manufactured: product.dates?.manufactured || null,
          expiry: product.dates?.expiry || null,
        },
        productImages: formattedImages,
        variants: formattedVariants,
      },
    });
  } catch (err) {
    console.error("Error getting product:", err);
    res.status(500).json({ error: "Server error" });
  }
};

export const deleteProductById = async (req, res) => {
  try {
    const productId = req.body.id;
    console.log("Deleting product with ID:", productId);

    if (!productId) {
      return res.status(400).json({ error: "Product ID is required" });
    }

    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ error: "Product not found" });
    }

    // Delete images from filesystem safely
    if (product.productImages && product.productImages.length > 0) {
      for (const imagePath of product.productImages) {
        const cleanedPath = imagePath
          .replace(/^\/?public\/?/, "")
          .replace(/\\/g, "/"); // normalize
        const filePath = path.resolve(process.cwd(), cleanedPath); // removed 'public'

        try {
          if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
            console.log(`Deleted file: ${filePath}`);
          } else {
            console.warn(`File not found, skipping: ${filePath}`);
          }
        } catch (err) {
          console.warn(`Failed to delete image: ${filePath}`, err.message);
        }
      }
    }

    await Product.findByIdAndDelete(productId);

    res.status(200).json({ message: "Product deleted successfully" });
  } catch (err) {
    console.error("Delete error:", err);
    res.status(500).json({ error: "Server error while deleting product" });
  }
};
// product dispatch
export const dispatchOrder = async (req, res) => {
  try {
    const { orderId } = req.query;

    if (!orderId) {
      return res.status(400).json({ message: "Order ID is required" });
    }

    // Only update the status field
    const order = await Order.findByIdAndUpdate(
      orderId,
      { status: "Dispatched" },
      { new: true } // Return the updated document
    );

    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    res.status(200).json({
      message: "Order dispatched successfully",
      order: {
        _id: order._id,
        status: order.status, // Only return what we need
      },
    });
  } catch (err) {
    console.error("Error dispatching order:", err);
    res.status(500).json({ message: "Server Error", error: err.message });
  }
};

export const getVendorOrders = async (req, res) => {
  try {
    const { vendorId } = req.params;

    if (!vendorId || !mongoose.Types.ObjectId.isValid(vendorId)) {
      return res
        .status(400)
        .json({ success: false, message: "Valid Vendor ID required" });
    }

    // Find all orders where ANY product has this vendorId
    const orders = await Order.find({ "products.vendorId": vendorId })
      .populate(
        "products.productId",
        "productName productImages pricing brand category subCategory"
      )
      .populate("userId", "name email phone")
      .sort({ createdAt: -1 });

    if (!orders || orders.length === 0) {
      return res
        .status(404)
        .json({ success: false, message: "No orders found for this vendor" });
    }

    res.json({
      success: true,
      count: orders.length,
      orders,
    });
  } catch (err) {
    console.error("Error fetching vendor orders:", err);
    res
      .status(500)
      .json({ success: false, message: "Server Error", error: err.message });
  }
};

export const lowStockProduct = async (req, res) => {
  try {
    const { userId } = req.params;
    const { status } = req.query; // 👈 query se filter aayega

    // Get all products of this vendor
    const products = await Product.find({ userId });

    // Filter products based on stock status
    const filteredProducts = products
      .map((product) => {
        let stockStatus = null;

        // ✅ Single product
        if (product.productType === "single" && product.stock) {
          if (product.stock.quantity === 0) {
            stockStatus = "OUT_OF_STOCK";
          } else if (product.stock.quantity <= product.stock.alertQuantity) {
            stockStatus = "LOW_STOCK";
          }
        }

        // ✅ Variable product
        if (
          product.productType === "variable" &&
          product.variants?.length > 0
        ) {
          const variantStatuses = product.variants.map((variant) => {
            if (variant.variantQuantity === 0) return "OUT_OF_STOCK";
            if (variant.variantQuantity <= (variant.variantAlertQuantity || 0))
              return "LOW_STOCK";
            return null;
          });

          if (variantStatuses.includes("OUT_OF_STOCK"))
            stockStatus = "OUT_OF_STOCK";
          else if (variantStatuses.includes("LOW_STOCK"))
            stockStatus = "LOW_STOCK";
        }

        if (stockStatus) {
          return {
            ...product._doc,
            stockStatus,
          };
        }
        return null;
      })
      .filter((p) => p !== null);

    // ✅ Apply filter (if provided)
    let finalProducts = filteredProducts;
    if (status) {
      const filter = status.toUpperCase();

      if (filter === "LOW" || filter === "LOW_STOCK") {
        finalProducts = filteredProducts.filter(
          (p) => p.stockStatus === "LOW_STOCK"
        );
      } else if (filter === "OUT" || filter === "OUT_OF_STOCK") {
        finalProducts = filteredProducts.filter(
          (p) => p.stockStatus === "OUT_OF_STOCK"
        );
      } else if (filter === "ALL") {
        finalProducts = filteredProducts.filter(
          (p) =>
            p.stockStatus === "LOW_STOCK" || p.stockStatus === "OUT_OF_STOCK"
        );
      }
    }

    res.status(200).json({
      success: true,
      count: finalProducts.length,
      products: finalProducts,
    });
  } catch (error) {
    console.error("Low Stock API Error:", error);
    res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};

export const getAllReturns = async (req, res) => {
  try {
    const returns = await Order.find({
      returnStatus: { $exists: true, $ne: null },
    })
      .populate("userId", "name email")
      .populate(
        "products.productId",
        "productName pricing.sellingPrice productImages"
      ) // 👈 images included
      .sort({ createdAt: -1 });

    // ✅ Image ko safe banake bhejna (pehla image ya fallback)
    const formattedReturns = returns.map((order) => {
      return {
        _id: order._id,
        user: order.userId,
        returnReason: order.returnReason,
        returnStatus: order.returnStatus,
        products: order.products.map((p) => ({
          name: p.productId?.productName,
          price: p.productId?.pricing?.sellingPrice,
          quantity: p.quantity,
          image:
            p.productId?.productImages?.length > 0
              ? p.productId.productImages[0]
              : null,
        })),
        createdAt: order.createdAt,
      };
    });

    res.json({
      success: true,
      count: formattedReturns.length,
      returns: formattedReturns,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const getVendorOrdersByStatus = async (req, res) => {
  try {
    const userId = req.user.id; // vendor ka ID (JWT se aayega)
    const { status } = req.query;

    // Allowed statuses
    const validStatuses = [
      "Placed",
      "Dispatched",
      "Completed",
      "Cancelled",
      "Returned",
    ];

    // Filter banate hain
    const filter = {};
    if (status) {
      if (!validStatuses.includes(status)) {
        return res.status(400).json({
          success: false,
          message: `[Placed, Dispatched, Completed, Cancelled, Returned] Invalid order status`,
        });
      }
      filter.orderStatus = status;
    }

    // Orders find karo jisme is vendor ke product ho
    const orders = await Order.find(filter)
      .populate({
        path: "products.productId",
        model: "Product",
        select:
          "productName productImages productType brand category subCategory userId",
      })
      .sort({ createdAt: -1 })
      .lean();

    // Sirf wahi products return karna jo is vendor ke hain
    const vendorOrders = orders
      .map((order) => {
        const vendorProducts = order.products.filter(
          (p) =>
            p.productId &&
            p.productId.userId && // ✅ null check
            p.productId.userId.toString() === userId.toString()
        );

        if (vendorProducts.length > 0) {
          return {
            ...order,
            products: vendorProducts,
          };
        }
        return null;
      })
      .filter((o) => o !== null);

    res.status(200).json({ success: true, orders: vendorOrders });
  } catch (err) {
    console.error("Error fetching vendor orders:", err.message);
    res.status(500).json({ success: false, message: "Server Error" });
  }
};

// store

export const createStore = async (req, res) => {
  try {
    const {
      storeName,
      storeAddress,
      storeOwner,
      storeEmail,
      registrationNumber,
      vendorId, // ✅ sirf vendorId rakhna hai
      contactNumber,
      timings,
      consultationFee,
      latitude,
      longitude,
    } = req.body;

    // ✅ Extract uploaded files
    const storeImages = req.files?.storeImages
      ? req.files.storeImages.map((f) => f.path)
      : [];
    const storeProfileImage = req.files?.storeProfileImage
      ? req.files.storeProfileImage[0].path
      : null;
    const documents = req.files?.documents
      ? req.files.documents.map((f) => f.path)
      : [];

    // 🔎 Required fields check
    const requiredFields = {
      storeName,
      storeAddress,
      storeOwner,
      storeEmail,
      registrationNumber,
      vendorId,
      contactNumber,
      storeImages,
      timings,
      latitude,
      longitude,
    };

    const missingFields = Object.entries(requiredFields)
      .filter(
        ([_, value]) => !value || (Array.isArray(value) && value.length === 0)
      )
      .map(([key]) => key);

    if (missingFields.length > 0) {
      return res.status(400).json({
        success: false,
        message: `Missing required field(s): ${missingFields.join(", ")}`,
      });
    }

    // ✅ Validate timings format
    let storeTimings = {};
    try {
      const parsedTimings =
        typeof timings === "string" ? JSON.parse(timings) : timings;
      if (!parsedTimings.start || !parsedTimings.end) {
        throw new Error("Both start and end timings are required");
      }
      storeTimings = { start: parsedTimings.start, end: parsedTimings.end };
    } catch (err) {
      return res.status(400).json({
        success: false,
        message:
          "Invalid timings format. Send as JSON: { start: 'HH:mm', end: 'HH:mm' }",
      });
    }

    // 🔎 Unique field checks
    const existingStore = await AddStore.findOne({ vendorId });
    if (existingStore) {
      return res.status(400).json({
        success: false,
        message: "Vendor already has a store",
      });
    }

    // ✅ Create new store
    const newStore = new AddStore({
      storeName,
      storeAddress,
      storeOwner,
      storeEmail,
      registrationNumber,
      vendorId,
      contactNumber,
      storeImages,
      storeProfileImage,
      documents,
      timings: storeTimings,
      consultationFee,
      location: {
        type: "Point",
        coordinates: [parseFloat(longitude), parseFloat(latitude)],
      },
    });

    await newStore.save();

    return res.status(201).json({
      success: true,
      message: "Store created successfully",
      data: newStore,
    });
  } catch (error) {
    console.error("Error creating store:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
      error: error.message,
    });
  }
};

export const updateStore = async (req, res) => {
  try {
    const { storeId } = req.params;

    // 🔎 Validate ObjectId
    if (!mongoose.Types.ObjectId.isValid(storeId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid storeId format",
      });
    }

    const {
      storeName,
      storeAddress,
      storeOwner,
      storeEmail,
      registrationNumber,
      vendorId, // ✅ ab ye hoga (userId nahi)
      contactNumber,
      timings,
      consultationFee,
      latitude,
      longitude,
    } = req.body;

    // ✅ Handle uploaded files
    const storeImages = req.files?.storeImages
      ? req.files.storeImages.map((f) => f.path)
      : [];
    const storeProfileImage = req.files?.storeProfileImage
      ? req.files.storeProfileImage[0].path
      : null;
    const documents = req.files?.documents
      ? req.files.documents.map((f) => f.path)
      : [];

    // 🔎 Find store
    const existingStore = await AddStore.findById(storeId);
    if (!existingStore) {
      return res.status(404).json({
        success: false,
        message: "Store not found",
      });
    }

    // ✅ Track updates
    let isUpdated = false;

    if (storeName) {
      existingStore.storeName = storeName;
      isUpdated = true;
    }
    if (storeAddress) {
      existingStore.storeAddress = storeAddress;
      isUpdated = true;
    }
    if (storeOwner) {
      existingStore.storeOwner = storeOwner;
      isUpdated = true;
    }
    if (storeEmail) {
      existingStore.storeEmail = storeEmail;
      isUpdated = true;
    }
    if (registrationNumber) {
      existingStore.registrationNumber = registrationNumber;
      isUpdated = true;
    }
    if (vendorId) {
      existingStore.vendorId = vendorId;
      isUpdated = true;
    }
    if (contactNumber) {
      existingStore.contactNumber = contactNumber;
      isUpdated = true;
    }
    if (consultationFee) {
      existingStore.consultationFee = consultationFee;
      isUpdated = true;
    }

    // ⏰ Update timings
    if (timings) {
      const parsedTimings =
        typeof timings === "string" ? JSON.parse(timings) : timings;
      existingStore.timings = {
        ...existingStore.timings,
        ...parsedTimings,
      };
      isUpdated = true;
    }

    // 📍 Update location
    if (latitude && longitude) {
      existingStore.location = {
        type: "Point",
        coordinates: [parseFloat(longitude), parseFloat(latitude)],
      };
      isUpdated = true;
    }

    // 🖼️ Update files
    if (storeImages.length > 0) {
      existingStore.storeImages = storeImages;
      isUpdated = true;
    }
    if (storeProfileImage) {
      existingStore.storeProfileImage = storeProfileImage;
      isUpdated = true;
    }
    if (documents.length > 0) {
      existingStore.documents = documents;
      isUpdated = true;
    }

    // ❌ Agar kuch bhi update nahi hua
    if (!isUpdated) {
      return res.status(400).json({
        success: false,
        message: "No update data provided",
        updatableFields: [
          "storeName",
          "storeAddress",
          "storeOwner",
          "storeEmail",
          "registrationNumber",
          "vendorId",
          "contactNumber",
          "timings",
          "consultationFee",
          "latitude",
          "longitude",
          "storeImages",
          "storeProfileImage",
          "documents",
        ],
      });
    }

    await existingStore.save();

    return res.status(200).json({
      success: true,
      message: "Store updated successfully",
      data: existingStore,
    });
  } catch (error) {
    console.error("Error updating store:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
      error: error.message,
    });
  }
};

export const deleteStore = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid Store ID format",
      });
    }

    const deletedStore = await AddStore.findByIdAndDelete(id);

    if (!deletedStore) {
      return res.status(404).json({
        success: false,
        message: "Store not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Store deleted successfully",
      data: deletedStore,
    });
  } catch (error) {
    console.error("Error deleting store:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to delete store",
      error: error.message,
    });
  }
};

export const getAllStores = async (req, res) => {
  try {
    const { vendorId } = req.query;
    const filter = {};
    if (vendorId) {
      filter.vendorId = vendorId;
    }
    const stores = await AddStore.find(filter);
    if (!stores || stores.length === 0) {
      return res.status(200).json({
        success: true,
        count: 0,
        stores: [],
        message: "No stores found.",
      });
    }

    res.status(200).json({
      success: true,
      count: stores.length,
      stores,
    });
  } catch (error) {
    console.error("Error fetching all stores:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch stores.",
      error: error.message,
    });
  }
};

export const getStoreDetails = async (req, res) => {
  try {
    const { id } = req.params;

    // Agar ID missing ya galat format me ho
    if (!id) {
      return res.status(400).json({
        success: false,
        message: "Store ID is required",
      });
    }

    // Agar galat ObjectId diya hai (invalid MongoDB ObjectId)
    if (!id.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({
        success: false,
        message: "Invalid Store ID format",
      });
    }

    const store = await AddStore.findById(id);

    if (!store) {
      return res.status(404).json({
        success: false,
        message: "Store not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Store details fetched successfully",
      data: store,
    });
  } catch (error) {
    console.error("Error fetching store details:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
      error: error.message,
    });
  }
};
export const getProductsByStoreId = async (req, res) => {
  try {
    const { storeId } = req.params;

    // Agar storeId missing hai
    if (!storeId) {
      return res.status(400).json({
        success: false,
        message: "Store ID is required",
      });
    }

    // Agar invalid MongoDB ObjectId format hai
    if (!storeId.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({
        success: false,
        message: "Invalid Store ID format",
      });
    }

    const products = await Product.find({ storeId });

    if (!products || products.length === 0) {
      return res.status(404).json({
        success: false,
        message: "No products found for this store",
      });
    }

    return res.status(200).json({
      success: true,
      count: products.length,
      message: "Products fetched successfully",
      data: products,
    });
  } catch (error) {
    console.error("Error fetching products by storeId:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch products",
      error: error.message,
    });
  }
};
