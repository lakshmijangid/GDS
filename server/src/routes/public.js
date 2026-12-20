import { Router } from "express";
import Product from "../models/Product.js";
import Review from "../models/Review.js";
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

    const reviews = await Review.find({ isApproved: true })
      .sort({ isFeatured: -1, createdAt: -1 })
      .limit(12)
      .lean();

    const agg = await Review.aggregate([
      { $match: { isApproved: true } },
      { $group: { _id: null, avg: { $avg: "$rating" }, count: { $sum: 1 } } },
    ]);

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
      rating: { avg: agg[0]?.avg ? Number(agg[0].avg.toFixed(1)) : 0, count: agg[0]?.count || 0 },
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

/** Review submit (admin approve karega) */
router.post(
  "/reviews",
  ah(async (req, res) => {
    const lang = langOf(req);
    const { name, city, rating, title, body } = req.body;
    const { ok, fields } = checkRequired(req.body, ["name", "rating", "body"], msg("fieldRequired", lang));
    if (!ok) throw Object.assign(bad(msg("formInvalid", lang)), { fields });

    const r = Number(rating);
    if (!(r >= 1 && r <= 5)) throw bad(msg("badRating", lang));

    const product = await Product.findOne({ isActive: true }).select("_id");
    await Review.create({
      product: product?._id,
      name: String(name).slice(0, 60),
      city: String(city || "").slice(0, 60),
      rating: r,
      title: String(title || "").slice(0, 100),
      body: String(body).slice(0, 1000),
      isApproved: false,
    });

    res.status(201).json({ message: msg("reviewThanks", lang) });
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
