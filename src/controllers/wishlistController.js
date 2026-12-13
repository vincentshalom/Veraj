import { AppError } from "../utils/AppError.js";
import wishListModel from "../models/wishlistModel.js";

const getWishList = async function (req, res, next) {
  try {
    const wishList = await wishListModel();
  } catch (error) {
    console.log(error);
    next(error);
  }
};
const getWishListItem = async function (req, res, next) {};
const addItemToWishlist = async function (req, res, next) {};
const removeItemFromWishList = async function (req, res, next) {};
const clearWishList = async function (req, res, next) {};

export const wishlistController = {
  getWishList,
  getWishListItem,
  addItemToWishlist,
  removeItemFromWishList,
  clearWishList,
};
