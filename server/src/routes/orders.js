import { Router } from "express";
import rateLimit from "express-rate-limit";
import Product from "../models/Product.js";
import Order from "../models/Order.js";
import Settings from "../models/Settings.js";
import { ah } from "../middleware/error.js";
import { isPhone, isPincode, isEmail, bad, checkRequired } from "../utils/validate.js";
import { msg, langOf } from "../utils/messages.js";

const router = Router();

// Spam/abuse se bachne ke liye — ek IP se 10 order per 15 min
const placeLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  handler: (req, res) => res.status(429).json({ message: msg("tooMany", langOf(req)) }),
  standardHeaders: true,
  legacyHeaders: false,
});

/**
 * POST /api/orders  — COD order place karein (guest checkout, login nahi chahiye)
 */
router.post(
  "/",
  placeLimiter,
  ah(async (req, res) => {
    const lang = langOf(req);
    const { customer = {}, address = {}, variantId, qty = 1, customerNote } = req.body;

    const { ok, fields } = checkRequired(req.body, [
      "customer.name",
      "customer.phone",
      "address.line1",
      "address.city",
      "address.state",
      "address.pincode",
    ], msg("fieldRequired", lang));
    if (!ok) throw Object.assign(bad(msg("fillRequired", lang)), { fields });

    if (!isPhone(customer.phone))
      throw bad(msg("badPhone", lang), { "customer.phone": msg("badPhone", lang) });
    if (customer.altPhone && !isPhone(customer.altPhone))
      throw bad(msg("badAltPhone", lang), { "customer.altPhone": msg("badAltPhone", lang) });
    if (customer.email && !isEmail(customer.email))
      throw bad(msg("badEmail", lang), { "customer.email": msg("badEmail", lang) });
    if (!isPincode(address.pincode))
      throw bad(msg("badPincode", lang), { "address.pincode": msg("badPincode", lang) });

    const quantity = Math.min(Math.max(1, Number(qty) || 1), 10);

    const [product, settings] = await Promise.all([
      Product.findOne({ isActive: true }),
      Settings.get(),
    ]);
    if (!product) throw bad(msg("productUnavailable", lang));
    if (!product.inStock) throw bad(msg("outOfStock", lang));

    // Pincode serviceability
    const blocked =
      settings.nonServiceablePincodes.includes(address.pincode) ||
      (settings.servicePincodes.length && !settings.servicePincodes.includes(address.pincode));
    if (blocked)
      throw bad(msg("notServiceable", lang), {
        "address.pincode": msg("notServiceableShort", lang),
      });

    // Variant + stock
    let variant = null;
    if (product.variants.length) {
      variant = variantId
        ? product.variants.id(variantId)
        : product.variants.find((v) => v.stock > 0) || product.variants[0];
      if (!variant) throw bad(msg("pickVariant", lang), { variantId: msg("pickVariant", lang) });
      if (variant.stock < quantity) {
        const label = (lang === "hi" && variant.labelHi) || variant.label;
        throw bad(
          variant.stock === 0
            ? msg("variantOutOfStock", lang, { label })
            : msg("variantLowStock", lang, { label, n: variant.stock }),
          { variantId: msg("lowStockShort", lang) }
        );
      }
    }

    const unitPrice = product.price + (variant?.priceDiff || 0);
    const subtotal = unitPrice * quantity;

    let shipping = settings.shippingFee || 0;
    if (settings.freeShippingAbove > 0 && subtotal >= settings.freeShippingAbove) shipping = 0;
    const codFee = settings.codExtraFee || 0;
    const total = subtotal + shipping + codFee;

    const order = await Order.create({
      customer: {
        name: String(customer.name).trim().slice(0, 80),
        phone: String(customer.phone).trim(),
        altPhone: String(customer.altPhone || "").trim(),
        email: String(customer.email || "").trim(),
      },
      address: {
        line1: String(address.line1).trim().slice(0, 250),
        landmark: String(address.landmark || "").trim().slice(0, 120),
        city: String(address.city).trim().slice(0, 80),
        state: String(address.state).trim().slice(0, 80),
        pincode: String(address.pincode).trim(),
      },
      items: [
        {
          product: product._id,
          name: product.name,
          variantLabel: variant?.label || "",
          variantId: variant?._id?.toString() || "",
          qty: quantity,
          price: unitPrice,
        },
      ],
      subtotal,
      shipping: shipping + codFee,
      discount: 0,
      total,
      paymentMethod: "cod",
      paymentStatus: "pending",
      status: "placed",
      statusHistory: [{ status: "placed", note: "Website se COD order", at: new Date() }],
      customerNote: String(customerNote || "").slice(0, 500),
    });

    // Stock kam karein
    if (variant) {
      variant.stock = Math.max(0, variant.stock - quantity);
      if (product.variants.every((v) => v.stock === 0)) product.inStock = false;
      await product.save();
    }

    console.log(`[order] ${order.orderNumber} — ${order.customer.name} — ₹${order.total}`);

    res.status(201).json({
      message: msg("orderPlaced", lang),
      order: {
        orderNumber: order.orderNumber,
        total: order.total,
        customerName: order.customer.name,
        phone: order.customer.phone,
        city: order.address.city,
        status: order.status,
        createdAt: order.createdAt,
      },
    });
  })
);

/**
 * GET /api/orders/track?orderNumber=&phone=  — login ke bina tracking
 */
router.get(
  "/track",
  ah(async (req, res) => {
    const lang = langOf(req);
    const orderNumber = String(req.query.orderNumber || "").trim().toUpperCase();
    const phone = String(req.query.phone || "").trim();
    if (!orderNumber || !phone) throw bad(msg("trackFields", lang));

    const order = await Order.findOne({ orderNumber, "customer.phone": phone }).lean();
    if (!order)
      return res.status(404).json({ message: msg("orderNotFound", lang) });

    res.json({
      order: {
        orderNumber: order.orderNumber,
        status: order.status,
        statusHistory: order.statusHistory,
        total: order.total,
        items: order.items,
        courier: order.courier,
        trackingId: order.trackingId,
        createdAt: order.createdAt,
        customerName: order.customer.name,
        city: order.address.city,
      },
    });
  })
);

export default router;
