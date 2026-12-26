import { Router } from "express";
import Product from "../models/Product.js";
import Order, { ORDER_STATUSES } from "../models/Order.js";
import Review from "../models/Review.js";
import Enquiry from "../models/Enquiry.js";
import Settings from "../models/Settings.js";
import { requireAdmin } from "../middleware/auth.js";
import { ah } from "../middleware/error.js";
import { bad } from "../utils/validate.js";
import { msg, langOf } from "../utils/messages.js";
import { isCloudinaryReady, uploadBuffer, destroyImage, FOLDERS } from "../utils/cloudinary.js";
import { productUpload, handleUpload } from "../middleware/upload.js";

const router = Router();
router.use(requireAdmin);

/* ------------------------------ DASHBOARD ------------------------------ */

router.get(
  "/stats",
  ah(async (req, res) => {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

    const [
      totalOrders,
      todayOrders,
      pendingOrders,
      deliveredOrders,
      revenueAgg,
      monthRevenueAgg,
      pendingReviews,
      newEnquiries,
      product,
      recent,
    ] = await Promise.all([
      Order.countDocuments({}),
      Order.countDocuments({ createdAt: { $gte: today } }),
      Order.countDocuments({ status: { $in: ["placed", "confirmed", "packed"] } }),
      Order.countDocuments({ status: "delivered" }),
      Order.aggregate([
        { $match: { status: { $ne: "cancelled" } } },
        { $group: { _id: null, sum: { $sum: "$total" } } },
      ]),
      Order.aggregate([
        { $match: { status: { $ne: "cancelled" }, createdAt: { $gte: monthStart } } },
        { $group: { _id: null, sum: { $sum: "$total" } } },
      ]),
      Review.countDocuments({ isApproved: false }),
      Enquiry.countDocuments({ isHandled: false }),
      Product.findOne({ isActive: true }).lean(),
      Order.find({}).sort({ createdAt: -1 }).limit(8).lean(),
    ]);

    // Pichle 14 din ka chart data
    const chartStart = new Date(today);
    chartStart.setDate(chartStart.getDate() - 13);
    const daily = await Order.aggregate([
      { $match: { createdAt: { $gte: chartStart }, status: { $ne: "cancelled" } } },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
          orders: { $sum: 1 },
          revenue: { $sum: "$total" },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    const series = [];
    for (let i = 0; i < 14; i++) {
      const d = new Date(chartStart);
      d.setDate(d.getDate() + i);
      const key = d.toISOString().slice(0, 10);
      const hit = daily.find((x) => x._id === key);
      series.push({ date: key, orders: hit?.orders || 0, revenue: hit?.revenue || 0 });
    }

    res.json({
      totalOrders,
      todayOrders,
      pendingOrders,
      deliveredOrders,
      revenue: revenueAgg[0]?.sum || 0,
      monthRevenue: monthRevenueAgg[0]?.sum || 0,
      pendingReviews,
      newEnquiries,
      stock: (product?.variants || []).reduce((sum, v) => sum + (v.stock || 0), 0),
      lowStock: (product?.variants || []).filter((v) => v.stock > 0 && v.stock <= 5),
      series,
      recentOrders: recent,
    });
  })
);

/* -------------------------------- ORDERS -------------------------------- */

router.get(
  "/orders",
  ah(async (req, res) => {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(100, Number(req.query.limit) || 20);
    const { status, q } = req.query;

    const filter = {};
    if (status && ORDER_STATUSES.includes(status)) filter.status = status;
    if (q) {
      const rx = new RegExp(String(q).trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
      filter.$or = [
        { orderNumber: rx },
        { "customer.name": rx },
        { "customer.phone": rx },
        { "address.city": rx },
        { "address.pincode": rx },
      ];
    }

    const [orders, total] = await Promise.all([
      Order.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
      Order.countDocuments(filter),
    ]);

    res.json({ orders, total, page, pages: Math.ceil(total / limit) || 1 });
  })
);

router.get(
  "/orders/export.csv",
  ah(async (req, res) => {
    const orders = await Order.find({}).sort({ createdAt: -1 }).limit(5000).lean();
    const head = [
      "Order Number","Date","Name","Phone","Alt Phone","Email","Address","Landmark",
      "City","State","Pincode","Product","Variant","Qty","Subtotal","Shipping",
      "Total","Payment","Status","Courier","Tracking ID","Note",
    ];
    const esc = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const rows = orders.map((o) =>
      [
        o.orderNumber,
        new Date(o.createdAt).toLocaleString("en-IN"),
        o.customer.name, o.customer.phone, o.customer.altPhone, o.customer.email,
        o.address.line1, o.address.landmark, o.address.city, o.address.state, o.address.pincode,
        o.items[0]?.name, o.items[0]?.variantLabel, o.items[0]?.qty,
        o.subtotal, o.shipping, o.total,
        o.paymentMethod.toUpperCase(), o.status, o.courier, o.trackingId, o.adminNote,
      ].map(esc).join(",")
    );

    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="gds-orders-${new Date().toISOString().slice(0, 10)}.csv"`
    );
    res.send("﻿" + [head.map(esc).join(","), ...rows].join("\n"));
  })
);

router.get(
  "/orders/:id",
  ah(async (req, res) => {
    const order = await Order.findById(req.params.id).lean();
    if (!order) throw Object.assign(new Error(msg("orderNotFoundShort", langOf(req))), { status: 404 });
    res.json({ order });
  })
);

router.patch(
  "/orders/:id",
  ah(async (req, res) => {
    const { status, courier, trackingId, adminNote, paymentStatus, note } = req.body;
    const order = await Order.findById(req.params.id);
    if (!order) throw Object.assign(new Error(msg("orderNotFoundShort", langOf(req))), { status: 404 });

    if (status && status !== order.status) {
      if (!ORDER_STATUSES.includes(status)) throw bad(msg("badStatus", langOf(req)));

      // Cancel hone par stock wapas
      if (status === "cancelled" && order.status !== "cancelled") {
        const product = await Product.findById(order.items[0]?.product);
        if (product && order.items[0]?.variantId) {
          const v = product.variants.id(order.items[0].variantId);
          if (v) {
            v.stock += order.items[0].qty;
            product.inStock = true;
            await product.save();
          }
        }
      }

      order.status = status;
      order.statusHistory.push({ status, note: note || "", at: new Date() });
      if (status === "delivered") order.paymentStatus = "paid";
    }

    if (courier !== undefined) order.courier = String(courier).slice(0, 80);
    if (trackingId !== undefined) order.trackingId = String(trackingId).slice(0, 120);
    if (adminNote !== undefined) order.adminNote = String(adminNote).slice(0, 1000);
    if (paymentStatus && ["pending", "paid", "refunded"].includes(paymentStatus))
      order.paymentStatus = paymentStatus;

    await order.save();
    res.json({ message: msg("orderUpdated", langOf(req)), order });
  })
);

/* ------------------------------- PRODUCT -------------------------------- */

router.get(
  "/product",
  ah(async (req, res) => {
    const product = await Product.findOne({}).sort({ createdAt: 1 }).lean();
    res.json({ product });
  })
);

router.put(
  "/product/:id",
  ah(async (req, res) => {
    const allowed = [
      "name","tagline","price","mrp","shortDescription","description","images","videoUrl",
      "highlights","features","specs","faqs","variants","warrantyMonths","returnDays",
      "isActive","inStock","hi",
    ];
    const product = await Product.findById(req.params.id);
    if (!product) throw Object.assign(new Error(msg("productNotFound", langOf(req))), { status: 404 });

    for (const key of allowed) {
      if (req.body[key] !== undefined) product[key] = req.body[key];
    }
    await product.save();
    res.json({ message: msg("productSaved", langOf(req)), product });
  })
);

/* -------------------------------- UPLOADS ------------------------------- */

/** Ek ya kai photos Cloudinary par. Admin panel ka uploader yahi call karta hai. */
router.post(
  "/uploads",
  handleUpload(productUpload),
  ah(async (req, res) => {
    const lang = langOf(req);
    if (!isCloudinaryReady()) return res.status(503).json({ message: msg("uploadsOff", lang) });

    const files = req.files || [];
    if (!files.length) throw bad(msg("noFiles", lang));

    const folder = req.query.folder === "brand" ? FOLDERS.brand : FOLDERS.product;

    try {
      const images = await Promise.all(files.map((f) => uploadBuffer(f.buffer, { folder })));
      res.status(201).json({ images, message: msg("uploadDone", lang) });
    } catch (err) {
      console.error("[admin/uploads]", err.message);
      return res.status(502).json({ message: msg("uploadFailed", lang) });
    }
  })
);

/** Cloudinary se photo hatana. publicId mein slash hote hain, isliye query param. */
router.delete(
  "/uploads",
  ah(async (req, res) => {
    const lang = langOf(req);
    const publicId = String(req.query.publicId || "").trim();
    if (!publicId) throw bad(msg("noFiles", lang));
    await destroyImage(publicId);
    res.json({ message: msg("imageDeleted", lang) });
  })
);

router.get(
  "/uploads/status",
  ah(async (req, res) => {
    res.json({ ready: isCloudinaryReady() });
  })
);

/* -------------------------------- REVIEWS ------------------------------- */

router.get(
  "/reviews",
  ah(async (req, res) => {
    const { status } = req.query;
    const filter = {};
    if (status === "pending") filter.isApproved = false;
    if (status === "approved") filter.isApproved = true;
    if (status === "verified") filter.isVerified = true;
    if (status === "photos") filter["images.0"] = { $exists: true };
    if (status === "reported") filter.reportCount = { $gt: 0 };

    const [reviews, counts] = await Promise.all([
      Review.find(filter).sort({ createdAt: -1 }).limit(300).lean(),
      Promise.all([
        Review.countDocuments({}),
        Review.countDocuments({ isApproved: false }),
        Review.countDocuments({ isApproved: true }),
        Review.countDocuments({ isVerified: true }),
        Review.countDocuments({ "images.0": { $exists: true } }),
        Review.countDocuments({ reportCount: { $gt: 0 } }),
      ]),
    ]);

    const [all, pending, approved, verified, photos, reported] = counts;
    res.json({ reviews, counts: { all, pending, approved, verified, photos, reported } });
  })
);

router.patch(
  "/reviews/:id",
  ah(async (req, res) => {
    const lang = langOf(req);
    const review = await Review.findById(req.params.id);
    if (!review) throw Object.assign(new Error(msg("reviewNotFound", lang)), { status: 404 });

    const b = req.body;
    if (b.isApproved !== undefined) review.isApproved = !!b.isApproved;
    if (b.isFeatured !== undefined) review.isFeatured = !!b.isFeatured;
    if (b.isVerified !== undefined) review.isVerified = !!b.isVerified;
    if (b.rejectedReason !== undefined) review.rejectedReason = String(b.rejectedReason).slice(0, 300);
    if (b.titleHi !== undefined) review.titleHi = String(b.titleHi).slice(0, 100);
    if (b.bodyHi !== undefined) review.bodyHi = String(b.bodyHi).slice(0, 1500);
    if (b.clearReports) {
      review.reportCount = 0;
      review.reporters = [];
    }

    if (b.reply !== undefined) {
      const text = String(b.reply?.text ?? b.reply ?? "").slice(0, 800);
      if (text.trim()) {
        review.reply = {
          text,
          textHi: String(b.reply?.textHi || review.reply?.textHi || "").slice(0, 800),
          at: new Date(),
        };
      } else {
        review.reply = { text: "", textHi: "", at: undefined };
      }
    }

    await review.save();
    res.json({ message: msg(b.reply !== undefined ? "replySaved" : "reviewUpdated", lang), review });
  })
);

/** Ek saath kai reviews approve/hide/delete. */
router.post(
  "/reviews/bulk",
  ah(async (req, res) => {
    const lang = langOf(req);
    const ids = (Array.isArray(req.body.ids) ? req.body.ids : []).slice(0, 300);
    const action = req.body.action;
    if (!ids.length) throw bad(msg("notFound", lang));

    if (action === "approve") await Review.updateMany({ _id: { $in: ids } }, { isApproved: true });
    else if (action === "hide") await Review.updateMany({ _id: { $in: ids } }, { isApproved: false });
    else if (action === "delete") {
      const rows = await Review.find({ _id: { $in: ids } }).select("images").lean();
      for (const r of rows) {
        for (const img of r.images || []) await destroyImage(img.publicId);
      }
      await Review.deleteMany({ _id: { $in: ids } });
    } else throw bad(msg("badStatus", lang));

    res.json({ message: msg("reviewUpdated", lang), count: ids.length });
  })
);

router.post(
  "/reviews",
  ah(async (req, res) => {
    const { name, city, rating, title, body, images, isApproved = true, isVerified = false } = req.body;
    if (!name || !body || !rating) throw bad(msg("reviewFieldsRequired", langOf(req)));
    const product = await Product.findOne({ isActive: true }).select("_id");
    const review = await Review.create({
      product: product?._id,
      name,
      city,
      rating: Number(rating),
      title,
      body,
      images: Array.isArray(images) ? images.slice(0, 4) : [],
      isApproved: !!isApproved,
      isVerified: !!isVerified,
    });
    res.status(201).json({ message: msg("reviewAdded", langOf(req)), review });
  })
);

router.delete(
  "/reviews/:id",
  ah(async (req, res) => {
    const review = await Review.findById(req.params.id).lean();
    // Review ke saath uski photos bhi Cloudinary se hata dete hain
    for (const img of review?.images || []) await destroyImage(img.publicId);
    await Review.findByIdAndDelete(req.params.id);
    res.json({ message: msg("reviewDeleted", langOf(req)) });
  })
);

/* ------------------------------- ENQUIRIES ------------------------------ */

router.get(
  "/enquiries",
  ah(async (req, res) => {
    const filter = {};
    if (req.query.status === "new") filter.isHandled = false;
    const enquiries = await Enquiry.find(filter).sort({ createdAt: -1 }).limit(200).lean();
    res.json({ enquiries });
  })
);

router.patch(
  "/enquiries/:id",
  ah(async (req, res) => {
    const enquiry = await Enquiry.findByIdAndUpdate(
      req.params.id,
      { isHandled: !!req.body.isHandled },
      { new: true }
    );
    if (!enquiry) throw Object.assign(new Error(msg("enquiryNotFound", langOf(req))), { status: 404 });
    res.json({ message: msg("updated", langOf(req)), enquiry });
  })
);

router.delete(
  "/enquiries/:id",
  ah(async (req, res) => {
    await Enquiry.findByIdAndDelete(req.params.id);
    res.json({ message: msg("deleted", langOf(req)) });
  })
);

/* ------------------------------- SETTINGS ------------------------------- */

router.get(
  "/settings",
  ah(async (req, res) => {
    res.json({ settings: await Settings.get() });
  })
);

router.put(
  "/settings",
  ah(async (req, res) => {
    const s = await Settings.get();
    const allowed = [
      "brandName","announcement","announcementHi","phone","whatsapp","email","addressText",
      "shippingFee","freeShippingAbove","codExtraFee","servicePincodes",
      "nonServiceablePincodes","codEnabled","socials",
    ];
    for (const key of allowed) {
      if (req.body[key] !== undefined) s[key] = req.body[key];
    }
    await s.save();
    res.json({ message: msg("settingsSaved", langOf(req)), settings: s });
  })
);

export default router;
