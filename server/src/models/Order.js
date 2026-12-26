import mongoose from "mongoose";

export const ORDER_STATUSES = [
  "placed",
  "confirmed",
  "packed",
  "shipped",
  "delivered",
  "cancelled",
];

const orderSchema = new mongoose.Schema(
  {
    orderNumber: { type: String, unique: true, index: true },

    customer: {
      name: { type: String, required: true, trim: true },
      phone: { type: String, required: true, trim: true, index: true },
      altPhone: { type: String, default: "", trim: true },
      email: { type: String, default: "", trim: true, lowercase: true },
    },

    address: {
      line1: { type: String, required: true, trim: true },
      landmark: { type: String, default: "", trim: true },
      city: { type: String, required: true, trim: true },
      state: { type: String, required: true, trim: true },
      pincode: { type: String, required: true, trim: true },
    },

    items: [
      {
        product: { type: mongoose.Schema.Types.ObjectId, ref: "Product" },
        name: String,
        variantLabel: String,
        variantId: String,
        qty: { type: Number, default: 1, min: 1 },
        price: { type: Number, required: true },
      },
    ],

    subtotal: { type: Number, required: true },
    shipping: { type: Number, default: 0 },
    discount: { type: Number, default: 0 },
    total: { type: Number, required: true },

    // Abhi sirf COD. Online gateway baad mein add hoga.
    paymentMethod: { type: String, enum: ["cod"], default: "cod" },
    paymentStatus: {
      type: String,
      enum: ["pending", "paid", "refunded"],
      default: "pending",
    },

    status: { type: String, enum: ORDER_STATUSES, default: "placed", index: true },
    statusHistory: [
      {
        status: String,
        note: String,
        at: { type: Date, default: Date.now },
      },
    ],

    courier: { type: String, default: "" },
    trackingId: { type: String, default: "" },
    adminNote: { type: String, default: "" },
    customerNote: { type: String, default: "" },

    // Ek order se ek hi review — dobara likhne par block karte hain.
    reviewedAt: { type: Date },
  },
  { timestamps: true }
);

orderSchema.pre("save", async function (next) {
  if (this.orderNumber) return next();
  const d = new Date();
  const stamp = `${String(d.getFullYear()).slice(2)}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`;
  // us din ka counter
  const start = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const count = await mongoose.model("Order").countDocuments({ createdAt: { $gte: start } });
  this.orderNumber = `GDS-${stamp}-${String(count + 1).padStart(3, "0")}`;
  next();
});

export default mongoose.model("Order", orderSchema);
