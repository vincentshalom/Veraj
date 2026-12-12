import express from "express";
import { adminUserMgt } from "../controllers/adminUserMgtController.js";
import { authMiddleware } from "../middlewares/authMiddleware.js";

const router = express.Router();

router.use(authMiddleware.authenticate);
router.use(authMiddleware.authorise("admin"));

//Admin's users management route
router.route("/").get(adminUserMgt.getAllUsers).post(adminUserMgt.createUser);
router.route("/:id").get(adminUserMgt.getUser).delete(adminUserMgt.deleteUser);

export default router;
