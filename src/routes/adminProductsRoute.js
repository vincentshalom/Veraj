import express from "express";
import { authMiddleware } from "../middlewares/authMiddleware.js";
import { adminProductController } from "../controllers/adminProductController.js";
import { product } from "../controllers/productController.js";

const router = express.Router();

router.use(authMiddleware.authenticate);
router.use(authMiddleware.authorise("admin"));

router
  .route("/")
  .get(product.getAllProducts)
  .post(adminProductController.createProduct);

router
  .route("/:id")
  .get(product.getProduct)
  .patch(adminProductController.updateProduct)
  .delete(adminProductController.deleteProduct);

export default router;
