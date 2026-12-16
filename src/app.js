import express from "express";
import morgan from "morgan";

import { globalErrorController } from "./controllers/globalErrorController.js";
import { AppError } from "./utils/AppError.js";

import authRouter from "./routes/authRoute.js";
import productRouter from "./routes/productsRoute.js";
import usersRouter from "./routes/usersRoute.js";
import orderRouter from "./routes/orderRoute.js";
import categoriesRouter from "./routes/categoriesRoute.js";
import cartRouter from "./routes/cartRoute.js";
import wishlistRouter from "./routes/wishlistRoute.js";

import adminProductRouter from "./routes/adminProductsRoute.js";
import adminCategoriesRouter from "./routes/adminCategories.js";
import adminOrderRouter from "./routes/adminOrderRoute.js";
import adminCartRouter from "./routes/adminCartRoute.js";
import adminUserMgtRouter from "./routes/adminUserMgtRoute.js";
import adminWishlistMgtRouter from "./routes/adminWishlistRoute.js";

import paymentRouter from "./routes/paymentRoute.js";
import healthCheckRouter from "./routes/healthCheckRoute.js";
import { paymentController } from "./controllers/paymentController.js";

const app = express();

app.post(
  "/api/v1/payments/webhook",
  express.raw({ type: "application/json" }),
  paymentController.paystackWebhook,
);

app.use(express.json());
app.use(morgan("dev"));
app.set("query parser", "extended");

//SERVER HEALTH AND DATABASE CONNECTION STATUS
app.use("/api/v1/", healthCheckRouter);

//AUTHENTICATION ROUTE
app.use("/api/v1/auth", authRouter);

//USERS ROUTES
app.use("/api/v1/users", usersRouter);
app.use("/api/v1/products", productRouter);
app.use("/api/v1/category", categoriesRouter);

app.use("/api/v1/orders", orderRouter);
app.use("/api/v1/cart", cartRouter);
app.use("/api/v1/wishlist", wishlistRouter);

//ADMIN ROUTES
app.use("/api/v1/admin/users", adminUserMgtRouter);
app.use("/api/v1/admin/category", adminCategoriesRouter);
app.use("/api/v1/admin/products", adminProductRouter);

app.use("/api/v1/admin/orders", adminOrderRouter);
app.use("/api/v1/admin/cart", adminCartRouter);
app.use("/api/v1/admin/wishlist", adminWishlistMgtRouter);

//PAYSTACK PAYMENT ROUTES
app.use("/api/v1/payments", paymentRouter);

app.all(`/{*splat}`, (req, res, next) => {
  next(new AppError(404, `Page not found ${req.originalUrl}`));
});

app.use(globalErrorController);

export default app;
