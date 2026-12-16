import express from "express";
import { authMiddleware } from "../middlewares/authMiddleware.js";
import { category } from "../controllers/categoriesController.js";
import { adminCategoryController } from "../controllers/adminCategoryController.js";

const router = express.Router();

router.use(authMiddleware.authenticate);
router.use(authMiddleware.authorise("admin"));

router
  .route("/")
  .get(adminCategoryController.getAllCategories)
  .post(adminCategoryController.createCategory);

router
  .route("/:id")
  .get(adminCategoryController.getCategory)
  .patch(adminCategoryController.updateCategory)
  .delete(adminCategoryController.deleteCategory);

export default router;
