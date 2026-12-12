import express from "express";
import { authMiddleware } from "../middlewares/authMiddleware.js";
import { cart } from "../controllers/cartController.js";

const router = express.Router();

router.use(authMiddleware.authenticate);
router.use(authMiddleware.authorise("user"));

router
  .route("/")
  .get(cart.getCart)
  .post(cart.createCart)
  .delete(cart.deleteCart);

router.route("/item/:productId").patch(cart.updateItem).delete(cart.deleteItem);

export default router;
