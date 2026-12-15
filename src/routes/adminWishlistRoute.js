import express from "express";
import { authMiddleware } from "../middlewares/authMiddleware.js";
import { adminWishlistController } from "../controllers/adminWishlistController.js";

const router = express.Router();

router.use(authMiddleware.authenticate);
router.use(authMiddleware.authorise("admin"));

router.route("/").get(adminWishlistController.getAllUsersWishlist);
router.route("/:userid").get(adminWishlistController.getUserWishlist);

export default router;
