// import { AppError } from "../utils/AppError.js";
import { Cart } from "../models/cartModel.js";

const getAllCart = async function (req, res, next) {
  try {
    const carts = await Cart.find();
    return res.status(200).json({
      status: "success",
      count: carts.length,
      data: { carts },
    });
  } catch (error) {
    next(error);
  }
};

export const adminCartController = { getAllCart };
