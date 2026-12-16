import express from "express";
import { users } from "../controllers/userController.js";
import { authMiddleware } from "../middlewares/authMiddleware.js";

const router = express.Router();

router.use(authMiddleware.authenticate);
router.use(authMiddleware.authorise("user"));

//currently logged in user
router.route("/account/me").get(users.loggedInUser);
router.route("/me").patch(users.updateMe);

export default router;
