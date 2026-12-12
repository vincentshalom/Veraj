import { Category } from "../models/categoryModel.js";
import { AppError } from "../utils/AppError.js";

//CREATE NEW CATEGORY
const createCategory = async function (req, res, next) {
  console.log(`Admin creating category`);
  try {
    const { name, description, image, isActive } = req.body;

    if (!name || !description || !image || !isActive) {
      return next(new AppError(400, "Category fields are still empty"));
    }

    const category = await Category.findOne({ name });

    console.log(category);

    if (category) {
      return next(new AppError(400, "Category already exist"));
    }

    const newCategory = await Product.create({
      name,
      description,
      image,
      isActive,
    });

    console.log(newCategory);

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
    const id = req.params;

    if (!id) {
      return next(new AppError(404, "Category ID not found"));
    }

    const { name, description, image, isActive } = req.body;

    const updatedCategory = await Category.findByIdAndUpdate(
      { id },
      {
        $set: {
          name,
          description,
          image,
          isActive,
        },
      },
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
    const id = req.params;

    if (!id) {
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
  createCategory,
  updateCategory,
  deleteCategory,
};
