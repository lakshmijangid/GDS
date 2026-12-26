/**
 * Cloudinary wrapper.
 *
 * Env (Render / local .env):
 *   CLOUDINARY_CLOUD_NAME
 *   CLOUDINARY_API_KEY
 *   CLOUDINARY_API_SECRET
 * ya ek hi line mein:
 *   CLOUDINARY_URL=cloudinary://<key>:<secret>@<cloud_name>
 *
 * Config na ho to upload endpoints 503 dete hain — baaki site chalti rehti hai.
 */
import { v2 as cloudinary } from "cloudinary";

const ROOT = process.env.CLOUDINARY_FOLDER || "gajuu";

let configured = false;

if (process.env.CLOUDINARY_URL) {
  cloudinary.config({ secure: true });
  configured = Boolean(cloudinary.config().cloud_name);
} else if (
  process.env.CLOUDINARY_CLOUD_NAME &&
  process.env.CLOUDINARY_API_KEY &&
  process.env.CLOUDINARY_API_SECRET
) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true,
  });
  configured = true;
}

export const isCloudinaryReady = () => configured;

export const FOLDERS = {
  product: `${ROOT}/product`,
  review: `${ROOT}/reviews`,
  brand: `${ROOT}/brand`,
};

/**
 * Buffer ko Cloudinary par bhejta hai.
 * `quality: auto` + `fetch_format: auto` se WebP/AVIF apne aap serve hota hai.
 */
export function uploadBuffer(buffer, { folder = FOLDERS.product, maxSide = 1600 } = {}) {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: "image",
        overwrite: false,
        unique_filename: true,
        transformation: [
          { width: maxSide, height: maxSide, crop: "limit" },
          { quality: "auto:good", fetch_format: "auto" },
        ],
      },
      (err, result) => {
        if (err) return reject(err);
        resolve({
          url: result.secure_url,
          publicId: result.public_id,
          width: result.width,
          height: result.height,
          bytes: result.bytes,
          format: result.format,
        });
      }
    );
    stream.end(buffer);
  });
}

/** Cloudinary se image hatata hai. Fail ho to throw nahi karta — DB se hatna zaroori hai. */
export async function destroyImage(publicId) {
  if (!configured || !publicId) return { ok: false, skipped: true };
  try {
    const r = await cloudinary.uploader.destroy(publicId, { invalidate: true });
    return { ok: r.result === "ok" || r.result === "not found", result: r.result };
  } catch (err) {
    console.warn("[cloudinary] destroy failed:", publicId, err.message);
    return { ok: false, error: err.message };
  }
}

/**
 * Thumbnail URL — Cloudinary wale URL mein transformation daal deta hai.
 * Dusre (purane /images/...) URLs jaise ke taise wapas aate hain.
 */
export function thumbUrl(url, size = 400) {
  if (!url || !url.includes("/image/upload/")) return url;
  return url.replace("/image/upload/", `/image/upload/c_fill,w_${size},h_${size},q_auto,f_auto/`);
}

export default cloudinary;
