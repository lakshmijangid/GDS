/**
 * Multer — file memory mein leta hai, fir Cloudinary ko stream kar dete hain.
 * Disk par kuch nahi likhte (Render ka filesystem waise bhi ephemeral hai).
 */
import multer from "multer";
import { msg, langOf } from "../utils/messages.js";

const ALLOWED = new Set(["image/jpeg", "image/png", "image/webp", "image/avif", "image/heic", "image/heif"]);

export const MAX_FILE_MB = 8;

function makeUploader({ maxFiles = 6, maxMb = MAX_FILE_MB } = {}) {
  return multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: maxMb * 1024 * 1024, files: maxFiles },
    fileFilter: (req, file, cb) => {
      if (!ALLOWED.has(file.mimetype)) {
        const err = new Error("badImageType");
        err.code = "BAD_IMAGE_TYPE";
        return cb(err);
      }
      cb(null, true);
    },
  }).array("files", maxFiles);
}

/** Admin product photos — zyada files, badi size. */
export const productUpload = makeUploader({ maxFiles: 8, maxMb: 8 });

/** Customer review photos — kam aur chhoti. */
export const reviewUpload = makeUploader({ maxFiles: 4, maxMb: 6 });

/** Multer ki errors ko saaf, translated JSON mein badalta hai. */
export function handleUpload(uploader) {
  return (req, res, next) => {
    uploader(req, res, (err) => {
      if (!err) return next();
      const lang = langOf(req);
      if (err.code === "BAD_IMAGE_TYPE")
        return res.status(400).json({ message: msg("badImageType", lang) });
      if (err.code === "LIMIT_FILE_SIZE")
        return res.status(400).json({ message: msg("imageTooBig", lang, { mb: MAX_FILE_MB }) });
      if (err.code === "LIMIT_FILE_COUNT" || err.code === "LIMIT_UNEXPECTED_FILE")
        return res.status(400).json({ message: msg("tooManyImages", lang) });
      return next(err);
    });
  };
}
