import { Order } from "../models/orderModel.js";
import { Product } from "../models/productModel.js";
import { AppError } from "../utils/AppError.js";

const getMyOrder = async function (req, res, next) {
  try {
    const orders = await Order.find({ user: req.user._id });

    return res.status(200).json({
      status: "success",
      count: orders.length,
      data: { orders },
    });
  } catch (error) {
    next(error);
  }
};

const createMyOrder = async function (req, res, next) {
  try {
    const { items, address } = req.body;

    //Validate array of items
    if (!items || !Array.isArray(items) || items.length === 0) {
      return next(new AppError(400, "An order must contain at least one item"));
    }

    //Validate user address
    if (!address) {
      return next(new AppError(400, "Delivery address is required"));
    }

    const { state, city, localGovernment, houseNumber } = address;

    if (!state || !city || !localGovernment || !houseNumber) {
      return next(
        new AppError(
          400,
          "State, city, local government and house number are required",
        ),
      );
    }

    // extract all product IDs from the request
    const productIds = items.map((item) => item.product);

    //find the actual products in the database
    const products = await Product.find({
      _id: { $in: productIds },
    });

    if (products.length !== productIds.length) {
      return next(new AppError(404, "One or more products were not found"));
    }

    //Create the order items using database prices
    const orderItems = items.map((item) => {
      const product = products.find(
        (product) => product._id.toString() === item.product.toString(),
      );

      if (!product) {
        return next(new AppError(404, "Product not found"));
      }

      const quantity = Number(item.quantity);

      if (!Number.isInteger(quantity) || quantity < 1) {
        return next(new AppError(400, "Product quantity must be at least 1"));
      }

      return {
        product: product._id,
        quantity,
        price: product.price,
      };
    });

    //Calculate total price on the server
    const totalPrice = orderItems.reduce(function (total, item) {
      return total + item.price * item.quantity;
    }, 0);

    //Create the order
    const order = await Order.create({
      user: req.user._id,
      items: orderItems,
      totalPrice,
      address: {
        state,
        city,
        localGovernment,
        houseNumber,
      },
    });

    return res.status(201).json({
      status: "success",
      message: "Order created successfully",
      data: {
        order,
      },
    });
  } catch (error) {
    next(error);
  }
};

const updateMyOrder = async function (req, res, next) {
  try {
    const id = req.params.id;

    if (!id) {
      return next(new AppError(400, "Order ID is required"));
    }

    const order = await Order.findById(id);

    if (!order) {
      return next(new AppError(404, "Order not found"));
    }

    if (order.user.toString() !== req.user._id.toString()) {
      return next(
        new AppError(403, "You are not authorized to modify this order"),
      );
    }

    // Already cancelled
    if (order.status === "cancelled") {
      return next(new AppError(400, "Order is already cancelled"));
    }

    // Cannot cancel confirmed or processing orders
    if (order.status === "confirmed" || order.status === "processing") {
      return next(new AppError(400, "This order can no longer be cancelled"));
    }

    // Cancel the order
    order.status = "cancelled";
    order.deliveryStatus = "cancelled";

    await order.save();

    return res.status(200).json({
      status: "success",
      message: "Order cancelled successfully",
      data: {
        order,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const order = {
  getMyOrder,
  createMyOrder,
  updateMyOrder,
};
