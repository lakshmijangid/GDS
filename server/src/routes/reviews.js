import { Router } from "express";
import crypto from "node:crypto";
import jwt from "jsonwebtoken";
import rateLimit from "express-rate-limit";

import Review, { publicReview } from "../models/Review.js";
import Product from "../models/Product.js";
import Order from "../models/Order.js";
import { ah } from "../middleware/error.js";
import { bad } from "../utils/validate.js";
import { msg, langOf } from "../utils/messages.js";
import { isCloudinaryReady, uploadBuffer, FOLDERS } from "../utils/cloudinary.js";
import { reviewUpload, handleUpload } from "../middleware/upload.js";

const router = Router();

/* ------------------------------------------------------------------ *
 * Helpers
 * ------------------------------------------------------------------ */

/** Kachcha IP kabhi store nahi karte — sirf uska hash. */
const SALT = process.env.JWT_SECRET || "gajuu-dev-salt";
const hashOf = (req) =>
  crypto.createHash("sha256").update(`${SALT}:${req.ip || ""}`).digest("hex").slice(0, 32);

const SORTS = {
  recent: { isFeatured: -1, createdAt: -1 },
  helpful: { helpfulCount: -1, createdAt: -1 },
  highest: { rating: -1, createdAt: -1 },
  lowest: { rating: 1, createdAt: -1 },
  photos: { createdAt: -1 },
};

/** Verified-buyer token — 45 min chalta hai. */
const signReviewToken = (order) =>
  jwt.sign(
    { oid: String(order._id), on: order.orderNumber, kind: "review" },
    process.env.JWT_SECRET,
    { expiresIn: "45m" }
  );

function readReviewToken(token) {
  if (!token) return null;
  try {
    const p = jwt.verify(token, process.env.JWT_SECRET);
    return p?.kind === "review" ? p : null;
  } catch {
    return null;
  }
}

/* ------------------------------------------------------------------ *
 * Rate limits
 * ------------------------------------------------------------------ */

/* Demo/in-memory mode (npm run demo) mein limits off — smoke tests chal sakein.
   Production mein USE_MEMORY_DB kabhi "true" nahi hota, isliye limits lagi rehti hain. */
const demoMode = () => process.env.USE_MEMORY_DB === "true";

const writeLimit = rateLimit({
  skip: demoMode,
  windowMs: 60 * 60 * 1000,
  max: 6,
  handler: (req, res) => res.status(429).json({ message: msg("tooMany", langOf(req)) }),
  standardHeaders: true,
  legacyHeaders: false,
});

const uploadLimit = rateLimit({
  skip: demoMode,
  windowMs: 60 * 60 * 1000,
  max: 20,
  handler: (req, res) => res.status(429).json({ message: msg("tooMany", langOf(req)) }),
  standardHeaders: true,
  legacyHeaders: false,
});

const voteLimit = rateLimit({
  skip: demoMode,
  windowMs: 10 * 60 * 1000,
  max: 40,
  handler: (req, res) => res.status(429).json({ message: msg("tooMany", langOf(req)) }),
  standardHeaders: true,
  legacyHeaders: false,
});

/* ------------------------------------------------------------------ *
 * GET /api/reviews  — list + summary
 * ------------------------------------------------------------------ */

router.get(
  "/",
  ah(async (req, res) => {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(24, Math.max(1, Number(req.query.limit) || 6));
    const sort = SORTS[req.query.sort] ? req.query.sort : "recent";

    const filter = { isApproved: true };
    const rating = Number(req.query.rating);
    if (rating >= 1 && rating <= 5) filter.rating = rating;
    if (req.query.withPhotos === "1") filter["images.0"] = { $exists: true };
    if (req.query.verified === "1") filter.isVerified = true;

    const [rows, total, summary] = await Promise.all([
      Review.find(filter)
        .sort(SORTS[sort])
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      Review.countDocuments(filter),
      buildSummary(),
    ]);

    res.json({
      reviews: rows.map(publicReview),
      total,
      page,
      pages: Math.ceil(total / limit) || 1,
      hasMore: page * limit < total,
      summary,
    });
  })
);

/** Average, total, 1-5 ka breakdown, photo aur verified counts. */
async function buildSummary() {
  const [agg] = await Review.aggregate([
    { $match: { isApproved: true } },
    {
      $group: {
        _id: null,
        avg: { $avg: "$rating" },
        count: { $sum: 1 },
        verified: { $sum: { $cond: ["$isVerified", 1, 0] } },
        photos: { $sum: { $cond: [{ $gt: [{ $size: { $ifNull: ["$images", []] } }, 0] }, 1, 0] } },
        r5: { $sum: { $cond: [{ $eq: ["$rating", 5] }, 1, 0] } },
        r4: { $sum: { $cond: [{ $eq: ["$rating", 4] }, 1, 0] } },
        r3: { $sum: { $cond: [{ $eq: ["$rating", 3] }, 1, 0] } },
        r2: { $sum: { $cond: [{ $eq: ["$rating", 2] }, 1, 0] } },
        r1: { $sum: { $cond: [{ $eq: ["$rating", 1] }, 1, 0] } },
      },
    },
  ]);

  return {
    avg: agg?.avg ? Number(agg.avg.toFixed(1)) : 0,
    count: agg?.count || 0,
    verifiedCount: agg?.verified || 0,
    photoCount: agg?.photos || 0,
    distribution: {
      5: agg?.r5 || 0,
      4: agg?.r4 || 0,
      3: agg?.r3 || 0,
      2: agg?.r2 || 0,
      1: agg?.r1 || 0,
    },
  };
}

/* ------------------------------------------------------------------ *
 * GET /api/reviews/photos — customer photo strip
 * ------------------------------------------------------------------ */

router.get(
  "/photos",
  ah(async (req, res) => {
    const limit = Math.min(40, Math.max(1, Number(req.query.limit) || 12));
    const rows = await Review.find({ isApproved: true, "images.0": { $exists: true } })
      .sort({ createdAt: -1 })
      .limit(limit)
      .select("images name rating")
      .lean();

    const photos = [];
    for (const r of rows) {
      for (const img of r.images || []) {
        photos.push({
          url: img.url,
          width: img.width,
          height: img.height,
          reviewId: r._id,
          name: r.name,
          rating: r.rating,
        });
        if (photos.length >= limit) break;
      }
      if (photos.length >= limit) break;
    }
    res.json({ photos });
  })
);

/* ------------------------------------------------------------------ *
 * POST /api/reviews/verify-order — "verified buyer" banne ke liye
 * ------------------------------------------------------------------ */

router.post(
  "/verify-order",
  writeLimit,
  ah(async (req, res) => {
    const lang = langOf(req);
    const orderNumber = String(req.body.orderNumber || "").trim().toUpperCase();
    const phone = String(req.body.phone || "").trim();
    if (!orderNumber || !phone) throw bad(msg("trackFields", lang));

    const order = await Order.findOne({ orderNumber, "customer.phone": phone }).lean();
    if (!order) return res.status(404).json({ message: msg("orderNotFound", lang) });

    if (order.status !== "delivered")
      return res.status(409).json({ message: msg("orderNotDelivered", lang), status: order.status });

    if (order.reviewedAt)
      return res.status(409).json({ message: msg("orderAlreadyReviewed", lang) });

    res.json({
      message: msg("orderVerified", lang),
      token: signReviewToken(order),
      buyer: {
        name: order.customer.name,
        city: order.address?.city || "",
        orderNumber: order.orderNumber,
        variantLabel: order.items?.[0]?.variantLabel || "",
        productName: order.items?.[0]?.name || "",
      },
    });
  })
);

/* ------------------------------------------------------------------ *
 * POST /api/reviews/images — review ki photos Cloudinary par
 * ------------------------------------------------------------------ */

router.post(
  "/images",
  uploadLimit,
  handleUpload(reviewUpload),
  ah(async (req, res) => {
    const lang = langOf(req);
    if (!isCloudinaryReady()) return res.status(503).json({ message: msg("uploadsOff", lang) });

    const files = req.files || [];
    if (!files.length) throw bad(msg("noFiles", lang));

    try {
      const images = await Promise.all(
        files.map((f) => uploadBuffer(f.buffer, { folder: FOLDERS.review, maxSide: 1400 }))
      );
      res.status(201).json({ images, message: msg("uploadDone", lang) });
    } catch (err) {
      console.error("[reviews/images]", err.message);
      return res.status(502).json({ message: msg("uploadFailed", lang) });
    }
  })
);

/* ------------------------------------------------------------------ *
 * POST /api/reviews — review likhna
 * ------------------------------------------------------------------ */

router.post(
  "/",
  writeLimit,
  ah(async (req, res) => {
    const lang = langOf(req);
    const { name, city, rating, title, body, images, token } = req.body;

    const r = Number(rating);
    if (!(r >= 1 && r <= 5)) throw bad(msg("badRating", lang));

    const text = String(body || "").trim();
    if (text.length < 10) throw bad(msg("reviewBodyShort", lang), { body: msg("reviewBodyShort", lang) });

    /* --- verified buyer? --- */
    let order = null;
    let verified = false;
    if (token) {
      const payload = readReviewToken(token);
      if (!payload) throw Object.assign(bad(msg("reviewTokenBad", lang)), { status: 410 });

      order = await Order.findById(payload.oid);
      if (!order) throw Object.assign(bad(msg("orderNotFoundShort", lang)), { status: 404 });
      if (order.reviewedAt)
        return res.status(409).json({ message: msg("orderAlreadyReviewed", lang) });
      verified = order.status === "delivered";
    }

    const who = String(name || order?.customer?.name || "").trim();
    if (!who) throw bad(msg("reviewFieldsRequired", lang), { name: msg("fieldRequired", lang) });

    /* --- photos: sirf hamare Cloudinary ke URLs lete hain --- */
    const safeImages = (Array.isArray(images) ? images : [])
      .slice(0, 4)
      .filter((i) => i && typeof i.url === "string" && /^https:\/\/res\.cloudinary\.com\//.test(i.url))
      .map((i) => ({
        url: i.url,
        publicId: String(i.publicId || "").slice(0, 200),
        width: Number(i.width) || 0,
        height: Number(i.height) || 0,
      }));

    const product = await Product.findOne({ isActive: true }).select("_id");

    /* Verified buyer ka review seedha live — usne sach mein khareeda hai.
       Baaki sab admin ke approve karne ke baad dikhte hain. */
    const isApproved = verified;

    const review = await Review.create({
      product: product?._id,
      name: who.slice(0, 60),
      city: String(city || order?.address?.city || "").slice(0, 60),
      rating: r,
      title: String(title || "").slice(0, 100),
      body: text.slice(0, 1500),
      images: safeImages,
      order: order?._id,
      orderNumber: order?.orderNumber || "",
      variantLabel: order?.items?.[0]?.variantLabel || "",
      isVerified: verified,
      isApproved,
      lang: lang === "hi" ? "hi" : "en",
      ipHash: hashOf(req),
    });

    if (order) {
      order.reviewedAt = new Date();
      await order.save();
    }

    res.status(201).json({
      message: msg(isApproved ? "reviewLive" : "reviewPending", lang),
      approved: isApproved,
      review: publicReview(review.toObject()),
    });
  })
);

/* ------------------------------------------------------------------ *
 * POST /api/reviews/:id/helpful
 * ------------------------------------------------------------------ */

router.post(
  "/:id/helpful",
  voteLimit,
  ah(async (req, res) => {
    const lang = langOf(req);
    const voter = hashOf(req);

    const review = await Review.findOne({ _id: req.params.id, isApproved: true }).select("+voters");
    if (!review) throw Object.assign(new Error(msg("reviewNotFound", lang)), { status: 404 });

    if (review.voters.includes(voter))
      return res.status(409).json({ message: msg("alreadyVoted", lang), helpfulCount: review.helpfulCount });

    review.voters.push(voter);
    if (review.voters.length > 5000) review.voters = review.voters.slice(-5000);
    review.helpfulCount += 1;
    await review.save();

    res.json({ message: msg("thanksForVote", lang), helpfulCount: review.helpfulCount });
  })
);

/* ------------------------------------------------------------------ *
 * POST /api/reviews/:id/report
 * ------------------------------------------------------------------ */

router.post(
  "/:id/report",
  voteLimit,
  ah(async (req, res) => {
    const lang = langOf(req);
    const who = hashOf(req);

    const review = await Review.findById(req.params.id).select("+reporters");
    if (!review) throw Object.assign(new Error(msg("reviewNotFound", lang)), { status: 404 });

    if (!review.reporters.includes(who)) {
      review.reporters.push(who);
      review.reportCount += 1;
      await review.save();
    }
    res.json({ message: msg("reviewReported", lang) });
  })
);

export default router;
