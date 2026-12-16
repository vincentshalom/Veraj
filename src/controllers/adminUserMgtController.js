import mongoose from "mongoose";
import { User } from "../models/userModel.js";
import { AppError } from "../utils/AppError.js";
import { signJWT } from "../utils/jwtActions.js";

//CREATE NEW USER ACCOUNT
const createUser = async function (req, res, next) {
  console.log(`Admin creating User...`);
  try {
    const { firstName, lastName, email, password, role } = req.body;

    if (!firstName || !lastName || !email || !password || !role) {
      return next(new AppError(400, "Fields must not be empty"));
    }

    const user = await User.findOne({ email });

    if (user) {
      return next(new AppError(400, "User already exist"));
    }

    const newUser = await User.create({
      firstName,
      lastName,
      email,
      password,
      role,
    });
    console.log("admin create user");
    // newUser.password = undefined;

    return res.status(201).json({
      status: "success",
      message: "Account created successfully",
      time: new Date().toISOString(),
      // data: { newUser },
    });
  } catch (error) {
    next(error);
  }
};

//FETCH ALL USERS
const getAllUsers = async function (req, res, next) {
  try {
    const users = await User.find();

    return res.status(200).json({
      status: "success",
      time: new Date().toISOString(),
      count: users.length,
      data: { users },
    });
  } catch (error) {
    next(error);
  }
};

//FETCH A SINGLE USER
const getUser = async function (req, res, next) {
  try {
    const id = req.params.id;

    if (!id) {
      return next(new AppError(400, "Please provide a user ID"));
    }

    const user = await User.findById(id);

    console.log(user);

    if (!user) {
      return next(new AppError(404, "User not found"));
    }

    user.password = undefined;

    return res.status(200).json({
      status: "success",
      time: new Date().toISOString(),
      count: user.length,
      data: {
        user,
      },
    });
  } catch (error) {
    next(error);
  }
};

//DELETE USER ACCOUNT
const deleteUser = async function (req, res, next) {
  try {
    const { id } = req.params;

    console.log(await User.findById(id));

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return next(new AppError(404, "User ID not found"));
    }

    console.log(req.user._id, id);

    if (String(req.user._id) === String(id)) {
      return next(new AppError(400, "You cannot delete your account"));
    }

    const user = await User.findByIdAndDelete(id);

    if (!user) {
      return next(new AppError(404, "User account not found"));
    }

    return res.status(201).json({
      status: "success",
      message: "Account deleted successfully",
      time: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
};

export const adminUserMgt = {
  getAllUsers,
  getUser,
  createUser,
  deleteUser,
};
