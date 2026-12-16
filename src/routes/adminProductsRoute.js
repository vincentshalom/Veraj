import express from "express";
import { authMiddleware } from "../middlewares/authMiddleware.js";
import { adminProductController } from "../controllers/adminProductController.js";
import uploadImgMiddleware from "../middlewares/uploadImgMiddleware.js";

const router = express.Router();

router.use(authMiddleware.authenticate);
router.use(authMiddleware.authorise("admin"));

router
  .route("/")
  .get(adminProductController.getAllProducts)
  .post(uploadImgMiddleware, adminProductController.createProduct);

router
  .route("/:id")
  .get(adminProductController.getProduct)
  .patch(adminProductController.updateProduct)
  .delete(adminProductController.deleteProduct);

export default router;
