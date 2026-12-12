import { AppError } from "../utils/AppError.js";
import { Cart } from "../models/cartModel.js";

//GET USER CART
const getCart = async function (req, res, next) {
  try {
    const id = req.user._id;

    if (!id) {
      return next(new AppError(404, "Cart ID not found"));
    }
    const cart = await Cart.findOne({ id });

    if (!cart) {
      return next(new AppError(404, "Cart not found"));
    }

    return res.status(200).json({
      status: "success",
      data: { cart },
    });
  } catch (error) {
    next(error);
  }
};

//CREATE NEW CART
const createCart = async function (req, res, next) {
  try {
    const userId = req.user._id;
    const { items } = req.body;

    if (!Array.isArray(items) || items.length < 1) {
      return next(new AppError(400, "Please login or add at least one item"));
    }

    const cart = await Cart.create({ user: userId, items });

    return res.status(201).json({
      status: "success",
      data: { cart },
    });
  } catch (error) {
    next(error);
  }
};

//DELETE CART
const deleteCart = async function (req, res, next) {
  try {
    const id = req.user._id;

    if (!id) {
      return next(new AppError(404, "Cart ID not found"));
    }

    await Cart.findByIdAndDelete(id);

    return res.status(200).json({
      status: "success",
      message: "Cart deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};

const updateItem = async function (req, res, next) {
  try {
    const { product, quantity } = req.body;

    if (!product || quantity === undefined) {
      return next(new AppError(400, "Update product or product quantity"));
    }

    if (quantity < 1) {
      return next(new AppError(400, "Quantity must be at least 1"));
    }

    const cart = await Cart.findOne({ user: req.user._id });

    if (!cart) {
      return next(new AppError(404, "Cart not found"));
    }

    const item = cart.items.find((item) => {
      return item.product.toString().toLowerCase() === product.toLowerCase();
    });

    if (!item) {
      return next(new AppError(404, "Item not found"));
    }

    item.quantity = quantity;
    await Cart.save();

    return res.status(200).json({
      status: "success",
      data: { cart },
    });
  } catch (error) {
    next(error);
  }
};

const deleteItem = async function (req, res, next) {
  try {
    const { product } = req.body;

    if (!product) {
      return next(new AppError(400, "Product ID is required"));
    }

    const cart = await Cart.findOne({ user: req.user._id });

    const itemExists = cart.items.some(
      (item) => item.product.toString() === product,
    );

    if (!itemExists) {
      return next(new AppError(404, "Product not found in cart"));
    }

    cart.items = cart.items.filter(
      (item) => item.product.toString() !== product,
    );

    await cart.save();

    return res.status(200).json({
      status: "success",
      message: "Item deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};

export const cart = {
  getCart,
  createCart,
  deleteCart,
  updateItem,
  deleteItem,
};
