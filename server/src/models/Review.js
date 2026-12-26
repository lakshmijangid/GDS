import mongoose from "mongoose";

/** Cloudinary par padi hui ek photo. */
const reviewImageSchema = new mongoose.Schema(
  {
    url: { type: String, required: true },
    publicId: { type: String, default: "" },
    width: { type: Number, default: 0 },
    height: { type: Number, default: 0 },
  },
  { _id: false }
);

const reviewSchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: "Product" },

    /* ---- Kisne likha ---- */
    name: { type: String, required: true, trim: true },
    city: { type: String, default: "", trim: true },

    /* ---- Review ---- */
    rating: { type: Number, required: true, min: 1, max: 5, index: true },
    title: { type: String, default: "", trim: true },
    titleHi: { type: String, default: "", trim: true },
    body: { type: String, required: true, trim: true },
    bodyHi: { type: String, default: "", trim: true },
    images: { type: [reviewImageSchema], default: [] },

    /* ---- Verified buyer ----
       Order se aaya review hi "verified" hota hai. Order ka reference
       rakhte hain taaki admin check kar sake, par public API mein kabhi
       customer ka phone/address bahar nahi jaata. */
    order: { type: mongoose.Schema.Types.ObjectId, ref: "Order" },
    orderNumber: { type: String, default: "", trim: true },
    isVerified: { type: Boolean, default: false, index: true },
    variantLabel: { type: String, default: "" },

    /* ---- Moderation ---- */
    isApproved: { type: Boolean, default: false, index: true },
    isFeatured: { type: Boolean, default: false },
    rejectedReason: { type: String, default: "" },

    /* ---- Shop ka jawab ---- */
    reply: {
      text: { type: String, default: "" },
      textHi: { type: String, default: "" },
      at: { type: Date },
    },

    /* ---- "Helpful" votes ----
       voters mein IP ka hash rakhte hain (kachcha IP nahi), taaki ek hi
       banda baar-baar vote na kar sake. */
    helpfulCount: { type: Number, default: 0, index: true },
    voters: { type: [String], default: [], select: false },

    /* ---- Abuse ---- */
    reportCount: { type: Number, default: 0 },
    reporters: { type: [String], default: [], select: false },

    lang: { type: String, enum: ["en", "hi"], default: "en" },
    ipHash: { type: String, default: "", select: false },
  },
  { timestamps: true }
);

reviewSchema.index({ isApproved: 1, createdAt: -1 });
reviewSchema.index({ isApproved: 1, helpfulCount: -1 });

/** Public JSON — voters, reporters, ipHash, order id kabhi bahar nahi. */
reviewSchema.methods.toPublic = function () {
  return publicReview(this.toObject());
};

/** lean() objects ke liye bhi wahi shape. */
export function publicReview(r) {
  if (!r) return r;
  return {
    _id: r._id,
    name: r.name,
    city: r.city,
    rating: r.rating,
    title: r.title,
    titleHi: r.titleHi,
    body: r.body,
    bodyHi: r.bodyHi,
    images: (r.images || []).map((i) => ({
      url: i.url,
      width: i.width,
      height: i.height,
    })),
    isVerified: !!r.isVerified,
    isFeatured: !!r.isFeatured,
    variantLabel: r.variantLabel || "",
    helpfulCount: r.helpfulCount || 0,
    reply: r.reply?.text ? { text: r.reply.text, textHi: r.reply.textHi || "", at: r.reply.at } : null,
    createdAt: r.createdAt,
  };
}

export default mongoose.model("Review", reviewSchema);
