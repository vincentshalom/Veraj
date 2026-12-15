import { AppError } from "../utils/AppError.js";
import { Wishlist } from "../models/wishlistModel.js";

export const getAllUsersWishlist = async function (req, res, next) {
  try {
    const wishlists = await Wishlist.find()
      .populate({
        path: "user",
        select: "name email",
      })
      .populate({
        path: "products",
        select: "name price discountPrice images stock",
      });

    return res.status(200).json({
      status: "success",
      results: wishlists.length,
      data: {
        wishlists,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getUserWishlist = async function (req, res, next) {
  try {
    const { userId } = req.params;

    const wishlist = await Wishlist.findOne({
      user: userId,
    })
      .populate({
        path: "user",
        select: "name email",
      })
      .populate({
        path: "products",
        select: "name price discountPrice images stock",
      });

    if (!wishlist) {
      return next(new AppError(404, "Wishlist not found"));
    }

    res.status(200).json({
      status: "success",
      data: {
        wishlist,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const adminWishlistController = { getAllUsersWishlist, getUserWishlist };
