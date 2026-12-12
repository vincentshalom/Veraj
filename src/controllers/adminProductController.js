import mongoose from "mongoose";

import { Product } from "../models/productModel.js";
import { AppError } from "../utils/AppError.js";
import { Category } from "../models/categoryModel.js";
import cloudinary from "../config/cloudinary.js";
import uploadToCloudinary from "../utils/uploadToCloudinary.js";

//CREATE NEW PRODUCT
const createProduct = async function (req, res, next) {
  let imageToUpload = undefined;
  try {
    const { name, description, price, discountPrice, category, stock } =
      req.body;

    //Validate required fields
    if (
      typeof name !== "string" ||
      !name.trim() ||
      typeof description !== "string" ||
      !description.trim() ||
      price === undefined ||
      price === null ||
      price === "" ||
      !category ||
      stock === undefined ||
      stock === null ||
      stock === ""
    ) {
      return next(
        new AppError(400, "All required product fields must be provided"),
      );
    }

    //Validate product price and product stock
    const productPrice = Number(price);
    const productStock = Number(stock);

    if (
      !Number.isFinite(productPrice) ||
      productPrice < 0 ||
      !Number.isInteger(productStock) ||
      productStock < 0
    ) {
      return next(new AppError(400, "Invalid product price or stock"));
    }

    //Validate discount price if provided
    let productDiscountPrice = null;

    if (
      discountPrice !== undefined &&
      discountPrice !== null &&
      discountPrice !== ""
    ) {
      productDiscountPrice = Number(discountPrice);

      if (
        !Number.isFinite(productDiscountPrice) ||
        productDiscountPrice < 0 ||
        productDiscountPrice >= productPrice
      ) {
        return next(
          new AppError(400, "Discount price must be lower than product price"),
        );
      }
    }

    //Validate category ID
    if (!mongoose.isValidObjectId(category)) {
      return next(new AppError(400, "Invalid category ID"));
    }

    //Confirm category exists
    const existingCategory = await Category.findById(category);

    if (!existingCategory) {
      return next(new AppError(404, "Category not found"));
    }

    //Check for duplicate product name
    const existingProduct = await Product.findOne({
      name: name.trim(),
    });

    if (existingProduct) {
      return next(new AppError(409, "Product already exists"));
    }

    //Validate images
    if (!req.file) {
      return next(new AppError(400, "Every product must have an image"));
    }

    imageToUpload = await uploadToCloudinary(req.file.buffer, "veraj/products");

    //Create product
    const newProduct = await Product.create({
      name: name.trim(),
      description: description.trim(),
      price: productPrice,
      discountPrice: productDiscountPrice,
      category,
      images: [{ url: imageToUpload.url, publicId: imageToUpload.publicId }],
      stock: productStock,
    });

    //Send response to client
    return res.status(201).json({
      status: "success",
      message: "New product created successfully",
      time: new Date().toISOString(),
      data: {
        product: newProduct,
      },
    });
  } catch (error) {
    if (imageToUpload?.publicId) {
      try {
        await cloudinary.uploader.destroy(imageToUpload.publicId);
      } catch (cleanupError) {
        return next(
          new AggregateError(
            [error, cleanupError],
            "Product creation failed and Cloudinary image cleanup also failed",
          ),
        );
      }
    }

    // Handle duplicate key error
    if (error.code === 11000) {
      return next(new AppError(409, "Product already exists"));
    }

    return next(error);
  }
};

//UPDATE EXISTING PRODUCT
const updateProduct = async function (req, res, next) {
  let imageToUpdate = undefined;
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return next(new AppError(400, "Invalid Product ID"));
    }

    //find existing product with that ID
    const productFound = await Product.findById(id);

    if (!productFound) {
      return next(new AppError(404, "Product not found"));
    }

    const {
      name,
      description,
      price,
      discountPrice,
      category,
      stock,
      isActive,
    } = req.body;

    const updates = {};

    //validate product name
    if (name !== undefined) {
      if (typeof name !== "string" || !name.trim()) {
        return next(new AppError(400, "Invalid product name"));
      }

      const trimmedName = name.trim();

      //check if there's a duplicate product by name
      const duplicateProductByName = await Product.findOne({
        name: trimmedName,
        _id: { $ne: id },
      });

      if (duplicateProductByName) {
        return next(new AppError(409, "Product name already exists"));
      }
      updates.name = trimmedName;
    }

    //validate product description
    if (description !== undefined) {
      if (typeof description !== "string" || !description.trim()) {
        return next(new AppError(400, "Invalid product description"));
      }
      updates.description = description.trim();
    }

    //validate price
    if (price !== undefined) {
      if (String(price).trim() === "") {
        return next(new AppError(400, "Product price cannot be empty"));
      }

      const productPrice = Number(price);

      if (!Number.isFinite(productPrice) || productPrice < 0) {
        return next(new AppError(400, "Invalid product price"));
      }

      updates.price = productPrice;
    }

    //validate stock
    if (stock !== undefined) {
      const productStock = Number(stock);

      if (!Number.isInteger(productStock) || productStock < 0) {
        return next(new AppError(400, "Invalid product stock"));
      }
      updates.stock = productStock;
    }

    //validate discount price
    if (discountPrice !== undefined) {
      let productDiscountPrice = null;

      if (discountPrice !== "" && discountPrice !== null) {
        productDiscountPrice = Number(discountPrice);

        if (
          !Number.isFinite(productDiscountPrice) ||
          productDiscountPrice < 0
        ) {
          return next(new AppError(400, "Invalid discount price"));
        }
      }

      updates.discountPrice = productDiscountPrice;
    }

    // Validate discount against the effective product price
    const currPrice = updates.price ?? productFound.price;

    const currDiscount =
      updates.discountPrice !== undefined
        ? updates.discountPrice
        : productFound.discountPrice;

    if (
      currDiscount !== null &&
      currDiscount !== undefined &&
      currDiscount >= currPrice
    ) {
      return next(
        new AppError(400, "Discount price must be lower than product price"),
      );
    }

    //validate category
    if (category !== undefined) {
      if (!mongoose.isValidObjectId(category)) {
        return next(new AppError(400, "Invalid category ID"));
      }

      const existingCategory = await Category.findById(category);

      if (!existingCategory) {
        return next(new AppError(404, "Category not found"));
      }

      updates.category = category;
    }

    //validate product active status
    if (isActive !== undefined) {
      if (!["true", "false", true, false].includes(isActive)) {
        return next(new AppError(400, "Invalid product status"));
      }

      updates.isActive = isActive === true || isActive === "true";
    }

    //handle new image upload
    if (req.file) {
      imageToUpdate = await uploadToCloudinary(
        req.file.buffer,
        "veraj/products",
      );

      updates.images = [
        {
          url: imageToUpdate.url,
          publicId: imageToUpdate.publicId,
        },
      ];
    }

    //test to ensure at least one update was supplied from the frontend
    if (Object.keys(updates).length === 0) {
      return next(new AppError(400, "No valid update fields provided"));
    }

    //update product
    const updatedProduct = await Product.findByIdAndUpdate(
      id,
      { $set: updates },
      { new: true, runValidators: true },
    );

    if (!updatedProduct) {
      return next(new AppError(404, "Product update not found"));
    }

    //Delete previous image after successful DB update to prevent stale product img
    if (imageToUpdate) {
      const oldPublicId = productFound.images?.[0]?.publicId;

      if (oldPublicId) {
        try {
          await cloudinary.uploader.destroy(oldPublicId);
        } catch (cleanupError) {
          return next(
            new AggregateError(
              [cleanupError],
              "Product updated successfully, but the old Cloudinary image could not be deleted",
            ),
          );
        }
      }
    }

    return res.status(200).json({
      status: "success",
      message: "Product updated successfully",
      time: new Date().toISOString(),
      data: { updatedProduct },
    });
  } catch (error) {
    if (imageToUpdate?.publicId) {
      try {
        await cloudinary.uploader.destroy(imageToUpdate.publicId);
      } catch (cleanupError) {
        return next(
          new AggregateError(
            [error, cleanupError],
            "Product update failed and new image cleanup also failed",
          ),
        );
      }
    }
    if (error.code === 11000) {
      return next(new AppError(409, "Product already exists"));
    }
    next(error);
  }
};

//DELETE PRODUCT
const deleteProduct = async function (req, res, next) {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return next(new AppError(400, "Invalid Product ID"));
    }

    const productFound = await Product.findById(id);

    if (!productFound) {
      return next(new AppError(404, "Product to delete not found"));
    }

    //find product image using its publicID
    const productImgPublicID = productFound.images?.[0]?.publicId;

    const deletedProduct = await Product.findByIdAndDelete(id);

    if (!deletedProduct) {
      return next(new AppError(404, "Product not found"));
    }

    //if image is found, delete product image using its publicID
    if (productImgPublicID) {
      try {
        const imgStatus = await cloudinary.uploader.destroy(productImgPublicID);
        if (imgStatus.result !== "ok" && imgStatus.result !== "not found") {
          throw new Error("Failed to delete image on Cloudinary");
        }
      } catch (cleanupError) {
        return next(
          new AggregateError(
            [cleanupError],
            "Product was deleted successfully, but its Cloudinary image cleanup failed",
          ),
        );
      }
    }

    return res.status(200).json({
      status: "success",
      message: "Product deleted successfully",
      time: new Date().toISOString(),
      data: { product: deletedProduct },
    });
  } catch (error) {
    next(error);
  }
};

export const adminProductController = {
  createProduct,
  updateProduct,
  deleteProduct,
};
