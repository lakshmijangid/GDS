import { Router } from "express";
import Product from "../models/Product.js";
import Review, { publicReview } from "../models/Review.js";
import Enquiry from "../models/Enquiry.js";
import Settings from "../models/Settings.js";
import { ah, } from "../middleware/error.js";
import { isPhone, isPincode, bad, checkRequired } from "../utils/validate.js";
import { msg, langOf } from "../utils/messages.js";

const router = Router();

/** Landing page ka saara data ek hi call mein */
router.get(
  "/product",
  ah(async (req, res) => {
    const [product, settings] = await Promise.all([
      Product.findOne({ isActive: true }).lean(),
      Settings.get(),
    ]);
    if (!product) return res.status(404).json({ message: msg("noLiveProduct", langOf(req)) });

    // Pehla page + poora summary — page load par reviews turant dikh jaayein.
    const [reviewRows, agg] = await Promise.all([
      Review.find({ isApproved: true })
        .sort({ isFeatured: -1, createdAt: -1 })
        .limit(6)
        .lean(),
      Review.aggregate([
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
      ]),
    ]);

    const a = agg[0];
    const summary = {
      avg: a?.avg ? Number(a.avg.toFixed(1)) : 0,
      count: a?.count || 0,
      verifiedCount: a?.verified || 0,
      photoCount: a?.photos || 0,
      distribution: { 5: a?.r5 || 0, 4: a?.r4 || 0, 3: a?.r3 || 0, 2: a?.r2 || 0, 1: a?.r1 || 0 },
    };
    const reviews = reviewRows.map(publicReview);

    res.json({
      product,
      settings: {
        brandName: settings.brandName,
        announcement: settings.announcement,
        announcementHi: settings.announcementHi,
        phone: settings.phone,
        whatsapp: settings.whatsapp,
        email: settings.email,
        addressText: settings.addressText,
        shippingFee: settings.shippingFee,
        freeShippingAbove: settings.freeShippingAbove,
        codExtraFee: settings.codExtraFee,
        codEnabled: settings.codEnabled,
        onlinePaymentEnabled: settings.onlinePaymentEnabled,
        socials: settings.socials,
      },
      reviews,
      reviewSummary: summary,
      rating: { avg: summary.avg, count: summary.count },
    });
  })
);

/** Pincode serviceability */
router.post(
  "/pincode/check",
  ah(async (req, res) => {
    const lang = langOf(req);
    const pincode = String(req.body.pincode || "").trim();
    if (!isPincode(pincode)) throw bad(msg("badPincode", lang));

    const s = await Settings.get();
    if (s.nonServiceablePincodes.includes(pincode)) {
      return res.json({ serviceable: false, pincode, message: msg("notServiceable", lang) });
    }
    if (s.servicePincodes.length && !s.servicePincodes.includes(pincode)) {
      return res.json({ serviceable: false, pincode, message: msg("notServiceable", lang) });
    }
    const days = 3 + (Number(pincode[0]) % 3);
    res.json({
      serviceable: true,
      pincode,
      etaDays: days,
      message: msg("deliveryAvailable", lang, { from: days, to: days + 2 }),
    });
  })
);

/** Contact / bulk enquiry */
router.post(
  "/enquiries",
  ah(async (req, res) => {
    const lang = langOf(req);
    const { name, phone, city, message, quantity, type } = req.body;
    const { ok, fields } = checkRequired(req.body, ["name", "phone"], msg("fieldRequired", lang));
    if (!ok) throw Object.assign(bad(msg("nameAndPhone", lang)), { fields });
    if (!isPhone(phone)) throw bad(msg("badPhone", lang), { phone: msg("badPhone", lang) });

    await Enquiry.create({
      type: type === "bulk" ? "bulk" : "contact",
      name: String(name).slice(0, 60),
      phone: String(phone).trim(),
      city: String(city || "").slice(0, 60),
      quantity: Math.max(1, Number(quantity) || 1),
      message: String(message || "").slice(0, 1000),
    });

    res.status(201).json({ message: msg("enquiryThanks", lang) });
  })
);

export default router;
