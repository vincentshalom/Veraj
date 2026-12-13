import { AppError } from "../utils/AppError.js";
import { wishListModel } from "../models/wishlistModel.js";

const getUserWishlist = async function (req, res, next) {
  try {
  } catch (error) {
    console.log(error);
    next(error);
  }
};

export const adminWishlistController = { getUserWishlist };
