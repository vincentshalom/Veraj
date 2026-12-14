import mongoose from "mongoose";

import { AppError } from "../utils/AppError.js";
import { WishListModel } from "../models/wishlistModel.js";
import { Product } from "../models/productModel.js";

const getWishList = async function (req, res, next) {
  try {
    let wishlist = await WishListModel.findOne({ user: req.user._id }).populate(
      "items.product",
    );

    const items = wishlist?.items ?? [];

    return res.status(200).json({
      status: "success",
      message:
        items.length === 0
          ? "Your wishlist is currently empty."
          : "Wishlist retrieved successfully.",
      data: {
        totalItems: items.length,
        wishlist: items,
      },
    });
  } catch (error) {
    console.log(error);
    next(error);
  }
};

const getWishListItem = async function (req, res, next) {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return next(new AppError("ID does not exist", 404));
    }

    const wishlist = await WishListModel.findOne({
      user: req.user._id,
    }).populate("items.product");

    const wishItems = wishlist?.items ?? [];

    if (wishItems.length === 0) {
      return res.status(200).json({
        status: "success",
        message: "Your wishlist is currently empty.",
        data: {
          totalItems: 0,
          wishlist: null,
        },
      });
    }

    // Find requested wishlist item
    const item = wishItems.find((item) => item.product?._id.toString() === id);

    if (!item) {
      return next(new AppError("Item not found on your whishlist", 404));
    }

    const items = wishlist.items.map((item) => ({
      ...item.toObject(),
      isAvailable: item.product?.isActive === true && item.product?.stock > 0,
    }));

    return res.status(200).json({
      status: "success",
      message: "Item found",
      data: { items },
    });
  } catch (error) {
    console.log(error);
    next(error);
  }
};

const addItemToWishlist = async function (req, res, next) {
  try {
    const { productId } = req.body;

    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return next(new AppError("Invalid item ID", 400));
    }

    // Check whether product exists
    const product = await Product.findById(productId);

    if (!product) {
      return next(new AppError("Product not found", 404));
    }

    let wishlist = await WishListModel.findOne({ user: req.user._id });

    if (!wishlist) {
      wishlist = new WishListModel({ user: req.user._id, items: [] });
    }

    const itemExists = wishlist.items.some(
      (item) => item.product.toString() === productId,
    );

    if (itemExists) {
      return next(new AppError("Item already exists in wishlist", 409));
    }

    wishlist.items.push({ product: productId });

    await wishlist.save();

    return res.status(201).json({
      status: "success",
      message: "New item added successfully",
      data: { totalItems: wishlist.items.length },
    });
  } catch (error) {
    console.log(error);
    next(error);
  }
};

const removeItemFromWishList = async function (req, res, next) {
  try {
    const { productId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return next(new AppError("Invalid product ID", 400));
    }

    let wishlist = await WishListModel.findOne({ user: req.user._id });

    if (!wishlist) {
      return next(new AppError("Wishlist not found", 404));
    }

    const itemExists = wishlist.items.some(
      (item) => item.product.toString() === productId,
    );

    if (!itemExists) {
      return next(new AppError("Item does not exist in wishlist", 404));
    }

    wishlist.items.pull({ product: productId });

    await wishlist.save();

    return res.status(200).json({
      status: "success",
      message: "Item deleted successfully",
      data: { deletedProduct },
    });
  } catch (error) {
    console.log(error);
    next(error);
  }
};

const clearWishList = async function (req, res, next) {
  try {
    const wishlist = await WishListModel.findOneAndUpdate(
      { user: req.user._id },
      { $set: { items: [] } },
      { new: true },
    );

    return res.status(200).json({
      status: "success",
      message: "Wish list is empty",
      data: { totalItems: 0 },
    });
  } catch (error) {
    console.log(error);
    next(error);
  }
};

export const wishlistController = {
  getWishList,
  getWishListItem,
  addItemToWishlist,
  removeItemFromWishList,
  clearWishList,
};
