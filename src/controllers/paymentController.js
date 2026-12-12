import crypto from "node:crypto";
import { Order } from "../models/orderModel.js";
import { AppError } from "../utils/AppError.js";
import {
  initializePayment,
  verifyPayment,
} from "../utils/initAndVerifyPayment.js";

// Initialize payment for an existing order
const initializeOrderPayment = async (req, res, next) => {
  try {
    const { orderId } = req.params;

    const order = await Order.findOne({
      _id: orderId,
      user: req.user._id,
    });

    if (!order) {
      return next(new AppError(400, "Order not found"));
    }

    if (order.paymentStatus === "paid") {
      return next(new AppError(400, "Order has already been paid"));
    }

    if (order.status === "cancelled") {
      return next(new AppError(400, "Cannot pay for a cancelled order"));
    }

    const amount = Math.round(order.totalPrice * 100);

    const reference = `VERAJ-${crypto.randomUUID()}`;

    const payment = await initializePayment({
      email: req.user.email,
      amount,
      reference,
      orderId: order._id,
    });

    order.paymentReference = payment.reference;
    order.paymentProvider = "paystack";

    await order.save();

    return res.status(200).json({
      status: "success",
      message: "Payment initialized successfully",
      data: {
        order,
        authorizationUrl: payment.authorization_url,
        accessCode: payment.access_code,
        reference: payment.reference,
      },
    });
  } catch (error) {
    next(error);
  }
};

// Verify user payment
const verifyOrderPayment = async (req, res, next) => {
  try {
    const { reference } = req.params;

    const order = await Order.findOne({
      paymentReference: reference,
      user: req.user._id,
    });

    if (!order) {
      return next(new AppError(404, "Order not found"));
    }

    // Prevent duplicate payment processing
    if (order.paymentStatus === "paid") {
      return res.status(200).json({
        status: "success",
        message: "Payment already confirmed",
        data: { order },
      });
    }

    const payment = await verifyPayment(reference);

    // Validate transaction details
    const expectedAmount = Math.round(order.totalPrice * 100);

    if (
      payment.status !== "success" ||
      payment.reference !== order.paymentReference ||
      payment.amount !== expectedAmount ||
      payment.currency !== "NGN"
    ) {
      return next(new AppError(400, "Payment verification failed"));
    }

    order.paymentStatus = "paid";
    order.status = "confirmed";
    order.paidAt = new Date();

    await order.save();

    return res.status(200).json({
      status: "success",
      message: "Payment verified successfully",
      data: { order },
    });
  } catch (error) {
    next(error);
  }
};

const paystackWebhook = async (req, res) => {
  try {
    const signature = req.headers["paystack-signature"];
    const secret = process.env.PAYSTACK_WEBHOOK_SECRET;

    if (!signature || !secret) {
      return res.sendStatus(401);
    }

    const parts = signature.split(",");
    const timestamp = parts.find((part) => part.startsWith("t="))?.slice(2);

    const signatures = parts
      .filter((part) => part.startsWith("v1="))
      .map((part) => part.slice(3).split(":").pop());

    if (!timestamp || Math.abs(Date.now() / 1000 - Number(timestamp)) > 300) {
      return res.sendStatus(401);
    }

    const hash = crypto
      .createHmac("sha512", secret)
      .update(`${timestamp}.`)
      .update(req.body)
      .digest("hex");

    const valid = signatures.some((sig) => {
      const expected = Buffer.from(hash, "hex");
      const received = Buffer.from(sig, "hex");

      return (
        received.length === expected.length &&
        crypto.timingSafeEqual(expected, received)
      );
    });

    if (!valid) {
      return res.sendStatus(401);
    }

    const event = JSON.parse(req.body.toString());

    if (event.event === "charge.success") {
      const payment = event.data;

      const order = await Order.findOne({
        paymentReference: payment.reference,
      });

      if (
        order &&
        order.paymentStatus !== "paid" &&
        payment.status === "success" &&
        payment.amount === Math.round(order.totalPrice * 100) &&
        payment.currency === "NGN"
      ) {
        order.paymentStatus = "paid";
        order.status = "confirmed";
        order.paidAt = new Date();

        await order.save();
      }
    }

    return res.sendStatus(200);
  } catch (error) {
    return res.sendStatus(500);
  }
};

export const paymentController = {
  initializeOrderPayment,
  verifyOrderPayment,
  paystackWebhook,
};
