import express from "express";
import { authMiddleware } from "../middlewares/authMiddleware.js";
import { wishlistController } from "../controllers/wishlistController.js";

const router = express.Router();

router.use(authMiddleware.authenticate);
router.use(authMiddleware.authorise("user"));

router
  .route("/")
  .get(wishlistController.getWishList)
  .post(wishlistController.addItemToWishlist)
  .delete(wishlistController.clearWishList);

router
  .route("/item/:id")
  .get(wishlistController.getWishListItem)
  .delete(wishlistController.removeItemFromWishList);

export default router;
