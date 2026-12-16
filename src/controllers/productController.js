import { Product } from "../models/productModel.js";
import { AppError } from "../utils/AppError.js";
import { APIFeatures } from "../utils/ApiFeatures.js";
import mongoose from "mongoose";

//top rated products
const topSixRatedProducts = async function (req, res, next) {};

//newly added products
const newlyAddedProducts = async function (req, res, next) {};

//10 cheapest products
const cheapestProducts = async function (req, res, next) {};

//alternative products
const alternativeProducts = async function (req, res, next) {};

//FETCH ALL PRODUCTS
const getAllProducts = async function (req, res, next) {
  try {
    const questObject = new APIFeatures(Product.find(), req.query)
      .filter()
      .search()
      .sort()
      .fieldLimit()
      .paginate();

    const products = await questObject.query;

    return res.status(200).json({
      status: "success",
      time: new Date().toISOString(),
      count: products.length,
      data: { products },
    });
  } catch (error) {
    next(error);
  }
};

//FETCH A SINGLE PRODUCT
const getProduct = async function (req, res, next) {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return next(new AppError(400, "Please provide a product ID"));
    }

    const product = await Product.findById(id);

    if (!product) {
      return next(new AppError(404, "Product not found"));
    }

    return res.status(200).json({
      status: "success",
      data: { product },
    });
  } catch (error) {
    next(error);
  }
};

export const product = {
  getAllProducts,
  getProduct,
};
