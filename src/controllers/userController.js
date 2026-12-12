import { User } from "../models/userModel.js";
import { AppError } from "../utils/AppError.js";
import { signJWT } from "../utils/jwtActions.js";

//UPDATE CURRENTLY LOGGED IN USER PROFILE
const updateMe = async function (req, res, next) {
  try {
    if (!req.user?._id) {
      return next(new AppError(400, "please login to update your profile"));
    }

    const { firstName, lastName, email } = req.body;

    if (!firstName || !lastName || !email) {
      return next(new AppError(400, "fields must not be left blank"));
    }

    const user = await User.findById(req.user._id);

    if (!user) {
      return next(new AppError(404, "User not found"));
    }

    user.firstName = firstName;
    user.lastName = lastName;
    user.email = email;

    const updatedUser = await user.save();

    return res.status(201).json({
      status: "success",
      message: "Account updated successfully",
      time: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
};

export const users = {
  updateMe,
};
