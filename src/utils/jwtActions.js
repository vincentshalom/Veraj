import jwt from "jsonwebtoken";
import { AppError } from "./AppError.js";

export const signJWT = function (id) {
  return jwt.sign({ id }, process.env.JWT_SECRET_KEY, {
    expiresIn: process.env.JWT_EXPIRES_IN,
  });
};

export const verifyJWT = function (token) {
  return new Promise((resolve, reject) => {
    jwt.verify(token, process.env.JWT_SECRET_KEY, (error, decoded) => {
      if (error) {
        reject(new AppError(405, error.message));
      }
      resolve(decoded);
    });
  });
};
