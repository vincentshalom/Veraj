import mongoose from "mongoose";
import { Product } from "./productModel.js";

const wishlistItemSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },
    addedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: false },
);

const wishlistSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      unique: true,
      required: true,
    },
    items: [wishlistItemSchema],
    default: [],
  },
  { timestamps: true },
);

export const wishListModel = mongoose.model("Wishlist", itemSchema);
