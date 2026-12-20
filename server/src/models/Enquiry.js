import mongoose from "mongoose";

const enquirySchema = new mongoose.Schema(
  {
    type: { type: String, enum: ["contact", "bulk"], default: "contact" },
    name: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    city: { type: String, default: "", trim: true },
    quantity: { type: Number, default: 1 },
    message: { type: String, default: "", trim: true },
    isHandled: { type: Boolean, default: false, index: true },
  },
  { timestamps: true }
);

export default mongoose.model("Enquiry", enquirySchema);
