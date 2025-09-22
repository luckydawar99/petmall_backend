import express from "express";
import authMiddleware from "../middleware/authMiddleware.js"; 
import { addProduct, bulkDeleteVendorProducts, deleteVendorProduct,
     dispatchOrder, getAllBrands, getAllMainCategories, getCategories,
      getProductById, getSKU, getSubCategoriesByCategory, getUnits,
       getVariant, getVendorOrders, getVendorProducts, registerVendor,
        updateProduct, updateProductStatus,
         vendorLogin,getVendors ,
         updateVendorApproval,
         toggleBlockVendor,
         lowStockProduct,
         getAllReturns,
         getVendorOrdersByStatus,
         updateStore,
         deleteStore,
         getStoreDetails,
         createStore,
         getAllStores,
         getProductsByStoreId,
        } from "../controllers/vendorController.js"; 
import { uploadFields } from "../middleware/uploadMiddleware.js";
import { getOrderList, updateOrderStatus } from "../controllers/userController.js";

const router = express.Router();

// vendor list
router.get("/vendorsList", getVendors);
router.put("/updateVendorApproval/:id", updateVendorApproval);
router.put("/toggleBlockVendor/:id", toggleBlockVendor);



router.post("/vendorRegister", registerVendor)

router.post("/vendorLogin", vendorLogin)

router.post("/addProduct", authMiddleware, uploadFields, addProduct)


router.patch('/updateProductStatus/:id/status', authMiddleware, updateProductStatus);

router.get("/getVendorProducts", authMiddleware, getVendorProducts);

router.post("/updateProduct/:id", authMiddleware, uploadFields, updateProduct)

router.get("/getProductById/:id", uploadFields, getProductById)

router.get('/generateUniqueSKU', authMiddleware, getSKU);


router.delete('/deleteVendorProduct/:id', authMiddleware, deleteVendorProduct);

router.post('/bulkDeleteVendorProducts', authMiddleware, bulkDeleteVendorProducts);

// router.post("/addStore", authMiddleware, uploadFields, addStore);

// router.post("/addStore", authMiddleware, uploadFields, updateStore);

// router.get("/getVendorStore", authMiddleware, getVendorStore);

router.get("/getCategories", getCategories);

router.get("/getAllMainCategories", getAllMainCategories);

router.get('/getSubCategories/:categoryId', getSubCategoriesByCategory);

router.get("/getAllBrands", getAllBrands);

router.get("/getUnits", getUnits);

router.get("/getVariant", getVariant);

router.get("/orders/list", authMiddleware, getOrderList);   

router.get("/orders/:vendorId", authMiddleware, getVendorOrders);
router.get("/lowstock_list/:userId", authMiddleware, lowStockProduct);

router.post("/dispatchOrder", authMiddleware, dispatchOrder)
router.get("/getAllReturns", authMiddleware, getAllReturns)
router.get("/getVendorOrdersByStatus", authMiddleware, getVendorOrdersByStatus)
router.post("/updateOrderStatus/:id", authMiddleware, updateOrderStatus)

// store
// router.get("/getVendorStoreById/:id", getVendorStore)
router.put("/updateStore/:storeId",uploadFields, updateStore)
router.delete("/deleteStore/:id", deleteStore)
router.get("/getStoreDetails/:id", getStoreDetails)
router.post("/createStore", uploadFields, createStore)
router.get("/getAllStores",getAllStores)
router.get("/getProductsByStoreId/:storeId", getProductsByStoreId)

export default router;
