import express from "express";
import { order } from "../controllers/ordersController.js";
import { authMiddleware } from "../middlewares/authMiddleware.js";

const router = express.Router();

router.use(authMiddleware.authenticate);
router.use(authMiddleware.authorise("user"));

//USER PREVILEGES

router.route("/").post(order.createMyOrder);

router.route("/:id").get(order.getMyOrder);

router.route("/:id/cancel").patch(order.updateMyOrder);

export default router;
