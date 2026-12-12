import { Order } from "../models/orderModel.js";
import { AppError } from "../utils/AppError.js";

//ADMIN ORDER CONTROLLERS
const getAllOrders = async function (req, res, next) {
  try {
    const orders = await Order.find().populate({});
  } catch (error) {
    next(error);
  }
};

const getUserOrder = async function (req, res, next) {
  try {
    const id = req.params.id;

    if (!id) {
      return next(new AppError(404, "ID not found"));
    }

    const order = await Order.findById(id);

    if (!order) {
      return next(new AppError(404, "User order not found"));
    }

    return res.status(200).json({
      status: "success",
      time: new Date().toISOString(),
      data: { order },
    });
  } catch (error) {
    next(error);
  }
};

const updateUserOrder = async function (req, res, next) {
  try {
    const id = req.params.id;

    if (!id) {
      return next(new AppError(404,"ID not found"));
    }

    const order = await Order.findById(id);

    if (!order) {
      return next(new AppError(404, "User order not found"));
    }

    const { status, paymentStatus, deliveryStatus } = req.body;

    if (status !== undefined) {
      order.status = status;
    }

    if (paymentStatus !== undefined) {
      order.paymentStatus = paymentStatus;
    }

    if (deliveryStatus !== undefined) {
      order.deliveryStatus = deliveryStatus;
    }

    if (address !== undefined) {
      order.address = address;
    }

    await order.save();

    return res.status(200).json({
      status: "success",
      message: "Order updated successfully",
      data: {
        order,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const adminOrderContoller = {
  getAllOrders,
  getUserOrder,
  updateUserOrder,
};
