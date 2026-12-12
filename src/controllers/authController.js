import crypto from "crypto";
import { AppError } from "../utils/AppError.js";
import { User } from "../models/userModel.js";
import { signJWT } from "../utils/jwtActions.js";
import { sendEmail } from "../services/emailService.js";

const signup = async function (req, res, next) {
  try {
    const { firstName, lastName, email, password, role } = req.body;

    if (!firstName || !lastName || !email || !password || !role) {
      return next(new AppError(400, "Fields must not be empty"));
    }

    const userExist = await User.findOne({ email });

    if (userExist) {
      return next(new AppError(400, "Provide another email"));
    }

    const newUser = await User.create({
      firstName,
      lastName,
      email,
      password,
      role,
    });

    newUser.password = undefined;

    const token = signJWT(newUser._id);

    return res.status(201).json({
      status: "success",
      message: "Account created successfully",
      token,
      data: { newUser },
    });
  } catch (error) {
    return next(error);
  }
};

const login = async function (req, res, next) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return next(new AppError(400, "Wrong username or password"));
    }

    const user = await User.findOne({ email }).select("+password");

    if (!user || !(await user.correctPassword(password, user.password))) {
      return next(new AppError(404, "User not found"));
    }

    const token = signJWT(user._id);

    user.password = undefined;

    return res.status(200).json({
      status: "success",
      token,
      data: { user },
    });
  } catch (error) {
    return next(error);
  }
};

const forgotPassword = async function (req, res, next) {
  const { email } = req.body;

  if (!email) {
    return next(new AppError(400, "Pleaase provide a valid email"));
  }

  const user = await User.findOne({ email });

  if (!user) {
    return next(new AppError(404, "Email not found"));
  }

  const passwordResetToken = await user.forgotPasswordHandler();

  await user.save({ validateBeforeSave: false });
  try {
    const resetUrl = `${req.protocol}://${req.get("host")}/api/v1/users/resetPassword/${passwordResetToken}`;

    const options = {
      from: "veraj@gmail.com",
      to: user.email,
      subject: "Reset your password (Token expires in 10mins)",
      text: `Forgot your password? Click here to reset it: ${resetUrl}\n\nIf you did not request this, please ignore this email.`,
    };

    await sendEmail(options);

    return res.status(200).json({
      status: "success",
      message: "Email sent successful",
    });
  } catch (error) {
    user.passwordResetToken = undefined;
    user.passwordResetTokenExpiresIn = undefined;
    await user.save({ validateBeforeSave: false });
    return next(new AppError(400, error.message));
  }
};

const resetPassword = async function (req, res, next) {
  try {
    //check for reset token
    const token = req.param.token;

    if (!passwordResetToken) {
      return next(new AppError(400, "Reset token not found"));
    }
    //Hash the token so as to use it to find user with same token
    const hashedToken = crypto
      .createHash("sha256")
      .update(hashedToken)
      .digest("hex");

    //find user with the reset token
    const user = await User.findOne({
      passwordResetToken: hashedToken,
      passwordResetTokenExpiresIn: { $gte: Date.now() },
    });

    //test if a user was found
    if (!user) {
      return next(new AppError(404, "User not found"));
    }

    //change user old password to new password,validate and save
    user.password = req.body.password;
    await user.save({ validateBeforeSave: true });

    //create new jwt and send to the frontend with user data
    const newToken = signJWT(user._id);
    user.password = undefined;

    return res.status(200).json({
      status: "success",
      message: "password update successful",
      token: newToken,
    });
  } catch (error) {
    return next(error);
  }
};

export const auth = { login, signup, forgotPassword, resetPassword };
