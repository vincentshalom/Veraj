import { AppError } from "../utils/AppError.js";
import { verifyJWT } from "../utils/jwtActions.js";
import { User } from "../models/userModel.js";

export const authenticate = async function (req, res, next) {
  try {
    let token = undefined;
    if (
      !req.headers.authorization ||
      !req.headers.authorization.startsWith("Bearer")
    ) {
      return next(new AppError(400, "Please login to be authenticated"));
    }

    token = req.headers.authorization.split(" ")[1];

    if (!token)
      return next(new AppError(404, "Please log in with your account"));

    const { id, iat } = await verifyJWT(token);

    if (!id) return next(new AppError(404, "User ID not found"));

    const user = await User.findById(id);

    if (!user || (await user.passwordChangedAfterTokenIssued(iat))) {
      return next(new AppError(404, "User with ID not found"));
    }

    req.user = user;
    next();
  } catch (error) {
    next(error);
  }
};

export const authorise = function (...role) {
  return function (req, res, next) {
    if (!req.user) {
      return next(
        new AppError(404, "You must be logged in to access this resource"),
      );
    }

    if (!role.includes(req.user.role)) {
      return next(
        new AppError(401, "You are not authorised to access this resource"),
      );
    }
    next();
  };
};

export const authMiddleware = { authenticate, authorise };
