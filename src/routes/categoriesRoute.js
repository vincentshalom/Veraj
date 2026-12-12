import express from "express";
import { authMiddleware } from "../middlewares/authMiddleware.js";
import { category } from "../controllers/categoriesController.js";

const router = express.Router();

router.use(authMiddleware.authenticate);
router.use(authMiddleware.authorise("user"));

router.route("/category").get(category.getAllCategories);

router.route("/category/:id").get(category.getCategory);

export default router;
