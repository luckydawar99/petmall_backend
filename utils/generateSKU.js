import Product from "../models/Product.js"

export const generateUniqueSKU = async () => {
  let sku;
  let isUnique = false;

  while (!isUnique) {
    const timestamp = Date.now().toString().slice(-6); // last 6 digits
    const randomPart = Math.random().toString(36).substring(2, 6).toUpperCase(); // 4 chars
    sku = `SKU-${timestamp}-${randomPart}`;

    const existingProduct = await Product.findOne({ sku });
    if (!existingProduct) isUnique = true;
  }

  return sku;
};