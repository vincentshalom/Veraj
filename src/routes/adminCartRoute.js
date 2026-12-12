import express from "express";
import { authMiddleware } from "../middlewares/authMiddleware.js";
import { adminCartController } from "../controllers/adminCartController.js";

const router = express.Router();

router.use(authMiddleware.authenticate);
router.use(authMiddleware.authorise("admin"));

router.get("/", adminCartController.getAllCart);

export default router;
