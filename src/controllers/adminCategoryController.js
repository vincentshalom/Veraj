import mongoose from "mongoose";
import { Category } from "../models/categoryModel.js";
import { AppError } from "../utils/AppError.js";

//GET ALL CATEGORIES

const getAllCategories = async function (req, res, next) {
  try {
    const categories = await Category.find();

    return res.status(200).json({
      status: "success",
      count: categories.length,
      data: {
        categories,
      },
    });
  } catch (error) {
    console.log(error);
    next(error);
  }
};

const getCategory = async function (req, res, next) {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return next(new AppError(400, "Invalid category ID"));
    }

    const category = await Category.findById(id);

    if (!category) {
      return next(new AppError(400, "Category not found"));
    }

    return res.status(200).json({
      status: "success",
      data: { category },
    });
  } catch (error) {
    console.log(error);
    next(error);
  }
};

//CREATE NEW CATEGORY
const createCategory = async function (req, res, next) {
  try {
    const { name, description, image, isActive } = req.body;

    if (Object.keys(req.body).length === 0) {
      return next(new AppError(400, "Category fields are still empty"));
    }

    const category = await Category.findOne({ name });

    if (category) {
      return next(new AppError(400, "Category already exist"));
    }

    const newCategory = await Category.create({
      name,
      description,
      image,
      isActive,
    });

    if (!newCategory) {
      return next(new AppError(400, "Failed to create new category"));
    }

    return res.status(201).json({
      status: "success",
      message: "New category created successfully",
      time: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
};

//UPDATE EXISTING CATEGORY
const updateCategory = async function (req, res, next) {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return next(new AppError(404, "Category ID not found"));
    }

    if (Object.keys(req.body).length === 0) {
      return next(new AppError(400, "Provide at least one field to update"));
    }

    const allowedFields = [
      "name",
      "description",
      "image",
      "parentCategory",
      "isActive",
    ];

    const updateData = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updateData[field] = req.body[field];
      }
    }

    const updatedCategory = await Category.findByIdAndUpdate(
      id,
      { $set: updateData },
      { new: true, runValidators: true },
    );

    if (!updatedCategory) {
      return next(new AppError(404, "Category to update not found"));
    }

    return res.status(201).json({
      status: "success",
      message: "Category updated successfully",
      time: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
};

//DELETE CATEGORY
const deleteCategory = async function (req, res, next) {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return next(new AppError(404, "Category ID not found"));
    }

    const category = await Category.findByIdAndDelete(id);

    if (!category) {
      return next(new AppError(404, "Category to delete not found"));
    }

    return res.status(201).json({
      status: "success",
      message: "Category deleted successfully",
      time: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
};

export const adminCategoryController = {
  getAllCategories,
  getCategory,
  createCategory,
  updateCategory,
  deleteCategory,
};
