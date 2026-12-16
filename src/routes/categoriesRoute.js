import express from "express";
import { authMiddleware } from "../middlewares/authMiddleware.js";
import { category } from "../controllers/categoriesController.js";

const router = express.Router();

router.use(authMiddleware.authenticate);
router.use(authMiddleware.authorise("user"));

router.route("/").get(category.getAllCategories);

router.route("/:id").get(category.getCategory);

export default router;
