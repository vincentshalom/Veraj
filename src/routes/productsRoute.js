import express from "express";
import { product } from "../controllers/productController.js";

const router = express.Router();

//users routes
router.route("/").get(product.getAllProducts);
router.route("/:id").get(product.getProduct);

export default router;
