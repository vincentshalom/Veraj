import multer from "multer";
import { AppError } from "../utils/AppError.js";

//create and store files temporarily in memory
const multerStorage = multer.memoryStorage();

//create a filter function
const multerFilter = function (req, file, cb) {
  const allowedTypes = ["image/jpeg", "image/png", "image/webp", "image/jpg"];
  if (allowedTypes.includes(file.mimetype)) {
    return cb(null, true);
  }
  return cb(new AppError("File type not supported", 400), false);
};

//connect both to multer upload
const upload = multer({
  storage: multerStorage,
  fileFilter: multerFilter,
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
});

const uploadImgMiddleware = upload.single("photo");

export default uploadImgMiddleware;
