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

/* -------------------------------- REVIEWS ------------------------------- */

router.get(
  "/reviews",
  ah(async (req, res) => {
    const filter = {};
    if (req.query.status === "pending") filter.isApproved = false;
    if (req.query.status === "approved") filter.isApproved = true;
    const reviews = await Review.find(filter).sort({ createdAt: -1 }).limit(200).lean();
    res.json({ reviews });
  })
);

router.patch(
  "/reviews/:id",
  ah(async (req, res) => {
    const update = {};
    if (req.body.isApproved !== undefined) update.isApproved = !!req.body.isApproved;
    if (req.body.isFeatured !== undefined) update.isFeatured = !!req.body.isFeatured;
    const review = await Review.findByIdAndUpdate(req.params.id, update, { new: true });
    if (!review) throw Object.assign(new Error(msg("reviewNotFound", langOf(req))), { status: 404 });
    res.json({ message: msg("reviewUpdated", langOf(req)), review });
  })
);

router.post(
  "/reviews",
  ah(async (req, res) => {
    const { name, city, rating, title, body, isApproved = true } = req.body;
    if (!name || !body || !rating) throw bad(msg("reviewFieldsRequired", langOf(req)));
    const product = await Product.findOne({ isActive: true }).select("_id");
    const review = await Review.create({
      product: product?._id, name, city, rating: Number(rating), title, body, isApproved,
    });
    res.status(201).json({ message: msg("reviewAdded", langOf(req)), review });
  })
);

router.delete(
  "/reviews/:id",
  ah(async (req, res) => {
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
