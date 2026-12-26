import mongoose from "mongoose";

const variantSchema = new mongoose.Schema(
  {
    label: { type: String, required: true },      // e.g. "Classic Black"
    sku: { type: String, trim: true },
    labelHi: { type: String, default: "" },       // Hindi naam
    note: { type: String, default: "" },          // e.g. "Height 86 cm"
    noteHi: { type: String, default: "" },
    priceDiff: { type: Number, default: 0 },      // base price ke upar +/-
    stock: { type: Number, default: 0, min: 0 },
  },
  { _id: true }
);

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    tagline: { type: String, default: "" },
    slug: { type: String, unique: true, index: true },

    price: { type: Number, required: true, min: 0 },   // selling price
    mrp: { type: Number, default: 0, min: 0 },         // cut price

    shortDescription: { type: String, default: "" },
    description: { type: [String], default: [] },      // paragraphs

    images: {
      type: [
        {
          url: { type: String, required: true },
          alt: { type: String, default: "" },
          altHi: { type: String, default: "" },
          // Cloudinary se aayi photo ke liye — delete karte waqt chahiye
          publicId: { type: String, default: "" },
          width: { type: Number, default: 0 },
          height: { type: Number, default: 0 },
        },
      ],
      default: [],
    },
    videoUrl: { type: String, default: "" },

    highlights: { type: [String], default: [] },       // bullet USPs
    features: {
      type: [{ icon: String, title: String, text: String }],
      default: [],
    },
    specs: { type: [{ label: String, value: String }], default: [] },
    faqs: { type: [{ q: String, a: String }], default: [] },

    variants: { type: [variantSchema], default: [] },

    warrantyMonths: { type: Number, default: 12 },
    returnDays: { type: Number, default: 7 },

    isActive: { type: Boolean, default: true },
    inStock: { type: Boolean, default: true },

    /* ---- Hindi content ----
       Site Hindi mein switch hone par ye dikhta hai.
       Koi field khaali ho to English wala hi dikhega. */
    hi: {
      name: { type: String, default: "" },
      tagline: { type: String, default: "" },
      shortDescription: { type: String, default: "" },
      description: { type: [String], default: [] },
      highlights: { type: [String], default: [] },
      features: { type: [{ icon: String, title: String, text: String }], default: [] },
      specs: { type: [{ label: String, value: String }], default: [] },
      faqs: { type: [{ q: String, a: String }], default: [] },
    },
  },
  { timestamps: true }
);

productSchema.pre("validate", function (next) {
  if (!this.slug && this.name) {
    this.slug = this.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
  }
  next();
});

productSchema.virtual("totalStock").get(function () {
  if (!this.variants?.length) return 0;
  return this.variants.reduce((s, v) => s + (v.stock || 0), 0);
});

productSchema.set("toJSON", { virtuals: true });

export default mongoose.model("Product", productSchema);
