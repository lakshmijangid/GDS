import mongoose from "mongoose";

// Singleton document — saari site-wide settings ek jagah.
const settingsSchema = new mongoose.Schema(
  {
    key: { type: String, default: "main", unique: true },

    brandName: { type: String, default: "Gajju Digital Stick" },
    announcement: { type: String, default: "" },
    announcementHi: { type: String, default: "" },

    phone: { type: String, default: "" },
    whatsapp: { type: String, default: "" },
    email: { type: String, default: "" },
    addressText: { type: String, default: "" },

    shippingFee: { type: Number, default: 0 },
    freeShippingAbove: { type: Number, default: 0 },
    codExtraFee: { type: Number, default: 0 },

    // Khaali array = poore India mein deliver karte hain
    servicePincodes: { type: [String], default: [] },
    nonServiceablePincodes: { type: [String], default: [] },

    codEnabled: { type: Boolean, default: true },
    onlinePaymentEnabled: { type: Boolean, default: false },

    socials: {
      instagram: { type: String, default: "" },
      facebook: { type: String, default: "" },
      youtube: { type: String, default: "" },
    },
  },
  { timestamps: true }
);

settingsSchema.statics.get = async function () {
  let doc = await this.findOne({ key: "main" });
  if (!doc) doc = await this.create({ key: "main" });
  return doc;
};

export default mongoose.model("Settings", settingsSchema);
