import mongoose from "mongoose";
import { Category } from "../models/categoryModel.js";
import { AppError } from "../utils/AppError.js";

//FETCH ALL CATEGORIES
const getAllCategories = async function (req, res, next) {
  try {
    const categories = await Category.find({ isActive: true });

    return res.status(200).json({
      status: "success",
      time: new Date().toISOString(),
      count: categories.length,
      data: { categories },
    });
  } catch (error) {
    next(error);
  }
};

//FETCH A SINGLE CATEGORY
const getCategory = async function (req, res, next) {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return next(new AppError(400, "Please provide a category ID"));
    }

    const category = await Category.findById(id);

    if (!category) {
      return next(new AppError(404, "Category not found"));
    }

    return res.status(200).json({
      status: "success",
      time: new Date().toISOString(),
      count: category.length,
      data: {
        category,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const category = {
  getAllCategories,
  getCategory,
};
