import express from "express";
import { authMiddleware } from "../middlewares/authMiddleware.js";
import { paymentController } from "../controllers/paymentController.js";

const router = express.Router();

router.use(authMiddleware.authenticate);

router
  .route("/:orderId/initialize")
  .post(
    authMiddleware.authorise("user"),
    paymentController.initializeOrderPayment,
  );

router
  .route("/verify/:reference")
  .get(authMiddleware.authorise("user"), paymentController.verifyOrderPayment);

export default router;
