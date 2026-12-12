import express from "express";

import { adminOrderContoller } from "../controllers/adminOrderController.js";
import { authMiddleware } from "../middlewares/authMiddleware.js";

const router = express.Router();

router.use(authMiddleware.authenticate);
router.use(authMiddleware.authorise("admin"));

//USER PREVILEGES

router.route("/").get(adminOrderContoller.getAllOrders);

router.route("/:id").get(adminOrderContoller.getUserOrder);

router.route("/:id/status").patch(adminOrderContoller.updateUserOrder);

export default router;
