import multer from "multer";
import path from "path";
import crypto from "crypto";

const allowedMimeTypes = new Set([
  "image/png",
  "image/jpeg",
  "application/pdf",
  "text/plain",
  "text/csv",
  "application/zip"
]);

const storage = multer.diskStorage({
  destination: (_req, _file, callback) => {
    callback(null, "uploads");
  },

  filename: (_req, file, callback) => {
    const extension = path
      .extname(file.originalname)
      .toLowerCase();

    const storedName =
      `${Date.now()}-${crypto.randomUUID()}${extension}`;

    callback(null, storedName);
  }
});

const upload = multer({
  storage,

  limits: {
    fileSize: 10 * 1024 * 1024,
    files: 5
  },

  fileFilter: (_req, file, callback) => {
    if (!allowedMimeTypes.has(file.mimetype)) {
      return callback(
        new Error(
          "Only PNG, JPG, PDF, TXT, CSV and ZIP files are allowed"
        )
      );
    }

    callback(null, true);
  }
});

export default upload;